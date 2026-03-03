import asyncio
import logging
from typing import Optional
import numpy as np
from scipy.sparse import csr_matrix
from scipy.sparse.linalg import svds
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
from sqlalchemy import select
from app.database import database, contents_table, watch_progresses_table, ratings_table

logger = logging.getLogger(__name__)

class ModelStore:
    def __init__(self) -> None:
        self.model_trained: bool = False
        self._training_lock = asyncio.Lock()

        self.tfidf_matrix: Optional[np.ndarray] = None
        self.content_ids: list[str] = []

        self.svd_user_factors: Optional[np.ndarray] = None
        self.svd_item_factors: Optional[np.ndarray] = None
        self.svd_profile_ids: list[str] = []
        self.svd_content_ids: list[str] = []

    async def ensure_trained(self) -> None:
        if self.model_trained:
            return
        await self.train()

    async def train(self) -> None:
        """(Re-)build both TF-IDF and SVD matrices. Thread-safe."""
        async with self._training_lock:
            logger.info("Starting model training ...")
            try:
                await asyncio.gather(
                    self._build_tfidf(),
                    self._build_svd(),
                )
                self.model_trained = True
                logger.info("Model training complete.")
            except Exception as e:
                logger.error(f"Error during model training: {e}")

    async def _build_tfidf(self) -> None:
        query = select(
            contents_table.c.Id,
            contents_table.c.Genre,
            contents_table.c.Description,
        )
        rows = await database.fetch_all(query)

        if not rows:
            logger.warning("No content rows found — TF-IDF matrix will be empty.")
            self.tfidf_matrix = None
            self.content_ids = []
            return

        ids: list[str] = []
        documents: list[str] = []
        for row in rows:
            ids.append(str(row["Id"]))
            genre = row["Genre"] or ""
            desc = row["Description"] or ""
            documents.append(f"{genre} {genre} {desc}")

        vectorizer = TfidfVectorizer(
            stop_words="english",
            max_features=5000,
            ngram_range=(1, 2),
            sublinear_tf=True,
        )
        matrix = vectorizer.fit_transform(documents)

        self.tfidf_matrix = matrix.toarray()
        self.content_ids = ids
        logger.info("TF-IDF matrix built: %d docs x % d features", *self.tfidf_matrix.shape)

    async def _build_svd(self) -> None:
        rating_query = select(
            ratings_table.c.ProfileId,
            ratings_table.c.ContentId,
            ratings_table.c.Score,
        )
        rating_rows = await database.fetch_all(rating_query)

        watch_query = select(
            watch_progresses_table.c.ProfileId,
            watch_progresses_table.c.ContentId,
            watch_progresses_table.c.IsCompleted,
        )
        watch_rows = await database.fetch_all(watch_query)

        interactions: dict[tuple[str, str], float] = {}

        for r in watch_rows:
            key = (str(r["ProfileId"]), str(r["ContentId"]))
            value = 2.0 if r["IsCompleted"] else 1.0
            interactions[key] = max(interactions.get(key, 0.0), value)

        for r in rating_rows:
            key = (str(r["ProfileId"]), str(r["ContentId"]))
            interactions[key] = max(interactions.get(key, 0.0), float(r["Score"]))

        if not interactions:
            logger.warning("No interaction data found — SVD will be skipped.")
            self.svd_user_factors = None
            self.svd_item_factors = None
            self.svd_profile_ids = []
            self.svd_content_ids = []
            return

        # Build index maps
        profile_index: dict[str, int] = {}
        content_index: dict[str, int] = {}
        for pid, cid in interactions:
            if pid not in profile_index:
                profile_index[pid] = len(profile_index)
            if cid not in content_index:
                content_index[cid] = len(content_index)

        n_users = len(profile_index)
        n_items = len(content_index)

        rows_idx, cols_idx, data = [], [], []
        for (pid, cid), score in interactions.items():
            rows_idx.append(profile_index[pid])
            cols_idx.append(content_index[cid])
            data.append(score)

        sparse_matrix = csr_matrix(
            (data, (rows_idx, cols_idx)),
            shape=(n_users, n_items),
            dtype=np.float32,
        )
        
        k = min(50, n_users - 1, n_items - 1)
        if k < 1:
            logger.warning("Not enough data for SVD (n_users=%d, n_items=%d).", n_users, n_items)
            self.svd_user_factors = None
            self.svd_item_factors = None
            self.svd_profile_ids = list(profile_index.keys())
            self.svd_content_ids = list(content_index.keys())
            return
            
        U, sigma, Vt = svds(sparse_matrix.astype(np.float64), k=k)
        sqrt_sigma = np.diag(np.sqrt(sigma))
        self.svd_user_factors = U @ sqrt_sigma
        self.svd_item_factors = (sqrt_sigma @ Vt).T
        self.svd_profile_ids = list(profile_index.keys())
        self.svd_content_ids = list(content_index.keys())
        logger.info(
            "SVD built: %d users x %d items, k=%d latent factors",
            n_users, n_items, k,
        )

    def get_svd_recommendations(
        self,
        profile_id: str,
        watched_ids: set[str],
        top_n: int = 10,
    ) -> list[tuple[str, float]]:
        if self.svd_user_factors is None or profile_id not in self.svd_profile_ids:
            return []

        u_idx = self.svd_profile_ids.index(profile_id)
        user_vec = self.svd_user_factors[u_idx]

        scores = self.svd_item_factors @ user_vec

        results: list[tuple[str, float]] = []
        for i, cid in enumerate(self.svd_content_ids):
            if cid not in watched_ids:
                results.append((cid, float(scores[i])))

        results.sort(key=lambda x: x[1], reverse=True)
        return results[:top_n]

    def get_similar_content(
        self,
        content_id: str,
        top_n: int = 10,
    ) -> list[tuple[str, float]]:
        """Return (contentId, score) pairs for content-based similarity."""
        if self.tfidf_matrix is None or content_id not in self.content_ids:
            return []

        idx = self.content_ids.index(content_id)
        query_vec = self.tfidf_matrix[idx].reshape(1, -1)
        sims = cosine_similarity(query_vec, self.tfidf_matrix)[0]

        indexed = [
            (self.content_ids[i], float(sims[i]))
            for i in range(len(self.content_ids))
            if self.content_ids[i] != content_id
        ]
        indexed.sort(key=lambda x: x[1], reverse=True)
        return indexed[:top_n]

model_store = ModelStore()
