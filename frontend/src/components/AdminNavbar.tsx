'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter, usePathname } from 'next/navigation';
import { LayoutDashboard, Film, PlusCircle, LogOut, ArrowLeft } from 'lucide-react';
import { authService } from '@/services/authService';

export default function AdminNavbar() {
  const router = useRouter();
  const pathname = usePathname();

  const handleLogout = () => {
    authService.logout();
    router.push('/login');
  };

  const navItems = [
    { href: '/admin', icon: LayoutDashboard, label: 'Dashboard' },
    { href: '/admin/content/new', icon: PlusCircle, label: 'Add Content' },
    { href: '/profiles', icon: Film, label: 'Manage Profiles' },
  ];

  return (
    <nav className="fixed top-0 w-full z-50 bg-[#141414] border-b border-white/10">
      <div className="px-4 md:px-12 py-4 flex items-center justify-between">
        <div className="flex items-center gap-10">
          <Link href="/" className="shrink-0">
            <Image
              src="https://upload.wikimedia.org/wikipedia/commons/0/08/Netflix_2015_logo.svg"
              alt="Netflix"
              width={100}
              height={28}
              className="h-6 md:h-7 w-auto"
              priority
            />
            <span className="text-xs font-bold text-[#E50914] ml-2 tracking-widest uppercase">Admin</span>
          </Link>

          <div className="hidden md:flex items-center gap-6">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-2 text-sm font-medium transition-colors ${
                  pathname === item.href ? 'text-white' : 'text-[#808080] hover:text-white'
                }`}
              >
                <item.icon className="w-4 h-4" />
                {item.label}
              </Link>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-4">
          <Link 
            href="/" 
            className="flex items-center gap-2 text-sm text-[#808080] hover:text-white transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="hidden sm:inline">Back to Site</span>
          </Link>
          <div className="h-6 w-px bg-white/10" />
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded overflow-hidden border border-white/20">
              <Image
                src="https://upload.wikimedia.org/wikipedia/commons/0/0b/Netflix-avatar.png"
                alt="Admin"
                width={32}
                height={32}
                className="w-full h-full object-cover"
              />
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 text-sm text-[#808080] hover:text-[#E50914] transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}
