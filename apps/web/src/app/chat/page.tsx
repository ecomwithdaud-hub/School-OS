'use client';

import React, { useState } from 'react';
import Link from 'next/link';

interface Message {
  id: string;
  senderName: string;
  senderRole: 'TEACHER' | 'ADMIN' | 'PARENT' | 'SYSTEM';
  senderCampus?: 'BOYS' | 'GIRLS';
  content: string;
  timestamp: string;
  isPinned?: boolean;
  isDeleted?: boolean;
}

interface Channel {
  id: string;
  name: string;
  campus: 'BOYS' | 'GIRLS' | 'BOTH';
  roomType: 'CLASS_GROUP' | 'SUBJECT_GROUP' | 'DIRECT_1ON1';
  postMode: 'TEACHERS_ONLY' | 'OPEN_DISCUSSION';
  officeHours?: string;
  unreadCount: number;
  lastMessageSnippet: string;
  lastMessageTime: string;
  participantsCount: number;
}

export default function NativeChatPage() {
  const [currentUserRole, setCurrentUserRole] = useState<'TEACHER' | 'ADMIN' | 'PARENT'>('TEACHER');
  const [selectedChannelId, setSelectedChannelId] = useState<string>('c-1');
  const [inputMessage, setInputMessage] = useState('');
  const [showNewChannelModal, setShowNewChannelModal] = useState(false);
  const [reportSuccess, setReportSuccess] = useState<string | null>(null);

  // Channels sample state representing DEMO SCHOOL
  const [channels, setChannels] = useState<Channel[]>([
    {
      id: 'c-1',
      name: 'Boys Grade 9-A (Science) Official',
      campus: 'BOYS',
      roomType: 'CLASS_GROUP',
      postMode: 'TEACHERS_ONLY',
      unreadCount: 0,
      lastMessageSnippet: 'Please ensure homework notebooks are signed by Friday.',
      lastMessageTime: '10:45 AM',
      participantsCount: 46,
    },
    {
      id: 'c-2',
      name: 'Girls Grade 10-A (Matric Biology)',
      campus: 'GIRLS',
      roomType: 'SUBJECT_GROUP',
      postMode: 'OPEN_DISCUSSION',
      unreadCount: 2,
      lastMessageSnippet: 'Practice test for Chapter 5 will be held on Tuesday.',
      lastMessageTime: '09:30 AM',
      participantsCount: 42,
    },
    {
      id: 'c-3',
      name: 'Tariq Ali (Father of Zain Ali - 9A)',
      campus: 'BOYS',
      roomType: 'DIRECT_1ON1',
      postMode: 'OPEN_DISCUSSION',
      officeHours: '02:00 PM – 05:00 PM',
      unreadCount: 0,
      lastMessageSnippet: 'Thank you teacher, Zain was unwell yesterday.',
      lastMessageTime: 'Yesterday',
      participantsCount: 2,
    },
    {
      id: 'c-4',
      name: 'DEMO SCHOOL Academic Staff & Faculty Room',
      campus: 'BOTH',
      roomType: 'CLASS_GROUP',
      postMode: 'OPEN_DISCUSSION',
      unreadCount: 1,
      lastMessageSnippet: 'Faculty meeting scheduled in main library at 02:15 PM.',
      lastMessageTime: '08:15 AM',
      participantsCount: 58,
    },
  ]);

  // Messages map by channel
  const [messagesByChannel, setMessagesByChannel] = useState<Record<string, Message[]>>({
    'c-1': [
      {
        id: 'm-1',
        senderName: 'Mian Tariq (Class Teacher)',
        senderRole: 'TEACHER',
        senderCampus: 'BOYS',
        content:
          'Assalam-o-Alaikum parents and students. The syllabus breakdown for the upcoming mid-term examinations has been pinned.',
        timestamp: '09:00 AM',
        isPinned: true,
      },
      {
        id: 'm-2',
        senderName: 'School Administration',
        senderRole: 'SYSTEM',
        content: 'Post mode set to Teachers-Only Announcements by Administration.',
        timestamp: '09:05 AM',
      },
      {
        id: 'm-3',
        senderName: 'Mian Tariq (Class Teacher)',
        senderRole: 'TEACHER',
        senderCampus: 'BOYS',
        content:
          'Please ensure homework notebooks for Physics and Chemistry are submitted tomorrow during 1st period.',
        timestamp: '10:45 AM',
      },
    ],
    'c-2': [
      {
        id: 'm-201',
        senderName: 'Mrs. Ayesha Malik (Biology Teacher)',
        senderRole: 'TEACHER',
        senderCampus: 'GIRLS',
        content: 'Practice test for Chapter 5 will be held on Tuesday. Diagram questions are mandatory.',
        timestamp: '09:30 AM',
        isPinned: true,
      },
      {
        id: 'm-202',
        senderName: 'Fatima Zahra (Student)',
        senderRole: 'PARENT',
        content: 'Teacher, will the practical lab session cover cell division microscopes as well?',
        timestamp: '09:35 AM',
      },
    ],
    'c-3': [
      {
        id: 'm-301',
        senderName: 'Mian Tariq (Teacher)',
        senderRole: 'TEACHER',
        senderCampus: 'BOYS',
        content: 'Dear Mr. Tariq Ali, Zain was absent yesterday. Please share his medical slip.',
        timestamp: 'Yesterday 02:30 PM',
      },
      {
        id: 'm-302',
        senderName: 'Tariq Ali (Father)',
        senderRole: 'PARENT',
        senderCampus: 'BOYS',
        content: 'Thank you teacher, Zain was unwell yesterday. I have uploaded the prescription on the portal.',
        timestamp: 'Yesterday 04:15 PM',
      },
    ],
    'c-4': [
      {
        id: 'm-401',
        senderName: 'Principal Office',
        senderRole: 'ADMIN',
        content: 'Faculty meeting scheduled in main library at 02:15 PM regarding winter break schedule.',
        timestamp: '08:15 AM',
      },
    ],
  });

  const activeChannel = channels.find((c) => c.id === selectedChannelId) || channels[0];
  const activeMessages = messagesByChannel[selectedChannelId] || [];
  const pinnedMessage = activeMessages.find((m) => m.isPinned && !m.isDeleted);

  const canPost =
    activeChannel.postMode === 'OPEN_DISCUSSION' ||
    currentUserRole === 'TEACHER' ||
    currentUserRole === 'ADMIN';

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMessage.trim() || !canPost) return;

    const newMsg: Message = {
      id: `m-${Date.now()}`,
      senderName:
        currentUserRole === 'TEACHER'
          ? 'Mian Tariq (Class Teacher)'
          : currentUserRole === 'ADMIN'
          ? 'Campus Administrator'
          : 'Rashid Khan (Guardian)',
      senderRole: currentUserRole,
      senderCampus: activeChannel.campus === 'BOTH' ? 'BOYS' : activeChannel.campus,
      content: inputMessage.trim(),
      timestamp: 'Just now',
    };

    setMessagesByChannel({
      ...messagesByChannel,
      [selectedChannelId]: [...activeMessages, newMsg],
    });

    // Update snippet
    setChannels(
      channels.map((c) =>
        c.id === selectedChannelId
          ? {
              ...c,
              lastMessageSnippet: inputMessage.trim(),
              lastMessageTime: 'Just now',
            }
          : c
      )
    );

    setInputMessage('');
  };

  const handleTogglePostMode = () => {
    const nextMode = activeChannel.postMode === 'TEACHERS_ONLY' ? 'OPEN_DISCUSSION' : 'TEACHERS_ONLY';
    setChannels(
      channels.map((c) => (c.id === selectedChannelId ? { ...c, postMode: nextMode } : c))
    );

    const systemMsg: Message = {
      id: `sys-${Date.now()}`,
      senderName: 'System Notice',
      senderRole: 'SYSTEM',
      content: `Channel posting mode switched to ${
        nextMode === 'TEACHERS_ONLY' ? 'Teachers-Only Announcements' : 'Open Discussion'
      }.`,
      timestamp: 'Just now',
    };

    setMessagesByChannel({
      ...messagesByChannel,
      [selectedChannelId]: [...activeMessages, systemMsg],
    });
  };

  const handleDeleteMessage = (msgId: string) => {
    setMessagesByChannel({
      ...messagesByChannel,
      [selectedChannelId]: activeMessages.map((m) =>
        m.id === msgId ? { ...m, isDeleted: true, content: '[Message deleted by moderator]' } : m
      ),
    });
  };

  const handleReportMessage = (msgId: string) => {
    setReportSuccess('Message reported to campus administration for review.');
    setTimeout(() => setReportSuccess(null), 4000);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      {/* Top Header */}
      <header className="bg-white border-b border-slate-200 px-6 py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Link href="/" className="text-xs text-indigo-600 hover:underline">
              ← Back to Overview
            </Link>
            <span className="text-slate-300">/</span>
            <span className="text-xs text-slate-500 font-medium">Native Messaging</span>
          </div>
          <h1 className="text-xl font-bold text-slate-900 mt-1">
            Zero-WhatsApp School Chat & Channels
          </h1>
        </div>

        {/* Role Switcher for Testing */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 p-1 bg-slate-100 rounded-lg border border-slate-200 text-xs">
            <span className="text-slate-500 font-medium px-2">Role Preview:</span>
            <button
              onClick={() => setCurrentUserRole('TEACHER')}
              className={`px-2.5 py-1 rounded-md transition font-medium ${
                currentUserRole === 'TEACHER'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Teacher / Mod
            </button>
            <button
              onClick={() => setCurrentUserRole('PARENT')}
              className={`px-2.5 py-1 rounded-md transition font-medium ${
                currentUserRole === 'PARENT'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Parent / Student
            </button>
            <button
              onClick={() => setCurrentUserRole('ADMIN')}
              className={`px-2.5 py-1 rounded-md transition font-medium ${
                currentUserRole === 'ADMIN'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Campus Admin
            </button>
          </div>
        </div>
      </header>

      {/* Report Toast */}
      {reportSuccess && (
        <div className="bg-amber-50 border-b border-amber-200 px-6 py-2.5 text-xs text-amber-800 flex items-center justify-between">
          <span>✓ {reportSuccess}</span>
          <button onClick={() => setReportSuccess(null)} className="font-bold">
            ✕
          </button>
        </div>
      )}

      {/* Main Chat Split View */}
      <div className="flex-1 flex overflow-hidden max-w-7xl w-full mx-auto p-4 sm:p-6 gap-6">
        {/* Left Sidebar: Channels */}
        <div className="w-80 bg-white rounded-2xl border border-slate-200 flex flex-col overflow-hidden shadow-xs">
          <div className="p-4 border-b border-slate-100 flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-800">Channels & Inboxes</h2>
            <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 font-semibold">
              {channels.length}
            </span>
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
            {channels.map((c) => (
              <button
                key={c.id}
                onClick={() => setSelectedChannelId(c.id)}
                className={`w-full text-left p-4 transition flex flex-col gap-1.5 ${
                  selectedChannelId === c.id
                    ? 'bg-indigo-50/60 border-l-4 border-indigo-600'
                    : 'hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <span
                      className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                        c.campus === 'BOYS'
                          ? 'bg-blue-100 text-blue-800'
                          : c.campus === 'GIRLS'
                          ? 'bg-rose-100 text-rose-800'
                          : 'bg-emerald-100 text-emerald-800'
                      }`}
                    >
                      {c.campus}
                    </span>
                    <span className="text-xs font-bold text-slate-800 truncate max-w-[160px]">
                      {c.name}
                    </span>
                  </div>
                  <span className="text-[10px] text-slate-400">{c.lastMessageTime}</span>
                </div>

                <div className="text-[11px] text-slate-500 truncate">{c.lastMessageSnippet}</div>

                <div className="flex items-center justify-between pt-1">
                  <span
                    className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${
                      c.postMode === 'TEACHERS_ONLY'
                        ? 'bg-amber-50 text-amber-700 border border-amber-200'
                        : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    }`}
                  >
                    {c.postMode === 'TEACHERS_ONLY' ? 'Teachers-Only' : 'Open'}
                  </span>
                  <span className="text-[10px] text-slate-400">
                    {c.participantsCount} participants
                  </span>
                </div>
              </button>
            ))}
          </div>

          <div className="p-3 border-t border-slate-100 text-[11px] text-slate-400 text-center bg-slate-50/50">
            🔒 Closed-loop: Parent phone numbers are never exposed
          </div>
        </div>

        {/* Right Pane: Active Message Stream */}
        <div className="flex-1 bg-white rounded-2xl border border-slate-200 flex flex-col overflow-hidden shadow-xs">
          {/* Channel Header */}
          <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-slate-50/40">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-bold text-slate-900">{activeChannel.name}</h2>
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    activeChannel.campus === 'BOYS'
                      ? 'bg-blue-100 text-blue-800'
                      : activeChannel.campus === 'GIRLS'
                      ? 'bg-rose-100 text-rose-800'
                      : 'bg-emerald-100 text-emerald-800'
                  }`}
                >
                  {activeChannel.campus} CAMPUS
                </span>
              </div>
              <div className="flex items-center gap-2 mt-1 text-xs text-slate-500">
                <span>{activeChannel.participantsCount} enrolled members</span>
                {activeChannel.officeHours && (
                  <>
                    <span>•</span>
                    <span className="text-amber-700 font-medium">
                      Office Hours: {activeChannel.officeHours}
                    </span>
                  </>
                )}
              </div>
            </div>

            {/* Moderator Action Controls */}
            {(currentUserRole === 'TEACHER' || currentUserRole === 'ADMIN') && (
              <div className="flex items-center gap-2">
                <button
                  onClick={handleTogglePostMode}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition ${
                    activeChannel.postMode === 'TEACHERS_ONLY'
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                      : 'bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100'
                  }`}
                >
                  {activeChannel.postMode === 'TEACHERS_ONLY'
                    ? 'Switch to Open Discussion'
                    : 'Switch to Teachers-Only'}
                </button>
              </div>
            )}
          </div>

          {/* Pinned Banner */}
          {pinnedMessage && (
            <div className="bg-amber-50/80 border-b border-amber-200 px-4 py-2.5 text-xs text-amber-900 flex items-start justify-between gap-2">
              <div className="flex items-start gap-2">
                <span className="font-bold text-amber-800">📌 PINNED:</span>
                <span className="line-clamp-1">{pinnedMessage.content}</span>
              </div>
              <span className="text-[10px] text-amber-700 whitespace-nowrap">
                {pinnedMessage.senderName}
              </span>
            </div>
          )}

          {/* Messages Stream */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
            {activeMessages.map((m) => {
              if (m.senderRole === 'SYSTEM') {
                return (
                  <div key={m.id} className="text-center my-3">
                    <span className="text-[11px] bg-slate-100 text-slate-600 px-3 py-1 rounded-full border border-slate-200">
                      ℹ️ {m.content}
                    </span>
                  </div>
                );
              }

              const isMe =
                (currentUserRole === 'TEACHER' && m.senderRole === 'TEACHER') ||
                (currentUserRole === 'PARENT' && m.senderRole === 'PARENT');

              return (
                <div
                  key={m.id}
                  className={`flex flex-col ${isMe ? 'items-end' : 'items-start'} group`}
                >
                  <div className="flex items-center gap-2 mb-1 px-1">
                    <span className="text-xs font-bold text-slate-700">{m.senderName}</span>
                    <span
                      className={`text-[10px] px-1.5 py-0.2 rounded font-semibold ${
                        m.senderRole === 'TEACHER'
                          ? 'bg-indigo-100 text-indigo-800'
                          : m.senderRole === 'ADMIN'
                          ? 'bg-purple-100 text-purple-800'
                          : 'bg-emerald-100 text-emerald-800'
                      }`}
                    >
                      {m.senderRole}
                    </span>
                    <span className="text-[10px] text-slate-400">{m.timestamp}</span>
                  </div>

                  <div
                    className={`max-w-md p-3.5 rounded-2xl text-xs leading-relaxed relative ${
                      m.isDeleted
                        ? 'bg-slate-100 text-slate-400 italic'
                        : isMe
                        ? 'bg-indigo-600 text-white rounded-tr-xs'
                        : 'bg-slate-100 text-slate-800 rounded-tl-xs'
                    }`}
                  >
                    {m.content}
                  </div>

                  {/* Message Action Bar (Delete / Report) */}
                  {!m.isDeleted && (
                    <div className="opacity-0 group-hover:opacity-100 transition flex items-center gap-2 mt-1 px-1 text-[11px] text-slate-400">
                      {(currentUserRole === 'TEACHER' || currentUserRole === 'ADMIN') && (
                        <button
                          onClick={() => handleDeleteMessage(m.id)}
                          className="hover:text-rose-600 hover:underline"
                        >
                          Delete (Mod)
                        </button>
                      )}
                      <button
                        onClick={() => handleReportMessage(m.id)}
                        className="hover:text-amber-600 hover:underline"
                      >
                        Report
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Composer or Mode Notice */}
          <div className="p-4 border-t border-slate-200 bg-slate-50/30">
            {canPost ? (
              <form onSubmit={handleSendMessage} className="flex items-center gap-3">
                <input
                  type="text"
                  placeholder={
                    activeChannel.postMode === 'TEACHERS_ONLY'
                      ? 'Post announcement to class...'
                      : 'Type a message...'
                  }
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  className="flex-1 bg-white border border-slate-300 rounded-xl px-4 py-2.5 text-xs text-slate-800 focus:outline-none focus:border-indigo-500"
                />
                <button
                  type="submit"
                  disabled={!inputMessage.trim()}
                  className="px-4 py-2.5 bg-indigo-600 text-white rounded-xl text-xs font-semibold hover:bg-indigo-700 transition disabled:opacity-40"
                >
                  Send
                </button>
              </form>
            ) : (
              <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-center text-xs text-amber-800">
                🔒 <strong>Teachers-Only Mode:</strong> This official class channel is currently in announcement mode. Direct replies are disabled to prevent spam.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
