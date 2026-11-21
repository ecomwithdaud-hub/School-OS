'use client';

import React, { useState } from 'react';
import Link from 'next/link';

interface ArticleItem {
  id: string;
  slug: string;
  titleEn: string;
  titleUr: string;
  excerptEn: string;
  excerptUr: string;
  contentEn: string;
  contentUr: string;
  category: 'NEWS' | 'CIRCULAR' | 'EVENT' | 'ADMISSION' | 'ACHIEVEMENT' | 'FACILITY';
  isPinned: boolean;
  publishedAt: string;
  author: string;
  campusName: string;
}

interface FacilityItem {
  id: string;
  nameEn: string;
  nameUr: string;
  type: string;
  descriptionEn: string;
  descriptionUr: string;
  capacity: number;
  safetyCertified: boolean;
  icon: string;
}

export default function PublicSchoolPortalPage() {
  const [lang, setLang] = useState<'en' | 'ur'>('en');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [activeArticle, setActiveArticle] = useState<ArticleItem | null>(null);

  const articles: ArticleItem[] = [
    {
      id: 'art-1',
      slug: 'matric-board-results-2026-celebration',
      titleEn: 'LCPHS Achieves 98.4% Pass Rate in BISE Lahore Matric Examinations',
      titleUr: 'لاہور کینٹ پبلک ہائی اسکول کی میٹرک امتحانات میں 98.4 فیصد شاندار کامیابی',
      excerptEn: 'Board of Intermediate and Secondary Education Lahore awards top positions to LCPHS science students.',
      excerptUr: 'بورڈ آف انٹرمیڈیٹ اینڈ سیکنڈری ایجوکیشن لاہور میں اسکول کے طلبہ کی نمایاں پوزیشنز۔',
      contentEn:
        'Lahore Cantt Public High School (LCPHS) celebrates an extraordinary academic milestone as our Matriculation class of 2026 achieved an overall pass rate of 98.4% with 142 A+ grades across the Boys and Girls campuses. The Principal and Cantonment Board Education Director congratulated faculty and parents.',
      contentUr:
        'لاہور کینٹ پبلک ہائی اسکول نے سال 2026 کے میٹرک امتحانات میں 98.4 فیصد کامیابی اور 142 اے پلس گریڈز حاصل کر کے شاندار روایت برقرار رکھی۔ پرنسپل اور کنٹونمنٹ بورڈ ایجوکیشن ڈائریکٹر نے اساتذہ اور والدین کو مبارکباد پیش کی۔',
      category: 'ACHIEVEMENT',
      isPinned: true,
      publishedAt: '2026-11-18',
      author: 'Principal Secretariat',
      campusName: 'Both Campuses',
    },
    {
      id: 'art-2',
      slug: 'admissions-open-spring-2027',
      titleEn: 'Admissions Open for Playgroup to Grade 9 (Session 2027-2028)',
      titleUr: 'پلے گروپ تا نہم کلاس داخلوں کا آغاز (تعلیمی سال 2027-2028)',
      excerptEn: 'Online registration begins under Open Merit and Cantonment Board / Armed Forces Ward quotas.',
      excerptUr: 'اوپن میرٹ اور کنٹونمنٹ بورڈ و مسلح افواج کے بچوں کے کوٹہ پر آن لائن رجسٹریشن کا آغاز۔',
      contentEn:
        'Admissions are now officially open at LCPHS Boys Campus (Saddar) and Girls Campus (Sarwar Road). In compliance with Cantonment Board Education Regulations, 10% reserved concession seats are allocated for armed forces wards, orphans, and deserving merit scholars. Apply online through the Admissions desk.',
      contentUr:
        'لاہور کینٹ پبلک ہائی اسکول بوائز کیمپس (صدر) اور گرلز کیمپس (سرور روڈ) میں داخلوں کا آغاز ہو چکا ہے۔ کنٹونمنٹ بورڈ ایجوکیشن رولز کے تحت 10 فیصد مخصوص نشستیں شہداء و فوجی اہلکاروں کے بچوں اور مستحق طلبہ کے لیے مختص ہیں۔',
      category: 'ADMISSION',
      isPinned: true,
      publishedAt: '2026-11-20',
      author: 'Admissions Directorate',
      campusName: 'Central Admission Desk',
    },
    {
      id: 'art-3',
      slug: 'annual-sports-gala-ayub-stadium',
      titleEn: 'Annual Sports Gala 2026 to be Hosted at Ayub Stadium Cantt',
      titleUr: 'سالانہ سپورٹس گالا 2026 کا ایوب اسٹیڈیم لاہور کینٹ میں انعقاد',
      excerptEn: 'Athletics, cricket, badminton, and gymnastics championships scheduled for next month.',
      excerptUr: 'ایتھلیٹکس، کرکٹ، بیڈمنٹن اور جمناسٹکس کے بین المدارس مقابلے آئندہ ماہ منعقد ہوں گے۔',
      contentEn:
        'The LCPHS Annual Sports Championship will commence on December 12 at Ayub Stadium Lahore Cantt. Over 800 student-athletes from Grade 5 to Grade 10 Matric will compete for inter-house trophies. Parents and alumni are warmly invited.',
      contentUr:
        'لاہور کینٹ پبلک ہائی اسکول کا سالانہ کھیلوں کا مقابلہ 12 دسمبر کو ایوب اسٹیڈیم میں شروع ہوگا۔ پرائمری تا میٹرک کے 800 سے زائد طلبہ حصہ لیں گے۔ والدین اور سابق طلبہ کو شرکت کی دعوت دی جاتی ہے۔',
      category: 'EVENT',
      isPinned: false,
      publishedAt: '2026-11-15',
      author: 'Director of Physical Education',
      campusName: 'Boys Campus Sports Directorate',
    },
    {
      id: 'art-4',
      slug: 'winter-uniform-schedule-circular',
      titleEn: 'Circular: Mandatory Winter Uniform Transition from 1st December',
      titleUr: 'سرکلر: یکم دسمبر سے موسم سرما کے باضابطہ یونیفارم کی پابندی لازمی',
      excerptEn: 'Navy blue blazer, grey trousers, school tie, and black oxford shoes mandatory.',
      excerptUr: 'نیوی بلیو بلیزر، گرے پینٹ، اسکول ٹائی اور سیاہ چمڑے کے جوتے لازمی قرار۔',
      contentEn:
        'All students must adhere to the official winter uniform policy starting December 1st. Discipline prefects and gate supervisors will monitor student turnout at morning assembly.',
      contentUr:
        'تمام طلبہ یکم دسمبر سے موسم سرما کا مکمل یونیفارم زیب تن کر کے آئیں۔ صبح کی اسمبلی میں ڈسپلن کمیٹی یونیفارم کا باقاعدہ معائنہ کرے گی۔',
      category: 'CIRCULAR',
      isPinned: false,
      publishedAt: '2026-11-12',
      author: 'Dean of Discipline',
      campusName: 'Both Campuses',
    },
  ];

  const facilities: FacilityItem[] = [
    {
      id: 'fac-1',
      nameEn: 'Dr. Abdus Salam Advanced Science & Robotics Lab',
      nameUr: 'ڈاکٹر عبدالسلام ایڈوانسڈ سائنس اور روبوٹکس لیب',
      type: 'SCIENCE_LAB',
      descriptionEn: 'Equipped with digital microscopes, IoT kits, and chemical safety hoods.',
      descriptionUr: 'ڈیجیٹل مائیکروسکوپس، روبوٹکس کٹس اور کیمیائی حفاظتی نظام سے آراستہ جدید لیب۔',
      capacity: 45,
      safetyCertified: true,
      icon: '🔬',
    },
    {
      id: 'fac-2',
      nameEn: 'Quaid-e-Azam Central Library & Digital Research Suite',
      nameUr: 'قائداعظم سنٹرل لائبریری اور ڈیجیٹل ریسرچ یونٹ',
      type: 'LIBRARY',
      descriptionEn: 'Over 12,000 cataloged volumes, Urdu literature, and high-speed research terminals.',
      descriptionUr: '12 ہزار سے زائد کتب، اردو و انگریزی لٹریچر اور تیز رفتار آن لائن کتب خانہ۔',
      capacity: 120,
      safetyCertified: true,
      icon: '📚',
    },
    {
      id: 'fac-3',
      nameEn: 'Major Shabbir Sharif (NH) Sports Complex & Pavilion',
      nameUr: 'میجر شبیر شریف شہید (نشان حیدر) اسپورٹس کمپلیکس',
      type: 'SPORTS_GROUND',
      descriptionEn: 'Grass athletics track, turf cricket pitch, basketball and badminton courts.',
      descriptionUr: 'ایتھلیٹکس ٹریک، کرکٹ پچ، باسکٹ بال کورٹ اور جمناسٹکس کی سہولیات۔',
      capacity: 500,
      safetyCertified: true,
      icon: '⚽',
    },
    {
      id: 'fac-4',
      nameEn: 'Senior Boys Hostel (Jinnah Hall) & Boarding House',
      nameUr: 'جناح ہال بوائز ہاسٹل و بورڈنگ ہاؤس',
      type: 'HOSTEL',
      descriptionEn: 'Residential dormitories with 24/7 CCTV, warden supervision, and hygienic mess.',
      descriptionUr: 'بورڈنگ طلبہ کے لیے آرام دہ کمرے، حفظان صحت کے اصولوں پر میس اور نگران عملہ۔',
      capacity: 180,
      safetyCertified: true,
      icon: '🏢',
    },
  ];

  const filteredArticles =
    selectedCategory === 'ALL'
      ? articles
      : articles.filter((a) => a.category === selectedCategory);

  const isUrdu = lang === 'ur';

  return (
    <div
      className={`min-h-screen bg-slate-50 text-slate-900 transition-all ${
        isUrdu ? 'font-[Nastaliq,system-ui] text-right' : 'text-left'
      }`}
      dir={isUrdu ? 'rtl' : 'ltr'}
    >
      {/* Prominent Staging Demo Banner */}
      <div className="bg-amber-500 text-slate-950 px-6 py-2 text-xs font-bold flex items-center justify-center gap-2 border-b border-amber-600 shadow-inner text-center">
        <span>⚠️</span>
        <span>
          {isUrdu
            ? 'نمائشی ڈیٹا - غیر تصدیق شدہ: یہ پورٹل صرف اسٹیجنگ ٹیسٹنگ کے لیے ہے۔ تمام اعداد و شمار اور اعلانات ڈیمو ہیں۔'
            : 'DEMO DATA - NOT VERIFIED: This public portal is operating in a staging test environment with placeholder demo data.'}
        </span>
      </div>

      {/* Top Banner / Cantonment Regulatory Seal */}
      <div className="bg-slate-900 text-slate-300 px-6 py-2.5 text-xs flex flex-wrap justify-between items-center border-b border-slate-800">
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-emerald-950 text-emerald-400 font-semibold border border-emerald-800">
            ✓ {isUrdu ? 'کنٹونمنٹ بورڈ تسلیم شدہ' : 'Cantonment Board Recognized'}
          </span>
          <span className="hidden sm:inline">
            {isUrdu
              ? 'لاہور کینٹ پبلک ہائی اسکول • الحاق شدہ BISE لاہور'
              : 'Lahore Cantt Public High School • Affiliated with BISE Lahore'}
          </span>
        </div>
        <div className="flex items-center gap-4">
          <Link
            href="/compliance"
            className="text-amber-400 hover:text-amber-300 underline font-medium flex items-center gap-1"
          >
            📜 {isUrdu ? 'سالانہ انسپکشن رپورٹ' : 'Annual Inspection Dossier'}
          </Link>
          <div className="flex items-center gap-1 bg-slate-800 p-1 rounded border border-slate-700">
            <button
              onClick={() => setLang('en')}
              className={`px-2 py-0.5 rounded text-xs font-semibold ${
                lang === 'en'
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              English
            </button>
            <button
              onClick={() => setLang('ur')}
              className={`px-2 py-0.5 rounded text-xs font-semibold ${
                lang === 'ur'
                  ? 'bg-emerald-600 text-white font-[Nastaliq]'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              اردو
            </button>
          </div>
        </div>
      </div>

      {/* Main Navigation Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-sm">
        <div className="max-w-7xl mx-auto px-6 py-4 flex flex-wrap justify-between items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-blue-900 text-amber-400 rounded-xl flex items-center justify-center text-2xl font-bold shadow-md">
              🏛️
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900">
                {isUrdu
                  ? 'لاہور کینٹ پبلک ہائی اسکول'
                  : 'Lahore Cantt Public High School'}
              </h1>
              <p className="text-xs text-slate-500 font-medium">
                {isUrdu
                  ? 'علم • وقار • کردار — زیر سرپرستی لاہور کنٹونمنٹ بورڈ'
                  : 'Knowledge • Honor • Character — Under Patronage of Lahore Cantonment Board'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="text-xs font-semibold text-slate-600 hover:text-blue-600 px-3 py-2 rounded-lg hover:bg-slate-100 transition"
            >
              ← {isUrdu ? 'مرکزی ڈیش بورڈ' : 'School OS Dashboard'}
            </Link>
            <Link
              href="/admissions"
              className="px-4 py-2 bg-blue-600 text-white rounded-lg text-xs font-bold shadow hover:bg-blue-700 transition"
            >
              {isUrdu ? 'آن لائن داخلہ فارم' : 'Apply for Admission'}
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Showcase Section */}
      <section className="bg-gradient-to-r from-blue-950 via-slate-900 to-blue-900 text-white py-16 px-6 relative overflow-hidden">
        <div className="max-w-6xl mx-auto relative z-10">
          <div className="inline-block px-3 py-1 rounded-full bg-blue-800/60 border border-blue-400/30 text-blue-200 text-xs font-semibold mb-4">
            🎓 {isUrdu ? 'تعلیمی سیشن 2026-2027' : 'Academic Session 2026-2027'}
          </div>
          <h2 className="text-3xl sm:text-5xl font-extrabold leading-tight max-w-3xl mb-4">
            {isUrdu
              ? 'تعلیمی میدان میں نصف صدی پر محیط شاندار روایت'
              : 'Shaping Future Leaders with Academic Excellence & Moral Discipline'}
          </h2>
          <p className="text-slate-300 text-sm sm:text-base max-w-2xl mb-8 leading-relaxed">
            {isUrdu
              ? 'لاہور کینٹ پبلک ہائی اسکول بوائز اور گرلز کیمپسز میں میٹرک سائنس اور کمپیوٹر سائنس کی اعلیٰ ترین تعلیم، جدید لیبارٹریز اور ہم نصابی سرگرمیوں کے ساتھ۔'
              : 'Dedicated to providing high-caliber Matriculation education across dedicated Boys and Girls campuses in Lahore Cantonment, featuring advanced STEM laboratories, digital research facilities, and an honorable heritage.'}
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-3xl">
            <div className="bg-white/10 backdrop-blur-md p-4 rounded-xl border border-white/10">
              <div className="text-2xl sm:text-3xl font-extrabold text-amber-400">
                2,000+
              </div>
              <div className="text-xs text-slate-300 mt-1">
                {isUrdu ? 'کل زیر تعلیم طلبہ' : 'Enrolled Students'}
              </div>
            </div>
            <div className="bg-white/10 backdrop-blur-md p-4 rounded-xl border border-white/10">
              <div className="text-2xl sm:text-3xl font-extrabold text-emerald-400">
                98.4%
              </div>
              <div className="text-xs text-slate-300 mt-1">
                {isUrdu ? 'میٹرک بورڈ رزلٹ' : 'Matric BISE Pass Rate'}
              </div>
            </div>
            <div className="bg-white/10 backdrop-blur-md p-4 rounded-xl border border-white/10">
              <div className="text-2xl sm:text-3xl font-extrabold text-sky-400">
                25:1
              </div>
              <div className="text-xs text-slate-300 mt-1">
                {isUrdu ? 'استاد و طالب علم تناسب' : 'Student-Teacher Ratio'}
              </div>
            </div>
            <div className="bg-white/10 backdrop-blur-md p-4 rounded-xl border border-white/10">
              <div className="text-2xl sm:text-3xl font-extrabold text-purple-400">
                12%
              </div>
              <div className="text-xs text-slate-300 mt-1">
                {isUrdu ? 'مستحق و فوجی کوٹہ رعایت' : 'Needy & Armed Quota'}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Area: Notices & Facilities */}
      <main className="max-w-7xl mx-auto px-6 py-12 space-y-12">
        {/* Multilingual CMS Circulars & Notices */}
        <section>
          <div className="flex flex-wrap justify-between items-end mb-6 gap-4 border-b border-slate-200 pb-4">
            <div>
              <h3 className="text-xl font-bold text-slate-900">
                📢 {isUrdu ? 'اعلانات و نوٹس بورڈ' : 'Notices & Circulars'}
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                {isUrdu
                  ? 'لاہور کینٹ پبلک ہائی اسکول کی سرکاری سرکلرز اور تعلیمی خبریں'
                  : 'Official announcements, academic notices, and circulars from Principal Secretariat'}
              </p>
            </div>
            <div className="flex flex-wrap gap-2 text-xs">
              {['ALL', 'ACHIEVEMENT', 'ADMISSION', 'EVENT', 'CIRCULAR'].map(
                (cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3 py-1.5 rounded-lg font-medium transition ${
                      selectedCategory === cat
                        ? 'bg-slate-900 text-white'
                        : 'bg-white border border-slate-300 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    {cat}
                  </button>
                ),
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredArticles.map((article) => (
              <div
                key={article.id}
                onClick={() => setActiveArticle(article)}
                className={`cursor-pointer bg-white p-6 rounded-2xl border transition shadow-sm hover:shadow-md ${
                  article.isPinned
                    ? 'border-blue-300 bg-blue-50/20'
                    : 'border-slate-200'
                }`}
              >
                <div className="flex justify-between items-start gap-4 mb-3">
                  <span
                    className={`px-2.5 py-1 rounded-md text-xs font-bold ${
                      article.category === 'ACHIEVEMENT'
                        ? 'bg-emerald-100 text-emerald-800'
                        : article.category === 'ADMISSION'
                        ? 'bg-blue-100 text-blue-800'
                        : article.category === 'EVENT'
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-slate-100 text-slate-800'
                    }`}
                  >
                    {article.category}
                  </span>
                  <div className="text-xs text-slate-400">
                    📅 {article.publishedAt}
                  </div>
                </div>

                <h4 className="text-base font-bold text-slate-900 mb-2 hover:text-blue-600 transition">
                  {isUrdu ? article.titleUr : article.titleEn}
                </h4>

                <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed mb-4">
                  {isUrdu ? article.excerptUr : article.excerptEn}
                </p>

                <div className="flex justify-between items-center text-xs text-slate-500 pt-3 border-t border-slate-100">
                  <span>🏢 {article.campusName}</span>
                  <span className="text-blue-600 font-semibold">
                    {isUrdu ? 'مزید پڑھیں ←' : 'Read Full Notice →'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Campus Facilities Showcase */}
        <section>
          <div className="mb-6 border-b border-slate-200 pb-4">
            <h3 className="text-xl font-bold text-slate-900">
              🏛️ {isUrdu ? 'اسکول کی سہولیات و انفراسٹرکچر' : 'Campus Facilities & Infrastructure'}
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              {isUrdu
                ? 'بوائز و گرلز کیمپسز میں سائنس لیبز، لائبریری، اسپورٹس کمپلیکس اور رہائشی ہاسٹل'
                : 'Inspected facilities supporting academic, physical, and character development'}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {facilities.map((fac) => (
              <div
                key={fac.id}
                className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:border-blue-400 transition"
              >
                <div className="text-3xl mb-3">{fac.icon}</div>
                <h4 className="text-sm font-bold text-slate-900 mb-1">
                  {isUrdu ? fac.nameUr : fac.nameEn}
                </h4>
                <p className="text-xs text-slate-500 mb-4 leading-relaxed">
                  {isUrdu ? fac.descriptionUr : fac.descriptionEn}
                </p>
                <div className="flex justify-between items-center text-xs pt-3 border-t border-slate-100 text-slate-600 font-medium">
                  <span>👥 {isUrdu ? `گنجائش: ${fac.capacity}` : `Capacity: ${fac.capacity}`}</span>
                  <span className="text-emerald-700 font-bold">
                    ✓ {isUrdu ? 'حفاظتی مصدقہ' : 'Safety Certified'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Cantonment Board Compliance Seal Transparency Box */}
        <section className="bg-gradient-to-r from-slate-900 to-blue-950 text-white rounded-3xl p-8 shadow-xl">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded bg-amber-500/20 text-amber-300 text-xs font-semibold border border-amber-500/30">
                🛡️ {isUrdu ? 'شفافیت اور قانونی ضابطہ' : 'Statutory Compliance & Regulatory Transparency'}
              </div>
              <h3 className="text-2xl font-bold">
                {isUrdu
                  ? 'لاہور کنٹونمنٹ بورڈ سالانہ انسپکشن اور ضابطہ اخلاق'
                  : 'Cantonment Board Annual Inspection & Regulatory Accord'}
              </h3>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                {isUrdu
                  ? 'لاہور کینٹ پبلک ہائی اسکول کنٹونمنٹ تعلیمی ضوابط کے تحت 10 فیصد فیس رعایت کوٹہ، طالب علم و استاد تناسب 30:1 اور عمارت کے فائر سیفٹی معیار کی سختی سے پابندی کرتا ہے۔ تمام کوائف ڈیجیٹل مہر سے محفوظ ہیں۔'
                  : 'LCPHS operates in strict compliance with Cantonment Board Education Rules, upholding a student-teacher ratio ≤ 30:1, mandatory ≥ 10% fee concession quota for needy students and military wards, and building fitness safety.'}
              </p>
            </div>
            <Link
              href="/compliance"
              className="px-6 py-3.5 bg-amber-500 text-slate-950 rounded-xl font-bold text-xs sm:text-sm hover:bg-amber-400 transition shadow-lg shrink-0 text-center"
            >
              📜 {isUrdu ? 'سرکاری انسپکشن ڈوزیئر دیکھیں' : 'View Official Regulatory Dossier'}
            </Link>
          </div>
        </section>
      </main>

      {/* Article Detail Modal */}
      {activeArticle && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div
            className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto"
            dir={isUrdu ? 'rtl' : 'ltr'}
          >
            <div className="flex justify-between items-start">
              <div>
                <span className="px-2.5 py-1 rounded bg-blue-100 text-blue-800 text-xs font-bold">
                  {activeArticle.category}
                </span>
                <span className="text-xs text-slate-400 ml-3">
                  📅 {activeArticle.publishedAt} • {activeArticle.campusName}
                </span>
              </div>
              <button
                onClick={() => setActiveArticle(null)}
                className="text-slate-400 hover:text-slate-700 text-xl font-bold"
              >
                ✕
              </button>
            </div>

            <h3 className="text-xl font-bold text-slate-900">
              {isUrdu ? activeArticle.titleUr : activeArticle.titleEn}
            </h3>

            <div className="text-sm text-slate-700 leading-relaxed space-y-3 bg-slate-50 p-4 rounded-xl border border-slate-100">
              <p>{isUrdu ? activeArticle.contentUr : activeArticle.contentEn}</p>
            </div>

            <div className="flex justify-between items-center text-xs text-slate-500 pt-2 border-t">
              <span>✍️ {isUrdu ? `جاری کنندہ: ${activeArticle.author}` : `Issued by: ${activeArticle.author}`}</span>
              <button
                onClick={() => setActiveArticle(null)}
                className="px-4 py-2 bg-slate-900 text-white rounded-lg font-semibold hover:bg-slate-800"
              >
                {isUrdu ? 'بند کریں' : 'Close'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
