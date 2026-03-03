'use client';

import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { contentService } from '@/services/contentService';
import { ContentDTO } from '@/types/content';
import Navbar from '@/components/Navbar';
import ContentRow from '@/components/ContentRow';
import HeroSlider from '@/components/HeroSlider';
import { ContentRowSkeleton } from '@/components/Skeleton';

export default function GenrePage() {
  const { genre } = useParams() as { genre: string };
  const [content, setContent] = useState<ContentDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [featured, setFeatured] = useState<ContentDTO[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const decodedGenre = decodeURIComponent(genre);
        const items = await contentService.getGenreContent(decodedGenre);
        setContent(items);
        
        if (items.length > 0) {
            setFeatured(items.slice(0, 3));
        }
      } catch (err) {
        console.error('Failed to load genre content:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [genre]);

  return (
    <main className="relative min-h-screen bg-[#141414]">
      <Navbar />
      <HeroSlider items={featured} />
      
      <div className="relative z-10 -mt-24 pb-24 space-y-8">
        <div className="px-4 md:px-16">
            <h1 className="text-3xl font-bold text-white mb-4 capitalize">{decodeURIComponent(genre)} Titles</h1>
        </div>

        {loading ? (
          <div className="space-y-8 px-4 md:px-16">
            <ContentRowSkeleton />
            <ContentRowSkeleton />
          </div>
        ) : content.length === 0 ? (
            <div className="px-4 md:px-16 py-20 text-center">
                <p className="text-[#808080] text-xl">No titles found for this genre.</p>
            </div>
        ) : (
          <ContentRow 
            title={`Browse All ${genre}`} 
            items={content} 
          />
        )}
      </div>
    </main>
  );
}
