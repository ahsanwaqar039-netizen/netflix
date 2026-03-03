'use client';

import React, { useEffect, useState } from 'react';
import { adminService } from '@/services/adminService';
import { UserDto } from '@/types/auth';
import { User, ShieldCheck, Mail, Calendar, Search, Filter } from 'lucide-react';

export default function UsersManagement() {
  const [users, setUsers] = useState<UserDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    adminService.getUsers()
      .then(setUsers)
      .finally(() => setLoading(false));
  }, []);

  const filteredUsers = users.filter(u => 
    u.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6 text-white">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">User Monitoring</h1>
          <p className="text-neutral-400">View and manage registered accounts.</p>
        </div>

        <div className="relative group">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-500 group-focus-within:text-[#E50914] transition-colors" size={20} />
          <input 
            type="text" 
            placeholder="Search users by email..."
            className="bg-[#1a1a1a] border border-neutral-800 rounded-lg pl-10 pr-4 py-2 w-full md:w-80 focus:outline-none focus:border-[#E50914] focus:ring-1 focus:ring-[#E50914] transition-all"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="bg-[#141414] border border-neutral-800 rounded-2xl overflow-hidden shadow-2xl">
        <table className="w-full text-left">
          <thead className="bg-[#1a1a1a] border-b border-neutral-800">
            <tr>
              <th className="px-6 py-4 text-xs font-semibold text-neutral-400 uppercase tracking-wider">User</th>
              <th className="px-6 py-4 text-xs font-semibold text-neutral-400 uppercase tracking-wider">Role</th>
              <th className="px-6 py-4 text-xs font-semibold text-neutral-400 uppercase tracking-wider">ID</th>
              <th className="px-6 py-4 text-xs font-semibold text-neutral-400 uppercase tracking-wider text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-800">
            {loading ? (
              [...Array(5)].map((_, i) => (
                <tr key={i} className="animate-pulse">
                  <td className="px-6 py-6"><div className="h-4 w-32 bg-neutral-800 rounded" /></td>
                  <td className="px-6 py-6"><div className="h-4 w-16 bg-neutral-800 rounded" /></td>
                  <td className="px-6 py-6"><div className="h-4 w-48 bg-neutral-800 rounded" /></td>
                  <td className="px-6 py-6"><div className="h-4 w-12 bg-neutral-800 rounded ml-auto" /></td>
                </tr>
              ))
            ) : filteredUsers.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-6 py-12 text-center text-neutral-500">No users found match your search.</td>
              </tr>
            ) : filteredUsers.map((user) => (
              <tr key={user.id} className="hover:bg-neutral-800/30 transition-colors group">
                <td className="px-6 py-4">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 rounded-full bg-neutral-800 flex items-center justify-center text-neutral-400 group-hover:bg-[#E50914] group-hover:text-white transition-colors">
                      <User size={20} />
                    </div>
                    <div>
                      <div className="font-medium">{user.email}</div>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                    user.role === 'Admin' ? 'bg-red-500/10 text-red-500' : 'bg-blue-500/10 text-blue-500'
                  }`}>
                    {user.role === 'Admin' && <ShieldCheck size={12} className="mr-1" />}
                    {user.role}
                  </span>
                </td>
                <td className="px-6 py-4 text-sm text-neutral-500 font-mono">{user.id}</td>
                <td className="px-6 py-4 text-right">
                  <button className="text-neutral-500 hover:text-white transition-colors text-sm font-medium">Edit</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
