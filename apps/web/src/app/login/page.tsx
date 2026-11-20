'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { getTranslation, Locale } from '@school-os/i18n';

export default function LoginPage() {
  const [locale, setLocale] = useState<Locale>('en');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');

  const t = getTranslation(locale);
  const isUrdu = locale === 'ur';

  return (
    <div
      dir={isUrdu ? 'rtl' : 'ltr'}
      className="flex min-h-screen items-center justify-center bg-slate-50 p-4"
    >
      <div className="w-full max-w-md bg-white rounded-2xl shadow-sm border border-slate-200 p-8">
        <div className="flex items-center justify-between pb-6 border-b border-slate-100">
          <div>
            <h1 className="text-xl font-bold text-slate-900">{t.common.appName}</h1>
            <p className="text-xs text-slate-500 mt-0.5">
              {isUrdu ? 'لاہور کینٹ پبلک ہائی اسکول' : 'Lahore Cantt Public High School'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setLocale(locale === 'en' ? 'ur' : 'en')}
            className="px-2.5 py-1 text-xs font-semibold rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 transition"
          >
            {locale === 'en' ? 'اردو (Urdu)' : 'English'}
          </button>
        </div>

        <form
          className="mt-6 space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            alert(`Login submitted: ${phone}`);
          }}
        >
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              {t.auth.phone}
            </label>
            <input
              type="tel"
              required
              placeholder="03001234567"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              {t.auth.password}
            </label>
            <input
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            />
          </div>

          <button
            type="submit"
            className="w-full py-2.5 px-4 rounded-lg bg-indigo-600 text-white font-medium text-sm hover:bg-indigo-700 transition shadow-sm"
          >
            {t.auth.login}
          </button>
        </form>

        <div className="mt-6 pt-4 border-t border-slate-100 text-center">
          <Link href="/" className="text-xs text-indigo-600 hover:underline">
            ← {isUrdu ? 'ہوم پیج پر واپس جائیں' : 'Back to Home'}
          </Link>
        </div>
      </div>
    </div>
  );
}
