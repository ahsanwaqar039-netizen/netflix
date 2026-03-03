'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { getCookie } from 'cookies-next';
import { contentService } from '@/services/contentService';
import { aiService } from '@/services/aiService';
import { ContentDTO } from '@/types/content';
import Navbar from '@/components/Navbar';
import HeroSlider from '@/components/HeroSlider';
import ContentRow from '@/components/ContentRow';
import Skeleton, { ContentRowSkeleton } from '@/components/Skeleton';

export default function HomePage() {
  const router = useRouter();
  const [featured, setFeatured] = useState<ContentDTO | null>(null);
  const [featuredList, setFeaturedList] = useState<ContentDTO[]>([]);
  const [trending, setTrending] = useState<ContentDTO[]>([]);
  const [newReleases, setNewReleases] = useState<ContentDTO[]>([]);
  const [action, setAction] = useState<ContentDTO[]>([]);
  const [comedy, setComedy] = useState<ContentDTO[]>([]);
  const [continueWatching, setContinueWatching] = useState<ContentDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [topPicks, setTopPicks] = useState<ContentDTO[]>([]);
  const [becauseYouWatched, setBecauseYouWatched] = useState<ContentDTO[]>([]);
  const [becauseTitle, setBecauseTitle] = useState('');

  useEffect(() => {
    const accessToken = getCookie('accessToken');
    const profileId = getCookie('profileId') as string | undefined;

    if (!accessToken) {
      router.push('/login');
      return;
    }
    if (!profileId) {
      router.push('/profiles');
      return;
    }

    const loadCore = async () => {
      try {
        const [feat, trend, newRel, actionContent, comedyContent] = await Promise.all([
          contentService.getFeatured(),
          contentService.getTrending(),
          contentService.getNewReleases(),
          contentService.getGenreContent('Action'),
          contentService.getGenreContent('Comedy'),
        ]);

        const featuredItem = feat[0] || null;
        setFeatured(featuredItem);
        setFeaturedList(feat);
        setTrending(trend);
        setNewReleases(newRel);
        setAction(actionContent);
        setComedy(comedyContent);

        // Continue watching (non-critical)
        try {
          const cw = await contentService.getContinueWatching(profileId);
          setContinueWatching(cw);
        } catch { /* optional */ }

        // ------ Load AI rows AFTER core is ready ------
        loadAIRows(profileId, featuredItem);
      } catch (err) {
        console.error('Failed to load content:', err);
      } finally {
        setLoading(false);
      }
    };

    const loadAIRows = async (profileId: string, featuredItem: ContentDTO | null) => {
      try {
        const picks = await aiService.getForYou(profileId);
        if (picks.length > 0) setTopPicks(picks);
      } catch { }

      if (featuredItem) {
        try {
          const similar = await aiService.getSimilar(featuredItem.id);
          if (similar.length > 0) {
            setBecauseYouWatched(similar);
            setBecauseTitle(`Because You Watched ${featuredItem.title}`);
          }
        } catch { }
      }
    };

    loadCore();
  }, [router]);

  return (
    <main className="relative min-h-screen bg-[#141414]">
      <Navbar />
      <HeroSlider items={featuredList} />
      <div className="relative z-10 -mt-24 pb-24 space-y-2 md:space-y-4">
        {loading ? (
          <div className="space-y-8">
            <ContentRowSkeleton />
            <ContentRowSkeleton />
            <ContentRowSkeleton />
          </div>
        ) : (
          <>
            {continueWatching.length > 0 && (
              <ContentRow title="Continue Watching" items={continueWatching} />
            )}
            {topPicks.length > 0 && (
              <ContentRow title="Top Picks For You" items={topPicks} />
            )}
            <ContentRow title="Trending Now" items={trending} />
            <ContentRow title="New Releases" items={newReleases} />
            {becauseYouWatched.length > 0 && (
              <ContentRow title={becauseTitle} items={becauseYouWatched} />
            )}
            <ContentRow title="Action & Adventure" items={action} />
            <ContentRow title="Comedy" items={comedy} />
          </>
        )}
      </div>
    </main>
  );
}
