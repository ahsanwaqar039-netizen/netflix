'use client';

import React, { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { Play, Info, Volume2, VolumeX } from 'lucide-react';
import { ContentDTO } from '@/types/content';
import { motion, AnimatePresence } from 'framer-motion';
import Image from 'next/image';

const MotionImage = motion(Image);
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const ReactPlayer = dynamic(() => import('react-player'), { ssr: false }) as any;

interface HeroBannerProps {
  content?: ContentDTO;
}

export default function HeroBanner({ content }: HeroBannerProps) {
  const [isMuted, setIsMuted] = useState(true);
  const [isReady, setIsReady] = useState(false);
  const [shouldPlay, setShouldPlay] = useState(false);
  const [showTrailer, setShowTrailer] = useState(false);

  useEffect(() => {
    setIsReady(false);
    setShouldPlay(false);
    const timer = setTimeout(() => {
      setShowTrailer(true);
      // Extra tiny delay to ensure the player has started mounting before we set it to play
      setTimeout(() => setShouldPlay(true), 100);
    }, 3000);
    return () => clearTimeout(timer);
  }, [content]);

  if (!content) return <div className="h-[56.25vw] bg-black" />;

  return (
    <div className="relative h-[85vh] md:h-[95vh] w-full">
      <div className="absolute inset-0">
        <AnimatePresence mode="wait">
          {!showTrailer ? (
            <MotionImage 
              key="image"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              src={content.thumbnailUrl} 
              alt={content.title}
              fill
              priority
              className="object-cover brightness-[0.7]"
            />
          ) : (
            <motion.div 
              key="video"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="w-full h-full"
            >
              <div className={`w-full h-full transition-opacity duration-1000 ${isReady ? 'opacity-100' : 'opacity-0'}`}>
                <ReactPlayer
                  url={content.trailerUrl}
                  playing={shouldPlay}
                  muted={isMuted}
                  width="100%"
                  height="100%"
                  onReady={() => setIsReady(true)}
                  style={{ position: 'absolute', top: 0, left: 0, objectFit: 'cover' }}
                  onEnded={() => setShowTrailer(false)}
                />
              </div>
              {!isReady && (
                <div className="absolute inset-0 bg-[#141414]" />
              )}
            </motion.div>
          )}
        </AnimatePresence>
        
        <div className="absolute inset-0 bg-gradient-to-r from-black via-black/40 to-transparent" />
        <div className="absolute bottom-0 w-full h-40 bg-gradient-to-t from-[#141414] to-transparent" />
      </div>

      <div className="absolute top-[30%] left-4 md:left-12 max-w-2xl">
        <motion.h1 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.8 }}
          className="text-4xl md:text-6xl font-black mb-4 drop-shadow-xl"
        >
          {content.title}
        </motion.h1>
        <motion.p 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="text-sm md:text-lg text-white drop-shadow-md mb-8 line-clamp-3"
        >
          {content.description}
        </motion.p>

        <div className="flex items-center gap-4">
          <button 
            className="flex items-center gap-2 bg-white text-black px-5 md:px-8 py-2 md:py-3 rounded font-bold hover:bg-white/90 transition-all font-sans"
            onClick={() => window.location.href = `/watch/${content.id}`}
          >
            <Play className="w-5 h-5 fill-black" /> Play
          </button>
          <button 
            className="flex items-center gap-2 bg-[#6d6d6eb3] text-white px-5 md:px-8 py-2 md:py-3 rounded font-bold hover:bg-[#6d6d6e66] transition-all font-sans"
            onClick={() => window.location.href = `/movie/${content.id}`}
          >
            <Info className="w-5 h-5" /> More Info
          </button>
        </div>
      </div>

      <div className="absolute bottom-20 right-0 flex items-center gap-4">
        <button 
          className="p-3 border-2 border-white/50 rounded-full hover:bg-white/10 transition-all mr-12"
          onClick={() => setIsMuted(!isMuted)}
        >
          {isMuted ? <VolumeX className="w-6 h-6 text-white" /> : <Volume2 className="w-6 h-6 text-white" />}
        </button>
      </div>
    </div>
  );
}
