'use client';

import React from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

interface SkeletonProps {
  className?: string;
}

const Skeleton = ({ className }: SkeletonProps) => {
  return (
    <div
      className={twMerge(
        'animate-pulse rounded-md bg-neutral-800/50',
        className
      )}
    />
  );
};

export const ContentRowSkeleton = () => {
  return (
    <div className="space-y-3 px-4 md:px-12 my-8">
      {/* Row Title Skeleton */}
      <Skeleton className="h-6 w-48 mb-4 bg-neutral-700/50" />
      
      {/* Cards Row Skeleton */}
      <div className="flex space-x-2 overflow-hidden">
        {[...Array(6)].map((_, i) => (
          <div 
            key={i} 
            className="relative min-w-[200px] h-[300px] md:min-w-[240px] md:h-[360px] "
          >
            <Skeleton className="w-full h-full rounded-lg bg-neutral-800/40 shimmer" />
          </div>
        ))}
      </div>
    </div>
  );
};

export default Skeleton;
