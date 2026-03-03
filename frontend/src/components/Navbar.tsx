'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter, usePathname } from 'next/navigation';
import { Search, Bell, ChevronDown, LogOut, User, Clock, Bookmark, ShieldCheck, X } from 'lucide-react';
import { authService } from '@/services/authService';
import { useAppStore } from '@/store/useAppStore';
import { motion, AnimatePresence } from 'framer-motion';

const NAV_LINKS = [
  { href: '/', label: 'Home' },
  { href: '/browse/series', label: 'Series' },
  { href: '/browse/movies', label: 'Movies' },
  { href: '/my-list', label: 'My List' },
];

export default function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  const [isScrolled, setIsScrolled] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showNotifications, setShowNotifications] = useState(false);
  const user = useAppStore((s) => s.user);

  const notifications = useAppStore((s) => s.notifications);
  const setNotifications = useAppStore((s) => s.setNotifications);
  const unreadCount = notifications.filter((n) => !n.read).length;

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 0);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (!(e.target as HTMLElement).closest('#notif-panel')) {
        setShowNotifications(false);
      }
    };
    if (showNotifications) document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, [showNotifications]);

  const markAllRead = () =>
    setNotifications(notifications.map((n) => ({ ...n, read: true })));

  const handleLogout = () => authService.logout();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/search?q=${encodeURIComponent(searchQuery)}`);
      setShowSearch(false);
      setSearchQuery('');
    }
  };

  return (
    <nav
      className={`fixed top-0 w-full z-50 transition-all duration-500 ${
        isScrolled
          ? 'bg-[#141414] shadow-lg shadow-black/40'
          : 'bg-gradient-to-b from-black/80 to-transparent'
      }`}
    >
      <div className="px-4 md:px-12 py-4 flex items-center justify-between">
        <div className="flex items-center gap-8">
          <Link href="/" className="shrink-0">
            <Image
              src="https://upload.wikimedia.org/wikipedia/commons/0/08/Netflix_2015_logo.svg"
              alt="Netflix"
              width={120}
              height={32}
              className="h-6 md:h-8 w-auto"
              priority
            />
          </Link>

          <div className="hidden lg:flex items-center gap-5 text-sm font-medium">
            {NAV_LINKS.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                className={`transition-colors ${
                  pathname === href
                    ? 'text-white font-semibold'
                    : 'text-[#e5e5e5] hover:text-[#b3b3b3]'
                }`}
              >
                {label}
              </Link>
            ))}
            
            <div className="relative group/genres">
              <button className="flex items-center gap-1 text-[#e5e5e5] hover:text-[#b3b3b3] transition-colors">
                Genres
                <ChevronDown className="w-4 h-4 transition-transform group-hover/genres:rotate-180" />
              </button>
              <div className="absolute top-10 left-0 w-64 bg-black/95 border border-white/10 rounded-lg shadow-2xl opacity-0 pointer-events-none group-hover/genres:opacity-100 group-hover/genres:pointer-events-auto transition-all py-4 grid grid-cols-2 gap-x-4 gap-y-2 px-4 z-50">
                {['Action', 'Comedy', 'Drama', 'Horror', 'Sci-Fi', 'Romance', 'Thriller', 'Documentary'].map(genre => (
                  <Link 
                    key={genre} 
                    href={`/browse/genre/${genre.toLowerCase()}`}
                    className="text-xs text-[#b3b3b3] hover:text-white transition-colors"
                  >
                    {genre}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center">
            <AnimatePresence>
              {showSearch && (
                <motion.form
                  initial={{ width: 0, opacity: 0 }}
                  animate={{ width: 240, opacity: 1 }}
                  exit={{ width: 0, opacity: 0 }}
                  transition={{ duration: 0.25 }}
                  onSubmit={handleSearch}
                  className="flex items-center bg-black/70 border border-white/30 px-3 py-1.5 rounded overflow-hidden mr-2"
                >
                  <Search className="w-4 h-4 text-white shrink-0" />
                  <input
                    type="text"
                    placeholder="Search titles, genres..."
                    autoFocus
                    className="bg-transparent border-none outline-none text-white text-sm ml-2 w-full"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                  {searchQuery && (
                    <button type="button" onClick={() => setSearchQuery('')}>
                      <X className="w-3.5 h-3.5 text-[#808080] hover:text-white" />
                    </button>
                  )}
                </motion.form>
              )}
            </AnimatePresence>
            <button
              onClick={() => setShowSearch((v) => !v)}
              className="text-white hover:text-[#e50914] transition-colors"
              aria-label="Toggle search"
            >
              <Search className="w-5 h-5" />
            </button>
          </div>

          <div id="notif-panel" className="relative">
            <button
              className="relative p-1 text-white hover:text-[#e50914] transition-colors"
              onClick={() => {
                setShowNotifications((v) => !v);
                markAllRead();
              }}
              aria-label="Notifications"
            >
              <Bell className="w-5 h-5" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-[#E50914] text-white text-[9px] font-black rounded-full w-4 h-4 flex items-center justify-center leading-none">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>

            <AnimatePresence>
              {showNotifications && (
                <motion.div
                  initial={{ opacity: 0, y: -8, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -8, scale: 0.97 }}
                  transition={{ duration: 0.15 }}
                  className="absolute right-0 top-10 w-80 bg-[#1a1a1a] border border-white/10 rounded-xl shadow-2xl overflow-hidden z-50"
                >
                  <div className="px-4 py-3 border-b border-white/10 flex items-center justify-between">
                    <h3 className="font-semibold text-sm">Notifications</h3>
                    {notifications.length > 0 && (
                      <button
                        onClick={() => setNotifications([])}
                        className="text-xs text-[#808080] hover:text-white transition-colors"
                      >
                        Clear all
                      </button>
                    )}
                  </div>
                  <div className="max-h-72 overflow-y-auto">
                    {notifications.length === 0 ? (
                      <div className="flex flex-col items-center justify-center py-10 text-[#808080]">
                        <Bell className="w-8 h-8 mb-2 opacity-40" />
                        <p className="text-sm">No notifications yet</p>
                      </div>
                    ) : (
                      notifications.slice(0, 15).map((n) => (
                        <div
                          key={n.id}
                          className={`px-4 py-3 border-b border-white/5 hover:bg-white/5 transition-colors ${
                            !n.read ? 'border-l-2 border-l-[#E50914] pl-3.5' : ''
                          }`}
                        >
                          <p className="text-sm font-medium leading-snug">{n.title}</p>
                          <p className="text-xs text-[#808080] mt-0.5 leading-snug">{n.message}</p>
                        </div>
                      ))
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="group relative">
            <button className="flex items-center gap-1.5">
              <div className="w-8 h-8 rounded overflow-hidden ring-2 ring-transparent group-hover:ring-white transition-all duration-200">
                <Image
                  src="https://upload.wikimedia.org/wikipedia/commons/0/0b/Netflix-avatar.png"
                  alt="Profile"
                  width={32}
                  height={32}
                  className="w-full h-full object-cover"
                />
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-white group-hover:rotate-180 transition-transform duration-300" />
            </button>

            <div className="absolute right-0 top-12 w-56 bg-black/95 border border-white/10 rounded-lg shadow-2xl opacity-0 pointer-events-none group-hover:opacity-100 group-hover:pointer-events-auto transition-all duration-200 py-2 overflow-hidden">
              {[
                { href: '/profiles', icon: User, label: 'Manage Profiles' },
                { href: '/account', icon: User, label: 'Account' },
                { href: '/history', icon: Clock, label: 'Watch History' },
                { href: '/my-list', icon: Bookmark, label: 'My List' },
                { 
                  href: '/admin', 
                  icon: ShieldCheck, 
                  label: 'Admin Dashboard', 
                  isAdminOnly: true 
                },
              ].filter(item => !item.isAdminOnly || user?.role === 'Admin').map(({ href, icon: Icon, label }) => (
                <Link
                  key={href}
                  href={href}
                  className="flex items-center gap-3 px-4 py-2.5 hover:bg-white/10 text-sm transition-colors text-[#e5e5e5] hover:text-white"
                >
                  <Icon className="w-4 h-4 text-[#808080]" />
                  {label}
                </Link>
              ))}
              <div className="h-px bg-white/10 my-1.5" />
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-white/10 text-sm transition-colors text-left text-[#e5e5e5] hover:text-white"
              >
                <LogOut className="w-4 h-4 text-[#808080]" />
                Sign out of Netflix
              </button>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}
