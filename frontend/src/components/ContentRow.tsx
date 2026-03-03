'use client';

import React, { useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { ContentDTO } from '@/types/content';
import MovieCard from './MovieCard';

interface ContentRowProps {
  title: string;
  items: ContentDTO[];
}

export default function ContentRow({ title, items }: ContentRowProps) {
  const rowRef = useRef<HTMLDivElement>(null);
  const [isMoved, setIsMoved] = useState(false);

  const handleClick = (direction: 'left' | 'right') => {
    setIsMoved(true);
    if (rowRef.current) {
      const { scrollLeft, clientWidth } = rowRef.current;
      const scrollTo = direction === 'left' ? scrollLeft - clientWidth : scrollLeft + clientWidth;
      rowRef.current.scrollTo({ left: scrollTo, behavior: 'smooth' });
    }
  };

  if (!items || items.length === 0) return null;

  return (
    <div className="space-y-2 md:space-y-4 px-4 md:px-12 mb-8 group/row relative">
      <h2 className="text-xl md:text-2xl font-semibold text-[#e5e5e5] transition-colors duration-200 hover:text-white cursor-pointer inline-block">
        {title}
      </h2>

      <div className="relative">
        <div 
          className={`absolute top-0 bottom-0 left-[-48px] z-40 bg-black/50 w-12 flex items-center justify-center opacity-0 group-hover/row:opacity-100 transition-opacity cursor-pointer ${!isMoved && 'hidden'}`}
          onClick={() => handleClick('left')}
        >
          <ChevronLeft className="w-8 h-8 text-white" />
        </div>

        <div 
          ref={rowRef}
          className="flex items-center gap-2 overflow-x-hidden no-scrollbar py-4"
        >
          {items.map((item) => (
            <MovieCard key={item.id} content={item} />
          ))}
        </div>

        <div 
          className="absolute top-0 bottom-0 right-[-48px] z-40 bg-black/50 w-12 flex items-center justify-center opacity-0 group-hover/row:opacity-100 transition-opacity cursor-pointer"
          onClick={() => handleClick('right')}
        >
          <ChevronRight className="w-8 h-8 text-white" />
        </div>
      </div>
    </div>
  );
}
