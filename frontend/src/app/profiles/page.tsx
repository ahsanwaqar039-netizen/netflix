'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { profileService } from '@/services/profileService';
import { ProfileDto } from '@/types/profile';
import { motion, AnimatePresence } from 'framer-motion';
import { Loader2, Plus } from 'lucide-react';
import Image from 'next/image';

const AVATARS = [
  'https://upload.wikimedia.org/wikipedia/commons/0/0b/Netflix-avatar.png',
  'https://ih0.redbubble.net/image.618427277.3222/flat,1000x1000,075,f.u2.jpg',
  'https://ih0.redbubble.net/image.618363037.0853/flat,1000x1000,075,f.u2.jpg',
  'https://ih0.redbubble.net/image.618369299.1083/flat,1000x1000,075,f.u2.jpg',
];

function resolveAvatar(avatarUrl: string | null | undefined, fallbackIndex: number): string {
  if (!avatarUrl) return AVATARS[fallbackIndex % AVATARS.length];
  if (avatarUrl.startsWith('http://') || avatarUrl.startsWith('https://') || avatarUrl.startsWith('/')) {
    return avatarUrl;
  }
  return AVATARS[fallbackIndex % AVATARS.length];
}

export default function ProfilesPage() {
  const router = useRouter();
  const [profiles, setProfiles] = useState<ProfileDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchProfiles = async () => {
    try {
      const data = await profileService.getProfiles();
      setProfiles(data);
    } catch (err) {
      console.error('Failed to fetch profiles:', err);
      setError('Failed to load profiles.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfiles();
  }, []);

  const handleSelect = (profileId: string) => {
    profileService.selectProfile(profileId);
    router.push('/');
  };

  const handleCreateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    setIsSubmitting(true);
    try {
      await profileService.createProfile({ 
        name: newName,
        avatarUrl: AVATARS[profiles.length % AVATARS.length] 
      });
      setNewName('');
      setIsModalOpen(false);
      await fetchProfiles();
    } catch (err) {
      console.error('Failed to create profile:', err);
      setError('Failed to create profile. Maximum 5 profiles allowed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#141414]">
        <Loader2 className="w-12 h-12 text-[#e50914] animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#141414] text-white overflow-x-hidden">
      <div className="text-center px-4">
        {error && <div className="mb-4 text-[#e50914] bg-red-900/20 p-3 rounded border border-[#e50914]/50">{error}</div>}
        <h1 className="text-4xl md:text-6xl font-medium mb-10 tracking-tight font-sans">Who&apos;s watching?</h1>
        <div className="flex flex-wrap items-center justify-center gap-6 md:gap-8">
          {profiles.map((profile, idx) => (
            <motion.div 
              key={profile.id}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="group cursor-pointer text-center w-28 md:w-40"
              onClick={() => handleSelect(profile.id)}
            >
              <div className="relative aspect-square rounded overflow-hidden border-[3px] border-transparent group-hover:border-white transition-all duration-300">
                <Image 
                  src={resolveAvatar(profile.avatarUrl, idx)} 
                  alt={profile.name}
                  fill
                  className="object-cover"
                />
              </div>
              <p className="mt-4 text-[#808080] group-hover:text-white text-base md:text-xl transition-all truncate font-sans">
                {profile.name}
              </p>
            </motion.div>
          ))}
          {profiles.length < 5 && (
            <motion.div 
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="group cursor-pointer text-center w-28 md:w-40"
              onClick={() => setIsModalOpen(true)}
            >
              <div className="aspect-square rounded flex items-center justify-center bg-[#333] group-hover:bg-[#454545] transition-all duration-300 border-[3px] border-transparent group-hover:border-[#b3b3b3]">
                <Plus className="w-12 h-12 md:w-16 md:h-16 text-[#808080] group-hover:text-white" />
              </div>
              <p className="mt-4 text-[#808080] group-hover:text-white text-base md:text-xl transition-all font-sans">
                Add Profile
              </p>
            </motion.div>
          )}
        </div>
        <button className="mt-16 md:mt-24 border border-[#808080] px-6 md:px-10 py-2 md:py-3 text-[#808080] hover:text-white hover:border-white transition-all uppercase tracking-[3px] text-sm md:text-lg font-sans">
          Manage Profiles
        </button>
      </div>

      <AnimatePresence>
        {isModalOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-[#141414] border border-white/10 p-8 md:p-12 rounded-lg max-w-md w-full shadow-2xl"
            >
              <h2 className="text-3xl md:text-4xl font-bold mb-2 font-sans">Add Profile</h2>
              <p className="text-[#a3a3a3] mb-8 font-sans">Add a profile for another person watching Netflix.</p>
              
              <form onSubmit={handleCreateProfile} className="space-y-8">
                <div className="flex items-center gap-6">
                  <div className="relative w-20 h-20 md:w-24 md:h-24 rounded overflow-hidden">
                    <Image 
                      src={AVATARS[profiles.length % AVATARS.length]} 
                      alt="Avatar Preview"
                      fill
                      className="object-cover"
                    />
                  </div>
                  <input
                    autoFocus
                    type="text"
                    placeholder="Name"
                    className="flex-1 bg-[#666] text-white px-4 py-3 rounded outline-none border-b-2 border-transparent focus:border-[#e50914] transition-all text-lg font-sans"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    required
                  />
                </div>
                <div className="flex flex-col md:flex-row gap-4 pt-4 border-t border-white/10">
                  <button
                    disabled={isSubmitting}
                    type="submit"
                    className="flex-1 bg-white text-black py-3 rounded font-bold hover:bg-white/90 active:scale-95 transition-all text-lg flex items-center justify-center gap-2 font-sans"
                  >
                    {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Continue'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="flex-1 bg-transparent border border-[#808080] text-[#808080] py-3 rounded font-bold hover:text-white hover:border-white active:scale-95 transition-all text-lg font-sans"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
