'use client';

import React, { useEffect, useState, useRef } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { contentService } from '@/services/contentService';
import { ContentDTO } from '@/types/content';
import Navbar from '@/components/Navbar';
import MovieCard from '@/components/MovieCard';
import Spinner from '@/components/Spinner';
import { SearchX, Search } from 'lucide-react';
import { Suspense } from 'react';

function SearchContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const initialQ = searchParams.get('q') || '';
  const [inputValue, setInputValue] = useState(initialQ);
  const [results, setResults] = useState<ContentDTO[]>([]);
  const [loading, setLoading] = useState(false);
  const debounceRef = useRef<any>(null);

  useEffect(() => {
    setInputValue(initialQ);
  }, [initialQ]);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);

    if (!inputValue.trim()) {
      setResults([]);
      return;
    }

    debounceRef.current = setTimeout(async () => {
      setLoading(true);
      try {
        const data = await contentService.search(inputValue.trim());
        setResults(data);
      } catch (err) {
        console.error('Search error:', err);
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, 300);

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [inputValue]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setInputValue(val);
    router.replace(`/search?q=${encodeURIComponent(val)}`, { scroll: false });
  };

  return (
    <main className="min-h-screen bg-[#141414] pt-24 pb-16 px-4 md:px-12">
      <Navbar />

      <div className="mb-8 max-w-2xl font-sans">
        <div className="flex items-center gap-3 bg-[#333] border border-white/10 rounded-lg px-4 py-3 focus-within:border-[#E50914] transition-colors">
          <Search className="w-5 h-5 text-[#808080] shrink-0" />
          <input
            type="text"
            placeholder="Search titles, people, genres..."
            value={inputValue}
            onChange={handleChange}
            autoFocus
            className="bg-transparent border-none outline-none text-white w-full text-lg placeholder-[#808080]"
          />
        </div>
        {inputValue && (
          <p className="text-[#808080] text-sm mt-3 font-sans">
            Search results for:{' '}
            <span className="text-white italic">&quot;{inputValue}&quot;</span>
          </p>
        )}
      </div>

      {loading ? (
        <div className="h-64 flex items-center justify-center">
            <Spinner />
        </div>
      ) : results.length > 0 ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-y-12 gap-x-4">
          {results.map((item) => (
            <div key={item.id} className="h-40">
              <MovieCard content={item} />
            </div>
          ))}
        </div>
      ) : inputValue.trim() ? (
        <div className="flex flex-col items-center justify-center h-64 text-[#808080] font-sans">
          <SearchX className="w-16 h-16 mb-4" />
          <p className="text-xl font-medium font-sans">No results found</p>
          <p className="text-sm mt-2 font-light font-sans">Try exploring different keywords or genres.</p>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center h-64 text-[#808080] font-sans">
          <Search className="w-16 h-16 mb-4 font-sans" />
          <p className="text-xl font-medium font-sans">Search Netflix</p>
          <p className="text-sm mt-2 font-light font-sans">Find your favorite shows and movies.</p>
        </div>
      )}
    </main>
  );
}

export default function SearchPage() {
  return (
    <Suspense fallback={<div className="h-screen bg-[#141414] flex items-center justify-center"><Spinner /></div>}>
      <SearchContent />
    </Suspense>
  );
}
