'use client';

import React, { useEffect, useState, useRef, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import dynamic from 'next/dynamic';
import { ArrowLeft, List, X, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { contentService } from '@/services/contentService';
import { ContentDTO, ContentType } from '@/types/content';
import api from '@/services/api';
import Image from 'next/image';
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const ReactPlayer = dynamic(() => import('react-player'), { ssr: false }) as any;

export default function WatchPage() {
  const { id } = useParams() as { id: string };
  const router = useRouter();
  const [content, setContent] = useState<ContentDTO | null>(null);
  const [episodes, setEpisodes] = useState<ContentDTO[]>([]);
  const [currentEpisode, setCurrentEpisode] = useState<ContentDTO | null>(null);
  const [showSidebar, setShowSidebar] = useState(false);
  const [loading, setLoading] = useState(true);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const playerRef = useRef<any>(null);

  const saveProgress = useCallback(async (seconds: number, contentId: string) => {
    try {
      await api.post('/watch/progress', {
        contentId,
        positionInSeconds: Math.floor(seconds),
      });
    } catch (err) {
      console.error('Failed to save progress:', err);
    }
  }, []);

  useEffect(() => {
    const fetchContent = async () => {
      try {
        const data = await contentService.getById(id);
        setContent(data);
        if (data.type === ContentType.Series) {
          try {
            const similar = await contentService.getSimilar(id);
            setEpisodes(similar);
          } catch {
            // episodes optional
          }
          setShowSidebar(true);
        }
      } catch (err) {
        console.error('Failed to load content:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchContent();
  }, [id]);

  useEffect(() => {
    if (!content) return;
    const playing = currentEpisode || content;
    const interval = setInterval(() => {
      if (playerRef.current) {
        const currentTime = playerRef.current.getCurrentTime();
        saveProgress(currentTime, playing.id);
      }
    }, 30000);
    return () => clearInterval(interval);
  }, [content, currentEpisode, saveProgress]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black">
        <Loader2 className="w-12 h-12 text-[#e50914] animate-spin" />
      </div>
    );
  }

  if (!content) return null;

  const playing = currentEpisode || content;

  return (
    <div className="h-screen w-screen bg-black overflow-hidden flex">
      <div className="relative flex-1 group">
        <div
          className="absolute top-6 left-6 z-50 flex items-center gap-3 cursor-pointer opacity-0 group-hover:opacity-100 transition-opacity duration-300"
          onClick={() => router.back()}
        >
          <ArrowLeft className="w-8 h-8 text-white drop-shadow-lg" />
          <span className="text-lg font-bold text-white drop-shadow-lg font-sans">{playing.title}</span>
        </div>

        {content.type === ContentType.Series && (
          <button
            onClick={() => setShowSidebar((v) => !v)}
            className="absolute top-6 right-6 z-50 p-2 rounded-full bg-black/60 text-white opacity-0 group-hover:opacity-100 transition-opacity"
          >
            {showSidebar ? <X className="w-6 h-6" /> : <List className="w-6 h-6" />}
          </button>
        )}

        <ReactPlayer
          ref={playerRef}
          url={playing.videoUrl}
          playing={true}
          controls={true}
          width="100%"
          height="100%"
          onError={(e: any) => {
            console.error('Playback Error:', e);
            toast.error('Failed to play video. This site may have blocked playback.');
          }}
          config={{
            youtube: {
              playerVars: {
                autoplay: 1,
                modestbranding: 1,
                rel: 0,
                origin: typeof window !== 'undefined' ? window.location.origin : '',
              },
            },
            file: {
              forceHLS: playing.videoUrl?.endsWith('.m3u8'),
              attributes: {
                crossOrigin: "anonymous"
              }
            },
          }}
        />
      </div>

      {content.type === ContentType.Series && showSidebar && (
        <div className="w-72 bg-[#141414] border-l border-white/10 overflow-y-auto flex-shrink-0 animate-in slide-in-from-right duration-300">
          <div className="p-4 border-b border-white/10 sticky top-0 bg-[#141414] z-10">
            <h2 className="font-bold text-lg font-sans">Episodes</h2>
            <p className="text-[#808080] text-sm truncate font-sans">{content.title}</p>
          </div>
          {episodes.length === 0 ? (
            <p className="text-[#808080] text-sm p-4 font-sans">No episodes found</p>
          ) : (
            episodes.map((ep) => (
              <div
                key={ep.id}
                className={`flex gap-3 p-3 cursor-pointer hover:bg-white/5 transition-colors border-b border-white/5 ${
                  (currentEpisode?.id || content.id) === ep.id ? 'bg-white/10' : ''
                }`}
                onClick={() => setCurrentEpisode(ep)}
              >
                <div className="relative w-24 h-14 shrink-0 rounded overflow-hidden">
                  <Image
                    src={ep.thumbnailUrl}
                    alt={ep.title}
                    fill
                    sizes="96px"
                    className="object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0 font-sans">
                  <p className="text-sm font-medium truncate">{ep.title}</p>
                  <p className="text-xs text-[#808080] mt-0.5">{ep.duration}</p>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
