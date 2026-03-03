'use client';

import React, { useState, useEffect, useCallback } from 'react';
import dynamic from 'next/dynamic';
import { Play, Info, Volume2, VolumeX, ChevronLeft, ChevronRight } from 'lucide-react';
import { ContentDTO } from '@/types/content';
import { motion, AnimatePresence } from 'framer-motion';
import Image from 'next/image';
import { useRouter } from 'next/navigation';

const ReactPlayer = dynamic(() => import('react-player'), { ssr: false }) as any;

interface HeroSliderProps {
  items: ContentDTO[];
}

export default function HeroSlider({ items }: HeroSliderProps) {
  const router = useRouter();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isMuted, setIsMuted] = useState(true);
  const [isReady, setIsReady] = useState(false);
  const [showTrailer, setShowTrailer] = useState(false);

  const nextSlide = useCallback(() => {
    setCurrentIndex((prev) => (prev + 1) % items.length);
  }, [items.length]);

  const prevSlide = () => {
    setCurrentIndex((prev) => (prev - 1 + items.length) % items.length);
  };

  useEffect(() => {
    setIsReady(false);
    setShowTrailer(false);
    const trailerTimer = setTimeout(() => {
      setShowTrailer(true);
    }, 4000);

    const autoSlideTimer = setTimeout(() => {
        if (!showTrailer) nextSlide();
    }, 15000);

    return () => {
        clearTimeout(trailerTimer);
        clearTimeout(autoSlideTimer);
    };
  }, [currentIndex, nextSlide, showTrailer]);

  if (!items || items.length === 0) return <div className="h-[85vh] bg-black" />;

  const currentItem = items[currentIndex];

  return (
    <div className="relative h-[85vh] md:h-[95vh] w-full overflow-hidden group">
      <AnimatePresence mode="wait">
        <motion.div 
          key={currentItem.id}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1 }}
          className="absolute inset-0"
        >
          {/* Background Image/Video */}
          {!showTrailer ? (
            <Image 
              src={currentItem.backgroundImageUrl || currentItem.thumbnailUrl} 
              alt={currentItem.title}
              fill
              priority
              className="object-cover brightness-[0.6]"
            />
          ) : (
            <div className="relative w-full h-full">
               <div className={`w-full h-full transition-opacity duration-1000 ${isReady ? 'opacity-100' : 'opacity-0'}`}>
                <ReactPlayer
                  url={currentItem.trailerUrl}
                  playing={true}
                  muted={isMuted}
                  width="100%"
                  height="100%"
                  onReady={() => setIsReady(true)}
                  style={{ position: 'absolute', top: 0, left: 0, objectFit: 'cover' }}
                  onEnded={() => setShowTrailer(false)}
                />
              </div>
              {!isReady && (
                <Image 
                    src={currentItem.backgroundImageUrl || currentItem.thumbnailUrl} 
                    alt={currentItem.title}
                    fill
                    className="object-cover brightness-[0.6]"
                />
              )}
            </div>
          )}

          {/* Overlays */}
          <div className="absolute inset-0 bg-gradient-to-r from-black via-black/40 to-transparent" />
          <div className="absolute bottom-0 w-full h-40 bg-gradient-to-t from-[#141414] to-transparent" />

          {/* Content */}
          <div className="absolute top-[35%] left-4 md:left-12 max-w-2xl">
            <motion.h1 
              initial={{ y: 30, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="text-4xl md:text-7xl font-black mb-4 drop-shadow-2xl font-sans uppercase tracking-tighter"
            >
              {currentItem.title}
            </motion.h1>
            <motion.p 
              initial={{ y: 30, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.4 }}
              className="text-sm md:text-xl text-white drop-shadow-md mb-8 line-clamp-3 font-sans max-w-xl"
            >
              {currentItem.description}
            </motion.p>

            <motion.div 
                initial={{ y: 30, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.8, delay: 0.6 }}
                className="flex items-center gap-4"
            >
              <button 
                className="flex items-center gap-2 bg-white text-black px-8 py-3 rounded hover:bg-white/80 transition-all font-bold text-lg font-sans shadow-xl active:scale-95"
                onClick={() => router.push(`/watch/${currentItem.id}`)}
              >
                <Play className="w-6 h-6 fill-black" /> Play
              </button>
              <button 
                className="flex items-center gap-2 bg-[#6d6d6eb3] text-white px-8 py-3 rounded hover:bg-[#6d6d6e66] transition-all font-bold text-lg font-sans shadow-xl active:scale-95"
                onClick={() => router.push(`/movie/${currentItem.id}`)}
              >
                <Info className="w-6 h-6" /> More Info
              </button>
            </motion.div>
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Navigation Controls */}
      <button 
        onClick={prevSlide}
        className="absolute left-4 top-1/2 -translate-y-1/2 p-2 rounded-full bg-black/30 text-white opacity-0 group-hover:opacity-100 transition-opacity hover:bg-black/60 z-30"
      >
        <ChevronLeft size={40} />
      </button>
      <button 
        onClick={nextSlide}
        className="absolute right-4 top-1/2 -translate-y-1/2 p-2 rounded-full bg-black/30 text-white opacity-0 group-hover:opacity-100 transition-opacity hover:bg-black/60 z-30"
      >
        <ChevronRight size={40} />
      </button>

      {/* Mute Button */}
      <div className="absolute bottom-24 right-12 z-30 flex items-center gap-4">
        <button 
          className="p-3 border-2 border-white/40 rounded-full hover:bg-white/20 transition-all"
          onClick={() => setIsMuted(!isMuted)}
        >
          {isMuted ? <VolumeX className="w-6 h-6 text-white" /> : <Volume2 className="w-6 h-6 text-white" />}
        </button>
        <div className="border-l border-white/50 pl-4 py-1 text-white text-sm font-bold bg-black/40 px-3">
            {currentItem.releaseYear} • {currentItem.duration}
        </div>
      </div>

      {/* Slide Indicators */}
      <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex gap-2 z-30">
        {items.map((_, i) => (
          <button 
            key={i}
            onClick={() => setCurrentIndex(i)}
            className={`h-1.5 transition-all rounded-full ${i === currentIndex ? 'w-8 bg-red-600' : 'w-2 bg-white/40'}`}
          />
        ))}
      </div>
    </div>
  );
}
