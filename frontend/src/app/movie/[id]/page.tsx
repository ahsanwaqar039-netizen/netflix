'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Play, Plus, ThumbsUp, X, Volume2, Info } from 'lucide-react';
import { contentService } from '@/services/contentService';
import { ContentDTO, ContentType } from '@/types/content';
import Navbar from '@/components/Navbar';
import ContentRow from '@/components/ContentRow';
import Skeleton from '@/components/Skeleton';
import Image from 'next/image';

export default function MovieDetailPage() {
  const { id } = useParams() as { id: string };
  const router = useRouter();
  const [content, setContent] = useState<ContentDTO | null>(null);
  const [similar, setSimilar] = useState<ContentDTO[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [data, similarData] = await Promise.all([
          contentService.getById(id),
          contentService.getSimilar(id)
        ]);
        setContent(data);
        setSimilar(similarData);
      } catch (err) {
        console.error('Failed to load content details:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#141414]">
        <Navbar />
        <div className="pt-20 px-4 md:px-16 animate-pulse">
            <div className="h-[60vh] bg-zinc-800 rounded-lg mb-8" />
            <div className="h-8 bg-zinc-800 w-1/3 mb-4 rounded" />
            <div className="h-4 bg-zinc-800 w-1/2 mb-8 rounded" />
        </div>
      </div>
    );
  }

  if (!content) return (
    <div className="min-h-screen bg-[#141414] text-white flex items-center justify-center">
        Content not found.
    </div>
  );

  return (
    <main className="relative min-h-screen bg-[#141414]">
      <Navbar />
      
      {/* Background Hero */}
      <div className="relative h-[70vh] w-full">
        <Image 
          src={content.backgroundImageUrl || content.thumbnailUrl} 
          alt={content.title}
          fill
          priority
          className="object-cover brightness-[0.6]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#141414] via-transparent to-black/30" />
        
        <div className="absolute bottom-10 left-4 md:left-16 max-w-2xl space-y-6">
          <h1 className="text-4xl md:text-6xl font-bold text-white drop-shadow-2xl">
            {content.title}
          </h1>
          
          <div className="flex items-center gap-4">
            <button 
              onClick={() => router.push(`/watch/${content.id}`)}
              className="flex items-center gap-2 px-6 py-2 bg-white text-black rounded hover:bg-white/80 transition-all font-bold text-lg"
            >
              <Play className="w-6 h-6 fill-black" />
              Play
            </button>
            <button className="flex items-center justify-center p-2 rounded-full border-2 border-white/50 hover:border-white transition-all text-white">
              <Plus className="w-6 h-6" />
            </button>
            <button className="flex items-center justify-center p-2 rounded-full border-2 border-white/50 hover:border-white transition-all text-white">
              <ThumbsUp className="w-6 h-6" />
            </button>
          </div>

          <div className="flex items-center gap-3 text-white/70 text-sm font-semibold">
            <span className="text-green-500">98% Match</span>
            <span>{content.releaseYear}</span>
            <span className="border border-white/30 px-1 rounded text-xs uppercase">
                {content.type === ContentType.Movie ? 'Movie' : 'Series'}
            </span>
            <span>{content.duration}</span>
          </div>

          <p className="text-white text-lg leading-relaxed max-w-xl drop-shadow-md">
            {content.description}
          </p>

          <div className="pt-4 flex flex-col gap-2">
            <p className="text-white/60 text-sm">
                <span className="text-white/40">Cast:</span> {content.cast || 'N/A'}
            </p>
            <p className="text-white/60 text-sm">
                <span className="text-white/40">Genres:</span> {content.genre}
            </p>
          </div>
        </div>
      </div>

      {/* Similar Content */}
      <div className="relative z-10 px-4 md:px-16 py-12">
        {similar.length > 0 && (
          <ContentRow title="More Like This" items={similar} />
        )}
      </div>
    </main>
  );
}
