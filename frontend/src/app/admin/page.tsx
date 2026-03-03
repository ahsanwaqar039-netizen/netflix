'use client';

import React, { useEffect, useState } from 'react';
import { adminService, AdminStats } from '@/services/adminService';
import { Users, Film, PlaySquare, History, TrendingUp } from 'lucide-react';
import { motion } from 'framer-motion';

export default function AdminDashboard() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminService.getStats()
      .then(setStats)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="animate-pulse space-y-8">
    <div className="h-12 w-48 bg-neutral-800 rounded-lg" />
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {[...Array(4)].map((_, i) => <div key={i} className="h-32 bg-neutral-800 rounded-2xl" />)}
    </div>
  </div>;

  const statCards = [
    { name: 'Total Users', value: stats?.totalUsers || 0, icon: Users, color: 'text-blue-500', bg: 'bg-blue-500/10' },
    { name: 'Total Content', value: stats?.totalContent || 0, icon: Film, color: 'text-red-500', bg: 'bg-red-500/10' },
    { name: 'Active Profiles', value: stats?.totalProfiles || 0, icon: PlaySquare, color: 'text-green-500', bg: 'bg-green-500/10' },
    { name: 'Watch Interactions', value: stats?.totalWatchHistory || 0, icon: History, color: 'text-purple-500', bg: 'bg-purple-500/10' },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold mb-2">Dashboard Overview</h1>
        <p className="text-neutral-400">Welcome back, Admin. Here's what's happening today.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, i) => (
          <motion.div
            key={stat.name}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.1 }}
            className="p-6 bg-[#1a1a1a] border border-neutral-800 rounded-2xl hover:border-neutral-700 transition-colors"
          >
            <div className="flex items-center justify-between mb-4">
              <div className={`p-3 rounded-xl ${stat.bg}`}>
                <stat.icon className={stat.color} size={24} />
              </div>
              <TrendingUp className="text-green-500 opacity-50" size={16} />
            </div>
            <div className="text-3xl font-bold">{stat.value}</div>
            <div className="text-sm text-neutral-400 mt-1">{stat.name}</div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
         <div className="p-8 bg-[#1a1a1a] border border-neutral-800 rounded-2xl h-[400px] flex items-center justify-center text-neutral-500">
            Analytics Chart Coming Soon
         </div>
         <div className="p-8 bg-[#1a1a1a] border border-neutral-800 rounded-2xl h-[400px] flex items-center justify-center text-neutral-500">
            Recent System Logs Coming Soon
         </div>
      </div>
    </div>
  );
}
