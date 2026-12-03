'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { getTranslation, Locale } from '@school-os/i18n';

export default function LoginPage() {
  const [locale, setLocale] = useState<Locale>('en');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [useOtp, setUseOtp] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [loginSuccess, setLoginSuccess] = useState<any | null>(null);

  const t = getTranslation(locale);
  const isUrdu = locale === 'ur';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMessage(null);

    try {
      const payload: Record<string, string> = {
        phone,
        platform: 'web',
      };
      if (useOtp) {
        payload.otp = otp;
      } else {
        payload.password = password;
      }

      // Sign-in lives on the NestJS API, not on this Next.js server, so call
      // the configured API base URL instead of a relative path that 404s.
      const apiBase = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1';
      const res = await fetch(`${apiBase}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Login failed. Please check your credentials.');
      }

      setLoginSuccess(data.user);
      if (typeof window !== 'undefined') {
        localStorage.setItem('school_os_access_token', data.accessToken);
        localStorage.setItem('school_os_refresh_token', data.refreshToken);
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'An unexpected connection error occurred');
    } finally {
      setLoading(false);
    }
  };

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
              {isUrdu ? 'لاہور کینٹ پبلک ہائی اسکول' : 'DEMO SCHOOL'}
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

        {loginSuccess ? (
          <div className="mt-6 p-4 rounded-xl bg-emerald-50 border border-emerald-200">
            <h2 className="text-sm font-bold text-emerald-800">
              {isUrdu ? 'خوش آمدید!' : 'Welcome back!'}
            </h2>
            <p className="text-xs text-emerald-700 mt-1 font-mono">
              {loginSuccess.phone} ({loginSuccess.school?.name})
            </p>
            <div className="mt-3 flex gap-2">
              <Link
                href="/"
                className="inline-block py-1.5 px-3 rounded-lg bg-emerald-600 text-white text-xs font-medium hover:bg-emerald-700 transition"
              >
                {isUrdu ? 'ڈیش بورڈ پر جائیں' : 'Continue to Dashboard'}
              </Link>
            </div>
          </div>
        ) : (
          <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
            {errorMessage && (
              <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-700">
                {errorMessage}
              </div>
            )}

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

            {!useOtp ? (
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-medium text-slate-700">
                    {t.auth.password}
                  </label>
                  <button
                    type="button"
                    onClick={() => setUseOtp(true)}
                    className="text-xs text-indigo-600 hover:underline"
                  >
                    {isUrdu ? 'OTP سے لاگ ان کریں' : 'Login with OTP'}
                  </button>
                </div>
                <input
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>
            ) : (
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-medium text-slate-700">
                    {t.auth.enterOtp}
                  </label>
                  <button
                    type="button"
                    onClick={() => setUseOtp(false)}
                    className="text-xs text-indigo-600 hover:underline"
                  >
                    {isUrdu ? 'پاس ورڈ سے لاگ ان کریں' : 'Use Password'}
                  </button>
                </div>
                <input
                  type="text"
                  maxLength={6}
                  placeholder="123456"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 font-mono tracking-widest text-center"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 px-4 rounded-lg bg-indigo-600 text-white font-medium text-sm hover:bg-indigo-700 disabled:opacity-60 transition shadow-sm"
            >
              {loading ? t.common.loading : t.auth.login}
            </button>
          </form>
        )}

        <div className="mt-6 pt-4 border-t border-slate-100 text-center">
          <Link href="/" className="text-xs text-indigo-600 hover:underline">
            ← {isUrdu ? 'ہوم پیج پر واپس جائیں' : 'Back to Home'}
          </Link>
        </div>
      </div>
    </div>
  );
}
