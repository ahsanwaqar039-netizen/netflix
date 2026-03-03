'use client';

import React, { useEffect, useState } from 'react';
import { adminService } from '@/services/adminService';
import { contentService } from '@/services/contentService';
import { ContentDTO, ContentCreateDTO, ContentType } from '@/types/content';
import { Plus, Trash2, Edit3, X, Upload, Check, Film, Tv, Video } from 'lucide-react';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';

export default function ContentManagement() {
  const [contentList, setContentList] = useState<ContentDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const initialForm: ContentCreateDTO = {
    title: '',
    description: '',
    thumbnailUrl: '',
    videoUrl: '',
    trailerUrl: '',
    genre: '',
    type: ContentType.Movie,
    releaseYear: new Date().getFullYear(),
    duration: '',
    isFeatured: false,
    backgroundImageUrl: '',
    cast: ''
  };

  const [form, setForm] = useState<ContentCreateDTO>(initialForm);

  useEffect(() => {
    loadContent();
  }, []);

  const loadContent = async () => {
    try {
      const resp = await contentService.getPaginated(undefined, undefined, undefined, 1, 100);
      setContentList(resp.items);
    } catch (err) {
      toast.error('Failed to load content');
    } finally {
      setLoading(false);
    }
  };

  const openCreateModal = () => {
    setEditingId(null);
    setForm(initialForm);
    setIsModalOpen(true);
  };

  const openEditModal = (item: ContentDTO) => {
    setEditingId(item.id);
    setForm({
      title: item.title,
      description: item.description,
      thumbnailUrl: item.thumbnailUrl,
      videoUrl: item.videoUrl,
      trailerUrl: item.trailerUrl,
      genre: item.genre,
      type: item.type,
      releaseYear: item.releaseYear,
      duration: item.duration || '',
      isFeatured: item.isFeatured,
      backgroundImageUrl: item.backgroundImageUrl || '',
      cast: item.cast || ''
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      if (editingId) {
        await adminService.updateContent(editingId, form);
        toast.success('Content updated successfully!');
      } else {
        await adminService.createContent(form);
        toast.success('Content uploaded successfully!');
      }
      setIsModalOpen(false);
      loadContent();
      setForm(initialForm);
      setEditingId(null);
    } catch (err) {
      toast.error(editingId ? 'Failed to update content' : 'Failed to create content');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this content?')) return;
    try {
      await adminService.deleteContent(id);
      toast.success('Deleted successfully');
      loadContent();
    } catch (err) {
      toast.error('Failed to delete');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Content Library</h1>
          <p className="text-neutral-400">Manage your movies and TV series catalog.</p>
        </div>
        <button 
          onClick={openCreateModal}
          className="flex items-center space-x-2 bg-[#E50914] hover:bg-[#b00710] text-white px-6 py-3 rounded-full font-bold transition-all shadow-lg shadow-red-900/20 active:scale-95"
        >
          <Plus size={20} />
          <span>Upload Content</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
        {loading ? (
          [...Array(10)].map((_, i) => (
            <div key={i} className="aspect-[2/3] bg-neutral-800 rounded-lg animate-pulse" />
          ))
        ) : contentList.map((item) => (
          <div key={item.id} className="relative group bg-[#1a1a1a] rounded-xl overflow-hidden border border-neutral-800 hover:border-neutral-600 transition-all">
            <div className="aspect-[2/3] relative">
              <img src={item.thumbnailUrl} alt={item.title} className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center space-y-4">
                 <button 
                  onClick={() => openEditModal(item)}
                  className="p-3 bg-white text-black rounded-full hover:bg-neutral-200 transition-colors"
                 >
                    <Edit3 size={20} />
                 </button>
                 <button 
                  onClick={() => handleDelete(item.id)}
                  className="p-3 bg-red-600 text-white rounded-full hover:bg-red-700 transition-colors"
                 >
                    <Trash2 size={20} />
                 </button>
              </div>
            </div>
            <div className="p-4">
              <h3 className="font-semibold truncate">{item.title}</h3>
              <div className="flex items-center justify-between mt-1">
                <span className="text-xs text-neutral-500">{item.genre} • {item.releaseYear}</span>
                <span className={`text-[10px] px-1.5 py-0.5 rounded ${item.type === ContentType.Movie ? 'bg-blue-500/10 text-blue-500' : 'bg-green-500/10 text-green-500'}`}>
                  {item.type === ContentType.Movie ? 'Movie' : 'Series'}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Modal/Form */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm" 
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="relative w-full max-w-2xl bg-[#141414] border border-neutral-800 rounded-2xl shadow-2xl overflow-hidden"
            >
              <div className="p-6 border-b border-neutral-800 flex items-center justify-between bg-[#1a1a1a]">
                <h2 className="text-xl font-bold">{editingId ? 'Edit Content' : 'Add New Content'}</h2>
                <button 
                  onClick={() => setIsModalOpen(false)}
                  className="p-2 text-neutral-500 hover:text-white rounded-full hover:bg-neutral-800 transition-all"
                >
                  <X size={24} />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="p-8 space-y-6 max-h-[70vh] overflow-y-auto">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-neutral-400">Title</label>
                    <input 
                      required
                      className="w-full bg-neutral-900 border border-neutral-800 rounded-lg px-4 py-2.5 focus:border-[#E50914] transition-all"
                      value={form.title}
                      onChange={e => setForm({...form, title: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-neutral-400">Genre</label>
                    <input 
                      required
                      placeholder="e.g. Action, Drama"
                      className="w-full bg-neutral-900 border border-neutral-800 rounded-lg px-4 py-2.5 focus:border-[#E50914] transition-all"
                      value={form.genre}
                      onChange={e => setForm({...form, genre: e.target.value})}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-neutral-400">Description</label>
                  <textarea 
                    required
                    rows={3}
                    className="w-full bg-neutral-900 border border-neutral-800 rounded-lg px-4 py-2.5 focus:border-[#E50914] transition-all resize-none"
                    value={form.description}
                    onChange={e => setForm({...form, description: e.target.value})}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-neutral-400">Type</label>
                    <select 
                      className="w-full bg-neutral-900 border border-neutral-800 rounded-lg px-4 py-2.5 focus:border-[#E50914] transition-all"
                      value={form.type}
                      onChange={e => setForm({...form, type: parseInt(e.target.value)})}
                    >
                      <option value={ContentType.Movie}>Movie</option>
                      <option value={ContentType.Series}>Series</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-neutral-400">Release Year</label>
                    <input 
                      type="number"
                      className="w-full bg-neutral-900 border border-neutral-800 rounded-lg px-4 py-2.5 focus:border-[#E50914] transition-all"
                      value={form.releaseYear}
                      onChange={e => setForm({...form, releaseYear: parseInt(e.target.value)})}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-neutral-400">Duration</label>
                    <input 
                      placeholder="e.g. 2h 15m"
                      className="w-full bg-neutral-900 border border-neutral-800 rounded-lg px-4 py-2.5 focus:border-[#E50914] transition-all"
                      value={form.duration}
                      onChange={e => setForm({...form, duration: e.target.value})}
                    />
                  </div>
                </div>

                <div className="space-y-4 pt-4 border-t border-neutral-800">
                  <h3 className="text-sm font-bold text-neutral-500 uppercase flex items-center">
                    <Video size={16} className="mr-2" /> Media Assets
                  </h3>
                  <div className="space-y-4">
                    <div className="space-y-1">
                      <div className="flex items-center justify-between">
                        <label className="text-xs text-neutral-500">Video Content URL</label>
                        {form.videoUrl.includes('youtube.com') || form.videoUrl.includes('youtu.be') ? (
                          <button 
                            type="button"
                            onClick={() => {
                              const match = form.videoUrl.match(/(?:https?:\/\/)?(?:www\.)?(?:youtube\.com\/(?:[^\/\n\s]+\/\S+\/|(?:v|e(?:mbed)?)\/|\S*?[?&]v=)|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
                              if (match && match[1]) {
                                const id = match[1];
                                setForm({
                                  ...form,
                                  thumbnailUrl: `https://img.youtube.com/vi/${id}/maxresdefault.jpg`,
                                  trailerUrl: form.videoUrl, // Use the same link as trailer
                                  backgroundImageUrl: `https://img.youtube.com/vi/${id}/maxresdefault.jpg`
                                });
                                toast.success('Auto-filled from YouTube!');
                              }
                            }}
                            className="text-[10px] bg-red-600/20 text-red-500 px-2 py-0.5 rounded hover:bg-red-600/30 transition-all font-bold"
                          >
                            Auto-Fill Trailer & Thumb
                          </button>
                        ) : null}
                      </div>
                      <input 
                        required
                        className="w-full bg-neutral-900 border border-neutral-800 rounded-lg px-4 py-2 text-sm focus:border-[#E50914]"
                        value={form.videoUrl}
                        onChange={e => setForm({...form, videoUrl: e.target.value})}
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs text-neutral-500">Thumbnail URL</label>
                      <input 
                        required
                        className="w-full bg-neutral-900 border border-neutral-800 rounded-lg px-4 py-2 text-sm focus:border-[#E50914]"
                        value={form.thumbnailUrl}
                        onChange={e => setForm({...form, thumbnailUrl: e.target.value})}
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs text-neutral-500">Background Image URL</label>
                      <input 
                        className="w-full bg-neutral-900 border border-neutral-800 rounded-lg px-4 py-2 text-sm focus:border-[#E50914]"
                        value={form.backgroundImageUrl || ''}
                        onChange={e => setForm({...form, backgroundImageUrl: e.target.value})}
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs text-neutral-500">Trailer URL</label>
                      <input 
                        className="w-full bg-neutral-900 border border-neutral-800 rounded-lg px-4 py-2 text-sm focus:border-[#E50914]"
                        value={form.trailerUrl}
                        onChange={e => setForm({...form, trailerUrl: e.target.value})}
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs text-neutral-500">Cast (comma separated)</label>
                      <input 
                        className="w-full bg-neutral-900 border border-neutral-800 rounded-lg px-4 py-2 text-sm focus:border-[#E50914]"
                        value={form.cast || ''}
                        onChange={e => setForm({...form, cast: e.target.value})}
                      />
                    </div>
                  </div>
                </div>

                <div className="flex items-center space-x-3 pt-4">
                  <input 
                    type="checkbox" 
                    id="isFeatured"
                    className="w-5 h-5 rounded bg-neutral-900 border-neutral-800 text-[#E50914] focus:ring-[#E50914]"
                    checked={form.isFeatured}
                    onChange={e => setForm({...form, isFeatured: e.target.checked})}
                  />
                  <label htmlFor="isFeatured" className="text-sm font-medium text-neutral-300">Feature this on the home page banner</label>
                </div>

                <div className="pt-8 flex justify-end space-x-4">
                  <button 
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-6 py-2.5 rounded-lg font-medium text-neutral-400 hover:text-white hover:bg-neutral-800 transition-all"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit"
                    disabled={isSubmitting}
                    className="px-8 py-2.5 bg-[#E50914] text-white rounded-lg font-bold hover:bg-[#b00710] disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center"
                  >
                    {isSubmitting ? (editingId ? 'Updating...' : 'Uploading...') : (editingId ? 'Update Content' : 'Save Content')}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
