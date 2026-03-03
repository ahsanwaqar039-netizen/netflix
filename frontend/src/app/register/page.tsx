'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { authService } from '@/services/authService';
import { motion } from 'framer-motion';
import { AlertCircle, Loader2 } from 'lucide-react';

export default function RegisterPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    // Client-side validation
    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    setLoading(true);

    try {
      await authService.register(formData);
      router.push('/profiles');
    } catch (err: unknown) {
      console.error('Registration error:', err);
      const data = (err as { response?: { data?: unknown } }).response?.data;
      const errorMessage = typeof data === 'string' ? data : ((data as { message?: string })?.message || 'An error occurred during registration.');
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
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
        <h1 className="text-3xl font-bold mb-8 font-sans">Sign Up</h1>
        
        {error && (
          <div className="bg-[#e87c03] text-white p-3 rounded mb-4 flex items-center text-sm">
            <AlertCircle className="w-4 h-4 mr-2 shrink-0" />
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 font-sans">
          <div>
            <input
              name="name"
              type="text"
              placeholder="Name"
              className="netflix-input"
              value={formData.name}
              onChange={handleChange}
              required
            />
          </div>
          <div>
            <input
              name="email"
              type="email"
              placeholder="Email address"
              className="netflix-input"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>
          <div>
            <input
              name="password"
              type="password"
              placeholder="Password"
              className="netflix-input"
              value={formData.password}
              onChange={handleChange}
              required
            />
          </div>
          
          <button 
            type="submit" 
            className="netflix-button flex items-center justify-center font-sans mt-4"
            disabled={loading}
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Register'}
          </button>
        </form>

        <div className="mt-12 text-[#737373] font-sans">
          Already have an account?{' '}
          <Link href="/login" className="text-white hover:underline font-medium">
            Sign in now.
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
