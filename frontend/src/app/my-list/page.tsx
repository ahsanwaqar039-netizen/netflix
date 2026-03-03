'use client';

import React, { useEffect, useState } from 'react';
import { getCookie } from 'cookies-next';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { Trash2, ListX, Play } from 'lucide-react';
import { ContentDTO } from '@/types/content';
import api from '@/services/api';
import Navbar from '@/components/Navbar';
import Spinner from '@/components/Spinner';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';

export default function MyListPage() {
  const router = useRouter();
  const [items, setItems] = useState<ContentDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const profileId = getCookie('profileId') as string | undefined;

  useEffect(() => {
    if (!getCookie('accessToken')) { router.push('/login'); return; }
    if (!profileId) { router.push('/profiles'); return; }
    fetchList();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router, profileId]);

  const fetchList = async () => {
    setLoading(true);
    try {
      const res = await api.get<ContentDTO[]>(`/watchlist/list/${profileId}`);
      setItems(res.data);
    } catch {
      toast.error('Failed to load your list');
    } finally {
      setLoading(false);
    }
  };

  const handleRemove = async (contentId: string) => {
    try {
      await api.delete(`/watchlist/remove?profileId=${profileId}&contentId=${contentId}`);
      setItems((prev) => prev.filter((i) => i.id !== contentId));
      toast.success('Removed from My List');
    } catch {
      toast.error('Failed to remove item');
    }
  };

  return (
    <main className="min-h-screen bg-[#141414] pt-24 pb-16 px-4 md:px-12">
      <Navbar />

      <div className="mb-8 flex items-end justify-between font-sans">
        <div>
          <h1 className="text-4xl font-bold font-sans">My List</h1>
          <p className="text-[#808080] mt-1 font-sans">{items.length} {items.length === 1 ? 'title' : 'titles'}</p>
        </div>
      </div>

      {loading ? (
        <div className="h-64 flex items-center justify-center">
            <Spinner />
        </div>
      ) : items.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-64 text-[#808080] gap-4 font-sans text-center">
          <ListX className="w-20 h-20" />
          <p className="text-2xl font-medium font-sans">Your list is empty</p>
          <p className="text-sm font-sans">Add movies and shows to keep track of what you want to watch.</p>
          <Link href="/" className="mt-4 bg-white text-black px-6 py-2.5 rounded font-bold hover:bg-white/90 transition-all font-sans">
            Browse Content
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
          <AnimatePresence>
            {items.map((item) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                className="group relative rounded-md overflow-hidden bg-[#1a1a1a] cursor-pointer"
              >
                <div className="relative aspect-video">
                  <Image
                    src={item.thumbnailUrl}
                    alt={item.title}
                    fill
                    sizes="(max-width: 768px) 50vw, 200px"
                    className="object-cover group-hover:brightness-50 transition-all duration-300"
                  />
                  <div className="absolute inset-0 flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100 transition-all duration-300">
                    <Link
                      href={`/watch/${item.id}`}
                      className="p-2.5 bg-white rounded-full hover:bg-white/80 transition-all"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <Play className="w-5 h-5 text-black fill-black" />
                    </Link>
                    <button
                      onClick={() => handleRemove(item.id)}
                      className="p-2.5 bg-[#E50914] rounded-full hover:bg-[#f6121d] transition-all"
                    >
                      <Trash2 className="w-5 h-5 text-white" />
                    </button>
                  </div>
                </div>
                <div className="p-3 font-sans">
                  <p className="font-medium text-sm truncate font-sans">{item.title}</p>
                  <p className="text-[#808080] text-xs mt-0.5 font-sans">{item.releaseYear} • {item.genre}</p>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </main>
  );
}
