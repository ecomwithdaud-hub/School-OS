'use client';

import React, { useState } from 'react';
import Link from 'next/link';

interface AnnouncementItem {
  id: string;
  title: string;
  content: string;
  campusScope: 'BOTH' | 'BOYS' | 'GIRLS';
  isUrgent: boolean;
  authorName: string;
  authorRole: string;
  createdAt: string;
  outboxStatus?: 'DISPATCHED' | 'QUEUED';
  reachCount?: number;
}

export default function AnnouncementsPage() {
  const [filterCampus, setFilterCampus] = useState<'ALL' | 'BOTH' | 'BOYS' | 'GIRLS'>('ALL');
  const [isPublishing, setIsPublishing] = useState(false);
  const [showComposeModal, setShowComposeModal] = useState(false);

  // Form state
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [campusScope, setCampusScope] = useState<'BOTH' | 'BOYS' | 'GIRLS'>('BOTH');
  const [isUrgent, setIsUrgent] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const [announcements, setAnnouncements] = useState<AnnouncementItem[]>([
    {
      id: 'ann-1',
      title: 'Winter Smog Advisory & Timings Update / سموگ سے متعلق اوقات کار میں تبدیلی',
      content:
        'In compliance with Punjab Education Department directives regarding winter smog, Lahore Cantt Public High School timings are updated to 08:30 AM - 01:30 PM effective Monday, Nov 24. Please ensure all students wear protective face masks.',
      campusScope: 'BOTH',
      isUrgent: true,
      authorName: 'Mian Tariq Mahmood',
      authorRole: 'School Principal',
      createdAt: '2026-11-21 07:15 AM',
      outboxStatus: 'DISPATCHED',
      reachCount: 3120,
    },
    {
      id: 'ann-2',
      title: 'Inter-Campus Science Exhibition & Robotics Fair',
      content:
        'Registrations are now open for Grade 6 to Grade 10 Matric students. Project submissions must be submitted to the campus Science Laboratory head by Friday next week.',
      campusScope: 'BOTH',
      isUrgent: false,
      authorName: 'Mrs. Ayesha Malik',
      authorRole: 'Vice Principal (Academics)',
      createdAt: '2026-11-20 02:30 PM',
      outboxStatus: 'DISPATCHED',
      reachCount: 2040,
    },
    {
      id: 'ann-3',
      title: 'Boys Campus Annual Cricket Tournament Selection Trials',
      content:
        'Trials for the U-16 and Matric cricket teams will be held on the Cantt Sports Ground this Saturday at 08:00 AM sharp. Participants must report in standard sports kits.',
      campusScope: 'BOYS',
      isUrgent: false,
      authorName: 'Coach Rashid Ali',
      authorRole: 'Director of Physical Education',
      createdAt: '2026-11-19 11:00 AM',
      outboxStatus: 'DISPATCHED',
      reachCount: 1040,
    },
    {
      id: 'ann-4',
      title: 'Girls Campus Naat & Qirat Competition 2026',
      content:
        'The annual inter-house Naat Khawani and Qirat competition will take place in the Girls Campus Auditorium on Thursday. Parents of participants are cordially invited.',
      campusScope: 'GIRLS',
      isUrgent: false,
      authorName: 'Mrs. Farzana Begum',
      authorRole: 'Girls Campus Administrator',
      createdAt: '2026-11-18 09:45 AM',
      outboxStatus: 'DISPATCHED',
      reachCount: 960,
    },
  ]);

  const filteredAnnouncements = announcements.filter((item) => {
    if (filterCampus === 'ALL') return true;
    return item.campusScope === filterCampus;
  });

  const handlePublish = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;

    setIsPublishing(true);
    setTimeout(() => {
      const newAnnouncement: AnnouncementItem = {
        id: `ann-${Date.now()}`,
        title: title.trim(),
        content: content.trim(),
        campusScope,
        isUrgent,
        authorName: 'Dr. Shahzad Khan',
        authorRole: 'Principal / Admin',
        createdAt: 'Just now',
        outboxStatus: 'DISPATCHED',
        reachCount: campusScope === 'BOTH' ? 3120 : campusScope === 'BOYS' ? 1040 : 960,
      };

      setAnnouncements([newAnnouncement, ...announcements]);
      setTitle('');
      setContent('');
      setIsUrgent(false);
      setIsPublishing(false);
      setShowComposeModal(false);
      setSuccessMessage(
        isUrgent
          ? 'Urgent announcement published! Priority push notification queued in transactional outbox.'
          : 'Announcement successfully published to school portal.'
      );
      setTimeout(() => setSuccessMessage(null), 5000);
    }, 600);
  };

  return (
    <div className="min-h-screen bg-slate-50 p-6 sm:p-10 font-sans">
      <div className="max-w-6xl mx-auto">
        {/* Navigation Breadcrumb */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-6 border-b border-slate-200 gap-4">
          <div>
            <div className="flex items-center gap-2">
              <Link href="/" className="text-xs text-indigo-600 hover:underline">
                ← Back to Overview
              </Link>
              <span className="text-slate-300">/</span>
              <span className="text-xs text-slate-500 font-medium">Communications</span>
            </div>
            <h1 className="text-2xl font-bold text-slate-900 mt-1">
              School & Campus Announcements
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Official broadcast channel for Lahore Cantt Public High School (LCPHS)
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowComposeModal(true)}
              className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white text-xs font-semibold rounded-lg hover:bg-indigo-700 shadow-sm transition"
            >
              <span>+ Broadcast Announcement</span>
            </button>
          </div>
        </div>

        {/* Success Banner */}
        {successMessage && (
          <div className="mt-6 p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="font-bold">✓ Success:</span>
              <span>{successMessage}</span>
            </div>
            <button onClick={() => setSuccessMessage(null)} className="text-emerald-600 font-bold hover:underline">
              Dismiss
            </button>
          </div>
        )}

        {/* Filter Pills */}
        <div className="mt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="inline-flex rounded-lg border border-slate-200 bg-white p-1 text-xs font-medium shadow-sm">
            <button
              onClick={() => setFilterCampus('ALL')}
              className={`px-3 py-1.5 rounded-md transition ${
                filterCampus === 'ALL'
                  ? 'bg-slate-900 text-white font-semibold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              All Notices ({announcements.length})
            </button>
            <button
              onClick={() => setFilterCampus('BOTH')}
              className={`px-3 py-1.5 rounded-md transition ${
                filterCampus === 'BOTH'
                  ? 'bg-emerald-600 text-white font-semibold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              School-Wide (Both)
            </button>
            <button
              onClick={() => setFilterCampus('BOYS')}
              className={`px-3 py-1.5 rounded-md transition ${
                filterCampus === 'BOYS'
                  ? 'bg-blue-600 text-white font-semibold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Boys Campus
            </button>
            <button
              onClick={() => setFilterCampus('GIRLS')}
              className={`px-3 py-1.5 rounded-md transition ${
                filterCampus === 'GIRLS'
                  ? 'bg-rose-600 text-white font-semibold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Girls Campus
            </button>
          </div>

          <div className="text-xs text-slate-500">
            Showing <strong className="text-slate-800">{filteredAnnouncements.length}</strong> active announcements
          </div>
        </div>

        {/* Feed List */}
        <div className="mt-6 space-y-4">
          {filteredAnnouncements.map((item) => (
            <div
              key={item.id}
              className={`bg-white rounded-xl border p-6 shadow-sm transition hover:shadow-md ${
                item.isUrgent
                  ? 'border-amber-300 ring-1 ring-amber-200 bg-gradient-to-r from-amber-50/20 to-white'
                  : 'border-slate-200'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2 flex-wrap">
                  {item.isUrgent && (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800 border border-amber-300">
                      <span className="h-2 w-2 rounded-full bg-amber-500 animate-pulse" />
                      URGENT NOTICE
                    </span>
                  )}
                  <span
                    className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${
                      item.campusScope === 'BOTH'
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                        : item.campusScope === 'BOYS'
                        ? 'bg-blue-50 text-blue-800 border-blue-200'
                        : 'bg-rose-50 text-rose-800 border-rose-200'
                    }`}
                  >
                    {item.campusScope === 'BOTH'
                      ? 'All Campuses (Both)'
                      : item.campusScope === 'BOYS'
                      ? 'Boys Campus'
                      : 'Girls Campus'}
                  </span>
                  <span className="text-xs text-slate-400">•</span>
                  <span className="text-xs text-slate-500">{item.createdAt}</span>
                </div>

                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <span>Published by</span>
                  <span className="font-semibold text-slate-800">{item.authorName}</span>
                  <span className="text-[11px] text-slate-400">({item.authorRole})</span>
                </div>
              </div>

              <div className="mt-4">
                <h2 className="text-lg font-bold text-slate-900">{item.title}</h2>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed whitespace-pre-line">
                  {item.content}
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                <div className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  <span>Outbox: {item.outboxStatus || 'DISPATCHED'}</span>
                  <span className="text-slate-300">|</span>
                  <span>Delivered to {item.reachCount?.toLocaleString() || 1000}+ guardian devices</span>
                </div>
                <div className="text-[11px] text-slate-400">
                  RLS Tenant ID: LCPHS
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Compose Announcement Modal */}
        {showComposeModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4">
            <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl border border-slate-200">
              <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                <div>
                  <h3 className="text-lg font-bold text-slate-900">Broadcast Announcement</h3>
                  <p className="text-xs text-slate-500">Publish school or campus administrative notices</p>
                </div>
                <button
                  onClick={() => setShowComposeModal(false)}
                  className="text-slate-400 hover:text-slate-600 text-sm font-semibold"
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handlePublish} className="mt-4 space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Campus Scope
                  </label>
                  <select
                    value={campusScope}
                    onChange={(e) => setCampusScope(e.target.value as any)}
                    className="w-full text-xs rounded-lg border border-slate-300 p-2.5 focus:border-indigo-500 focus:outline-none"
                  >
                    <option value="BOTH">All Campuses (Boys & Girls Campuses)</option>
                    <option value="BOYS">Boys Campus Only</option>
                    <option value="GIRLS">Girls Campus Only</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Announcement Title (Urdu / English)
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Winter Smog Advisory & Timings Update"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full text-xs rounded-lg border border-slate-300 p-2.5 focus:border-indigo-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Announcement Content
                  </label>
                  <textarea
                    required
                    rows={4}
                    placeholder="Enter full notice body..."
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    className="w-full text-xs rounded-lg border border-slate-300 p-2.5 focus:border-indigo-500 focus:outline-none"
                  />
                </div>

                <div className="flex items-center gap-3 p-3 bg-amber-50 rounded-lg border border-amber-200">
                  <input
                    type="checkbox"
                    id="urgentToggle"
                    checked={isUrgent}
                    onChange={(e) => setIsUrgent(e.target.checked)}
                    className="h-4 w-4 rounded text-amber-600 focus:ring-amber-500 border-slate-300"
                  />
                  <label htmlFor="urgentToggle" className="text-xs text-amber-900 cursor-pointer">
                    <span className="font-semibold block">Mark as High-Priority Urgent Notice</span>
                    <span className="text-[11px] text-amber-700">
                      Triggers instant transactional outbox push notifications to all guardian mobile apps.
                    </span>
                  </label>
                </div>

                <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setShowComposeModal(false)}
                    className="px-4 py-2 text-xs font-medium text-slate-600 hover:text-slate-800"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isPublishing}
                    className="px-4 py-2 text-xs font-semibold bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50"
                  >
                    {isPublishing ? 'Publishing...' : 'Publish Broadcast'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
