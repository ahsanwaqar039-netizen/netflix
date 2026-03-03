'use client';

import React, { useState } from 'react';
import { Play, Plus, ThumbsUp, ChevronDown } from 'lucide-react';
import { ContentDTO } from '@/types/content';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import Image from 'next/image';

interface MovieCardProps {
  content: ContentDTO;
}
export default function MovieCard({ content }: MovieCardProps) {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <div 
      className="relative group min-w-[200px] h-28 md:min-w-[280px] md:h-40 cursor-pointer"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <Image 
        src={content.thumbnailUrl} 
        alt={content.title}
        fill
        sizes="(max-width: 768px) 200px, 280px"
        className="object-cover rounded transition-all duration-300 group-hover:opacity-0"
      />

      <AnimatePresence>
        {isHovered && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1.1 }}
            exit={{ opacity: 0, scale: 0.5 }}
            className="absolute top-[-25%] left-[-10%] z-20 w-[120%] bg-[#181818] rounded-md shadow-2xl"
          >
            <div className="relative h-40">
              <Image 
                src={content.thumbnailUrl} 
                alt={content.title}
                fill
                sizes="(max-width: 768px) 240px, 336px"
                className="object-cover rounded-t-md"
              />
              <div className="absolute inset-0 bg-black/20" />
            </div>

            <div className="p-4">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Link href={`/watch/${content.id}`} className="p-2 bg-white rounded-full hover:bg-white/90 transition-all">
                    <Play className="w-5 h-5 text-black fill-black" />
                  </Link>
                  <button className="p-2 border-2 border-[#808080] rounded-full hover:border-white transition-all text-white">
                    <Plus className="w-5 h-5" />
                  </button>
                  <button className="p-2 border-2 border-[#808080] rounded-full hover:border-white transition-all text-white">
                    <ThumbsUp className="w-5 h-5" />
                  </button>
                </div>
                <Link href={`/movie/${content.id}`} className="p-2 border-2 border-[#808080] rounded-full hover:border-white transition-all text-white">
                  <ChevronDown className="w-5 h-5" />
                </Link>
              </div>

              <div className="flex items-center gap-2 text-xs font-semibold mb-2">
                <span className="text-green-500">98% Match</span>
                <span className="border border-[#808080] px-1 text-[#808080]">4K</span>
                <span className="text-white">{content.releaseYear}</span>
                <span className="text-white">{content.duration}</span>
              </div>

              <div className="flex items-center gap-2 text-[10px] text-white">
                {content.genre.split(',').map((g, i) => (
                  <span key={i} className="flex items-center gap-2">
                    {g.trim()}
                    {i !== content.genre.split(',').length - 1 && <span className="w-1 h-1 bg-[#808080] rounded-full" />}
                  </span>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
