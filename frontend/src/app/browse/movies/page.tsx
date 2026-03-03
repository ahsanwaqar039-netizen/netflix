'use client';

import React, { useEffect, useState } from 'react';
import { contentService } from '@/services/contentService';
import { ContentDTO, ContentType } from '@/types/content';
import Navbar from '@/components/Navbar';
import ContentRow from '@/components/ContentRow';
import HeroBanner from '@/components/HeroBanner';
import { ContentRowSkeleton } from '@/components/Skeleton';

export default function MoviesPage() {
  const [movies, setMovies] = useState<ContentDTO[]>([]);
  const [genres, setGenres] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [featured, setFeatured] = useState<ContentDTO | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await contentService.getPaginated(undefined, ContentType.Movie, undefined, 1, 50);
        const items = response.items;
        setMovies(items);
        
        // Extract unique genres
        const allGenres = items.reduce((acc: string[], curr) => {
            curr.genre.split(',').forEach(g => {
                const trimmed = g.trim();
                if (!acc.includes(trimmed)) acc.push(trimmed);
            });
            return acc;
        }, []);
        setGenres(allGenres);
        
        if (items.length > 0) {
            setFeatured(items[Math.floor(Math.random() * items.length)]);
        }
      } catch (err) {
        console.error('Failed to load movies:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  return (
    <main className="relative min-h-screen bg-[#141414]">
      <Navbar />
      <HeroBanner content={featured || undefined} />
      
      <div className="relative z-10 -mt-24 pb-24 space-y-8">
        <div className="px-4 md:px-16">
            <h1 className="text-3xl font-bold text-white mb-4">Movies</h1>
        </div>

        {loading ? (
          <div className="space-y-8">
            <ContentRowSkeleton />
            <ContentRowSkeleton />
          </div>
        ) : (
          genres.map(genre => (
            <ContentRow 
              key={genre} 
              title={genre} 
              items={movies.filter(m => m.genre.includes(genre))} 
            />
          ))
        )}
      </div>
    </main>
  );
}
