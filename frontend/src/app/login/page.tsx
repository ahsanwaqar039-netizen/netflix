'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { authService } from '@/services/authService';
import { useAppStore } from '@/store/useAppStore';
import { motion } from 'framer-motion';
import { AlertCircle, Loader2 } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await authService.login({ email, password });
      useAppStore.getState().setUser(response.user);
      router.push('/profiles');
    } catch (err) {
      console.error('Login error:', err);
      const data = (err as { response?: { data?: unknown } }).response?.data;
      const errorMessage = typeof data === 'string' ? data : ((data as { message?: string })?.message || 'Invalid email or password.');
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center">
      <div 
        className="absolute inset-0 z-[-1] bg-cover bg-center"
        style={{ 
          backgroundImage: `url('https://assets.nflxext.com/ffe/siteui/vlv3/f841d4c7-10e1-40af-bca1-0746f3a8b548/web/PK-en-20220502-popsignuptwoweeks-perspective_alpha_website_large.jpg')`,
        }}
      >
        <div className="absolute inset-0 bg-black/60" />
      </div>

      <header className="absolute top-0 left-0 p-8">
        <Link href="/">
          <Image 
            src="https://upload.wikimedia.org/wikipedia/commons/0/08/Netflix_2015_logo.svg" 
            alt="Netflix" 
            width={167}
            height={45}
            className="h-10 w-auto cursor-pointer"
            priority
          />
        </Link>
      </header>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="netflix-card z-10"
      >
        <h1 className="text-3xl font-bold mb-8 font-sans">Sign In</h1>
        
        {error && (
          <div className="bg-[#e87c03] text-white p-3 rounded mb-4 flex items-center text-sm">
            <AlertCircle className="w-4 h-4 mr-2 shrink-0" />
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 font-sans">
          <div>
            <input
              type="email"
              placeholder="Email or phone number"
              className="netflix-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div>
            <input
              type="password"
              placeholder="Password"
              className="netflix-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          
          <button 
            type="submit" 
            className="netflix-button flex items-center justify-center font-sans mt-4"
            disabled={loading}
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Sign In'}
          </button>

          <div className="flex items-center justify-between text-[#b3b3b3] text-sm mt-4">
            <label className="flex items-center cursor-pointer">
              <input 
                type="checkbox" 
                className="w-4 h-4 mr-2 accent-[#b3b3b3]" 
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
              />
              Remember me
            </label>
            <Link href="#" className="hover:underline">Need help?</Link>
          </div>
        </form>

        <div className="mt-12 text-[#737373] font-sans">
          New to Netflix?{' '}
          <Link href="/register" className="text-white hover:underline font-medium">
            Sign up now.
          </Link>
        </div>
        
        <div className="mt-4 text-xs text-[#8c8c8c] font-sans">
          This page is protected by Google reCAPTCHA to ensure you&apos;re not a bot.{' '}
          <button className="text-[#0071eb] hover:underline cursor-pointer">Learn more.</button>
        </div>
      </motion.div>
    </div>
  );
}
