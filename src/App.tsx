import React, { useState, useEffect, useRef } from 'react';
import { toPng } from 'html-to-image';
import {
  Trees,
  Gamepad2,
  Utensils,
  BookOpen,
  Bike,
  Film,
  Sparkles,
  Calendar as CalendarIcon,
  Clock,
  MapPin,
  Users,
  Trash2,
  Plus,
  Download,
  RefreshCcw,
  Heart,
  Palette,
  Info,
  Edit2,
  Check,
  ChevronLeft,
  LayoutGrid,
  List,
  Sparkle,
  Type,
  X,
  FileDown
} from 'lucide-react';
import { FamilyActivity, CalendarTheme, THEMES, CATEGORIES } from './types';
import { PRESET_ACTIVITIES, SUGGESTED_IDEAS, DRIZZLE_QUOTES } from './data';

export default function App() {
  // --- STATE LIST ---
  const [activities, setActivities] = useState<FamilyActivity[]>([]);
  const [currentTheme, setCurrentTheme] = useState<CalendarTheme>(THEMES[0]);
  const [familyTitle, setFamilyTitle] = useState('خطتنا للوناسة وجمع اللقطات السعيدة 👨‍👩‍👧‍👦');
  const [plannerSubtitle, setPlannerSubtitle] = useState('رزنامة الترفيه لبناء ذكريات عائلية دافئة');
  const [customQuote, setCustomQuote] = useState(DRIZZLE_QUOTES[0]);
  const [layoutMode, setLayoutMode] = useState<'timeline' | 'grid'>('timeline');
  const [isExporting, setIsExporting] = useState(false);
  const [exportSuccess, setExportSuccess] = useState(false);

  // Form State
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<FamilyActivity['category']>('outdoor');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [location, setLocation] = useState('');
  const [notes, setNotes] = useState('');
  const [familyMembers, setFamilyMembers] = useState('جميع أفراد العائلة');
  const [emoji, setEmoji] = useState('🌳');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [posterSize, setPosterSize] = useState<'classic' | 'story'>('classic');

  // Validation / Warnings
  const [formError, setFormError] = useState('');

  // --- LOCAL STORAGE PERSISTENCE ---
  useEffect(() => {
    const savedActivities = localStorage.getItem('family_entertainment_activities');
    if (savedActivities) {
      try {
        setActivities(JSON.parse(savedActivities));
      } catch (e) {
        setActivities(getDefaultActivities());
      }
    } else {
      setActivities(getDefaultActivities());
    }

    const savedTitle = localStorage.getItem('family_calendar_title');
    if (savedTitle) setFamilyTitle(savedTitle);

    const savedSubtitle = localStorage.getItem('family_calendar_subtitle');
    if (savedSubtitle) setPlannerSubtitle(savedSubtitle);

    const savedQuote = localStorage.getItem('family_calendar_quote');
    if (savedQuote) setCustomQuote(savedQuote);

    const savedThemeId = localStorage.getItem('family_calendar_theme_id');
    if (savedThemeId) {
      const foundTheme = THEMES.find(t => t.id === savedThemeId);
      if (foundTheme) setCurrentTheme(foundTheme);
    }

    const savedLayout = localStorage.getItem('family_calendar_layout');
    if (savedLayout === 'grid' || savedLayout === 'timeline') {
      setLayoutMode(savedLayout);
    }

    const savedPosterSize = localStorage.getItem('family_calendar_postersize');
    if (savedPosterSize === 'story' || savedPosterSize === 'classic') {
      setPosterSize(savedPosterSize);
    }
  }, []);

  // Save updates to localStorage
  const saveActivitiesToStorage = (newActivities: FamilyActivity[]) => {
    localStorage.setItem('family_entertainment_activities', JSON.stringify(newActivities));
  };

  const getDefaultActivities = (): FamilyActivity[] => {
    return PRESET_ACTIVITIES.map((act, index) => ({
      ...act,
      id: `default-${index}-${Date.now()}`
    }));
  };

  const getDefaultEmojiForCategory = (cat: FamilyActivity['category']): string => {
    switch (cat) {
      case 'outdoor': return '🌳';
      case 'games': return '🎳';
      case 'food': return '🍕';
      case 'culture': return '📚';
      case 'sports': return '🚴';
      case 'movie': return '🎬';
      default: return '✨';
    }
  };

  // --- FORM SUBMISSION ---
  const handleAddOrUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setFormError('الرجاء إدخال اسم الفعالية الترفيهية!');
      return;
    }
    if (!date) {
      setFormError('الرجاء اختيار تاريخ الفعالية!');
      return;
    }
    if (!time) {
      setFormError('الرجاء اختيار وقت الفعالية!');
      return;
    }

    setFormError('');

    if (editingId) {
      // Update Mode
      const updated = activities.map(act => {
        if (act.id === editingId) {
          return {
            ...act,
            title: title.trim(),
            category,
            date,
            time,
            location: location.trim() || 'مكان يحدد لاحقاً',
            notes: notes.trim(),
            familyMembers: familyMembers.trim() || 'الجميع',
            emoji: emoji || getDefaultEmojiForCategory(category)
          };
        }
        return act;
      });
      setActivities(updated);
      saveActivitiesToStorage(updated);
      setEditingId(null);
    } else {
      // Add Mode
      const newActivity: FamilyActivity = {
        id: `act-${Date.now()}`,
        title: title.trim(),
        category,
        date,
        time,
        location: location.trim() || 'مكان يحدد لاحقاً',
        notes: notes.trim(),
        familyMembers: familyMembers.trim() || 'الجميع',
        emoji: emoji || getDefaultEmojiForCategory(category),
        isCompleted: false
      };
      const updated = [...activities, newActivity];
      setActivities(updated);
      saveActivitiesToStorage(updated);
    }

    // Reset Form
    setTitle('');
    setLocation('');
    setNotes('');
    setDate('');
    setTime('');
    setFamilyMembers('جميع أفراد العائلة');
    setCategory('outdoor');
    setEmoji('🌳');
  };

  // --- AUTOFILL FROM SUGGESTIONS ---
  const handleAutofill = (idea: typeof SUGGESTED_IDEAS[0]) => {
    setTitle(idea.title);
    setCategory(idea.category);
    setLocation(idea.location);
    setNotes(idea.notes);
    setFamilyMembers(idea.familyMembers);
    setEmoji(getDefaultEmojiForCategory(idea.category));

    // Set interactive dates to today or tomorrow as helper
    const today = new Date();
    const formattedToday = today.toISOString().split('T')[0];
    setDate(formattedToday);
    setTime("19:00");
  };

  // --- EDIT & DELETE ACTIONS ---
  const handleStartEdit = (act: FamilyActivity) => {
    setEditingId(act.id);
    setTitle(act.title);
    setCategory(act.category);
    setDate(act.date);
    setTime(act.time);
    setLocation(act.location);
    setNotes(act.notes || '');
    setFamilyMembers(act.familyMembers || 'جميع أفراد العائلة');
    setEmoji(act.emoji || getDefaultEmojiForCategory(act.category));
    setFormError('');

    // Smooth scroll form into view on mobile
    const formElement = document.getElementById('activity-form-container');
    if (formElement) {
      formElement.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleDelete = (id: string) => {
    if (window.confirm('هل أنت متأكد من حذف هذه الفعالية من الجدول؟')) {
      const filtered = activities.filter(act => act.id !== id);
      setActivities(filtered);
      saveActivitiesToStorage(filtered);
      if (editingId === id) {
        setEditingId(null);
        setTitle('');
        setLocation('');
        setNotes('');
        setDate('');
        setTime('');
      }
    }
  };

  const handleToggleComplete = (id: string) => {
    const updated = activities.map(act => {
      if (act.id === id) {
        return { ...act, isCompleted: !act.isCompleted };
      }
      return act;
    });
    setActivities(updated);
    saveActivitiesToStorage(updated);
  };

  // Load demo presets
  const handleLoadPresets = () => {
    if (window.confirm('سيتم استبدال الفعاليات الحالية بجدول ترفيهي نموذجي منسّق للاطلاع. هل ترغب بالاستمرار؟')) {
      const demoDateBase = new Date();
      
      const updatedDemo: FamilyActivity[] = PRESET_ACTIVITIES.map((act, idx) => {
        const offsetDate = new Date();
        offsetDate.setDate(demoDateBase.getDate() + idx);
        return {
          ...act,
          id: `demo-${idx}-${Date.now()}`,
          date: offsetDate.toISOString().split('T')[0]
        };
      });

      setActivities(updatedDemo);
      saveActivitiesToStorage(updatedDemo);
    };
  };

  const handleClearAll = () => {
    if (window.confirm('هل أنت متأكد من رغبتك بمسح جميع الفعاليات من الرزنامة؟')) {
      setActivities([]);
      saveActivitiesToStorage([]);
    }
  };

  const handleRotateQuote = () => {
    const currentIndex = DRIZZLE_QUOTES.indexOf(customQuote);
    const nextIndex = (currentIndex + 1) % DRIZZLE_QUOTES.length;
    setCustomQuote(DRIZZLE_QUOTES[nextIndex]);
    localStorage.setItem('family_calendar_quote', DRIZZLE_QUOTES[nextIndex]);
  };

  // --- DATE & TIME TRANSLATIONS IN ARABIC ---
  const formatArabicDate = (dateString: string) => {
    if (!dateString) return '';
    try {
      const dateVal = new Date(dateString);
      const days = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
      const months = [
        'يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
        'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'
      ];
      const dayName = days[dateVal.getDay()];
      const dayNum = dateVal.getDate();
      const monthName = months[dateVal.getMonth()];
      const year = dateVal.getFullYear();
      return `${dayName}، ${dayNum} ${monthName}`;
    } catch (e) {
      return dateString;
    }
  };

  const formatArabicTime = (timeString: string) => {
    if (!timeString) return '';
    try {
      const [hourStr, minStr] = timeString.split(':');
      let hour = parseInt(hourStr, 10);
      const min = minStr;
      const period = hour >= 12 ? 'مساءً' : 'صباحاً';
      if (hour === 0) hour = 12;
      else if (hour > 12) hour -= 12;
      return `${hour}:${min} ${period}`;
    } catch (e) {
      return timeString;
    }
  };

  const getRelativeDayBadge = (dateString: string) => {
    try {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      const actDate = new Date(dateString);
      actDate.setHours(0, 0, 0, 0);

      const diffTime = actDate.getTime() - today.getTime();
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

      if (diffDays === 0) return 'اليوم 📌';
      if (diffDays === 1) return 'غداً الراحة واسترخاء';
      if (diffDays === -1) return 'بالأمس مضى';
      return null;
    } catch (e) {
      return null;
    }
  };

  // --- STATIC CATEGORY TRANSLATIONS & ICONS ---
  const getCategoryDetails = (cat: FamilyActivity['category']) => {
    switch (cat) {
      case 'outdoor': return { label: 'رحلة خلوية', colorClass: 'border-emerald-500', icon: <Trees className="w-5 h-5 text-emerald-600" /> };
      case 'games': return { label: 'ألعاب ومسابقات', colorClass: 'border-indigo-500', icon: <Gamepad2 className="w-5 h-5 text-indigo-600" /> };
      case 'food': return { label: 'طعام ومطبخ', colorClass: 'border-amber-500', icon: <Utensils className="w-5 h-5 text-amber-600" /> };
      case 'culture': return { label: 'ثقافة وفنون', colorClass: 'border-rose-500', icon: <BookOpen className="w-5 h-5 text-rose-600" /> };
      case 'sports': return { label: 'رياضة وتحدي', colorClass: 'border-cyan-500', icon: <Bike className="w-5 h-5 text-cyan-600" /> };
      case 'movie': return { label: 'مسرح وسينما', colorClass: 'border-purple-500', icon: <Film className="w-5 h-5 text-purple-600" /> };
      default: return { label: 'ترفيه عام', colorClass: 'border-slate-400', icon: <Sparkles className="w-5 h-5 text-slate-500" /> };
    }
  };

  // --- SORTED CHRONOLOGICAL LIST ---
  const sortedActivities = [...activities].sort((a, b) => {
    const dateTimeA = new Date(`${a.date}T${a.time || '00:00'}`);
    const dateTimeB = new Date(`${b.date}T${b.time || '00:00'}`);
    return dateTimeA.getTime() - dateTimeB.getTime();
  });

  // --- IMAGE EXPORT UTILITY ---
  const handleExportPoster = async () => {
    const node = document.getElementById('family-calendar-poster');
    if (!node) return;

    setIsExporting(true);

    // Give state updates 450ms to flush completely
    setTimeout(() => {
      toPng(node, {
        cacheBust: true,
        quality: 1.0,
        pixelRatio: 2.5, // Ultra-sharp 2.5x resolution
        filter: (el: any) => {
          if (el.classList && el.classList.contains('no-export')) {
            return false;
          }
          return true;
        },
        style: {
          transform: 'none',
          boxShadow: 'none',
        }
      })
      .then((dataUrl) => {
        const link = document.createElement('a');
        const dObj = new Date();
        const stamp = `${dObj.getFullYear()}-${dObj.getMonth() + 1}-${dObj.getDate()}`;
        link.download = `رزنامة_الترفيه_العائلي_${stamp}.png`;
        link.href = dataUrl;
        link.click();
        setIsExporting(false);
        setExportSuccess(true);
        setTimeout(() => setExportSuccess(false), 5000);
      })
      .catch((err) => {
        console.error('Error in capturing preview:', err);
        setIsExporting(false);
        alert('وقع خطأ في معالجة جودة الصورة، يرجى المحاولة تالياً.');
      });
    }, 450);
  };

  // State localstorage callbacks for general items
  const handleUpdateFamilyTitle = (val: string) => {
    setFamilyTitle(val);
    localStorage.setItem('family_calendar_title', val);
  };

  const handleUpdateSubtitle = (val: string) => {
    setPlannerSubtitle(val);
    localStorage.setItem('family_calendar_subtitle', val);
  };

  const handleUpdateTheme = (theme: CalendarTheme) => {
    setCurrentTheme(theme);
    localStorage.setItem('family_calendar_theme_id', theme.id);
  };

  const handleUpdateLayout = (mode: 'timeline' | 'grid') => {
    setLayoutMode(mode);
    localStorage.setItem('family_calendar_layout', mode);
  };

  const handleUpdateQuote = (val: string) => {
    setCustomQuote(val);
    localStorage.setItem('family_calendar_quote', val);
  };

  return (
    <div id="full-app-root" className="min-h-screen bg-slate-100 text-slate-800 font-sans flex flex-col antialiased">
      
      {/* HEADER BAR */}
      <header id="app-header-nav" className="w-full bg-white border-b border-slate-200/90 shadow-xs py-4 px-6 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-rose-500 via-amber-500 to-amber-400 flex items-center justify-center shadow-md shadow-rose-400/10">
              <Heart className="w-6 h-6 text-white animate-pulse" />
            </div>
            <div>
              <h1 className="text-xl md:text-2xl font-bold tracking-tight text-slate-900 flex items-center gap-2">
                <span>رزنامة الترفيه العائلي</span>
                <span className="text-xs bg-rose-100 text-rose-800 px-2 py-0.5 rounded-full font-semibold">بسيطة وأنيقة ✨</span>
              </h1>
              <p className="text-xs text-slate-500">أضف فعاليات عائلتك الترفيهية وصمّم وصدّر الرزنامة بكبسة زر كأجمل صورة ومشاركة مع من تحب</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              id="btn-load-sample"
              onClick={handleLoadPresets}
              className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 transition-colors border border-indigo-200/50"
            >
              <RefreshCcw className="w-3.5 h-3.5" />
              <span>تحميل عينة نموذجية جاهزة</span>
            </button>
            
            <button
              id="btn-clear-all"
              onClick={handleClearAll}
              className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg bg-orange-50 hover:bg-orange-100 text-orange-700 transition-colors border border-orange-200/50"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>تفريغ الرزنامة</span>
            </button>
          </div>
        </div>
      </header>

      {/* CORE WORKSPACE APPLICATION CONTAINER */}
      <main id="app-workspace" className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6 lg:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* RIGHT COLUMN - CONTROLS & FORM DASHBOARD (5/12 cols) */}
        <section id="sidebar-dashboard" className="lg:col-span-5 flex flex-col gap-6 order-2 lg:order-1">
          
          {/* CUSTOMIZER BOX */}
          <div id="customize-panel" className="bg-white rounded-2xl shadow-xs border border-slate-200 p-5 flex flex-col gap-5">
            <h2 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-2.5 flex items-center gap-2">
              <Palette className="w-4 h-4 text-rose-500" />
              <span>لوحة تخصيص شكل وتصميم الرزنامة</span>
            </h2>

            {/* FAMILY TITLE EDITING */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-slate-700 flex items-center gap-1">
                <Type className="w-3.5 h-3.5 text-slate-400" />
                <span>عنوان الرزنامة الرئيسي</span>
              </label>
              <input
                type="text"
                value={familyTitle}
                onChange={(e) => handleUpdateFamilyTitle(e.target.value)}
                placeholder="عنوان الجدول (مثال: عطلة عائلتنا السعيدة)"
                className="w-full text-sm font-semibold text-slate-800 bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/20 rounded-xl px-3 py-2 shadow-inner transition-all outline-none"
              />
            </div>

            {/* PLANNER SUBTITLE */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-slate-700 flex items-center gap-1">
                <span>الوصف الفرعي</span>
              </label>
              <input
                type="text"
                value={plannerSubtitle}
                onChange={(e) => handleUpdateSubtitle(e.target.value)}
                placeholder="تفاصيل إضافية (مثال: لبناء ذكريات لا تُنسى في الإجازة)"
                className="w-full text-xs text-slate-800 bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/20 rounded-xl px-3 py-2 shadow-inner transition-all outline-none"
              />
            </div>

            {/* ARTISTIC THEME PICKER */}
            <div className="flex flex-col gap-2">
              <span className="text-xs font-bold text-slate-700 block">اختر السمة الفنية واللونية (Theme)</span>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-2 xl:grid-cols-3 gap-2">
                {THEMES.map((th) => {
                  const isSelected = th.id === currentTheme.id;
                  return (
                    <button
                      key={th.id}
                      onClick={() => handleUpdateTheme(th)}
                      className={`flex items-center gap-2 p-2.5 rounded-xl border text-right transition-all group relative cursor-pointer ${
                        isSelected
                          ? 'border-indigo-600 bg-indigo-50/50 shadow-xs'
                          : 'border-slate-200/80 bg-white hover:bg-slate-50'
                      }`}
                    >
                      <span className="text-lg">{th.icon}</span>
                      <div className="flex flex-col overflow-hidden">
                        <span className="text-[11px] font-bold text-slate-800 truncate leading-none mb-1">
                          {th.name.split(' ')[0]}
                        </span>
                        <span className="text-[9px] text-slate-400 truncate">
                          {th.id === 'sunset' ? 'دافئ رومانسي' : th.id === 'forest' ? 'طبيعي مهدئ' : th.id === 'starry' ? 'مظلم جذاب' : th.id === 'pastel' ? 'باستيل مبهج' : 'حديث فاخر'}
                        </span>
                      </div>
                      {isSelected && (
                        <div className="absolute top-1 left-1.5 w-3 h-3 rounded-full bg-indigo-600 flex items-center justify-center">
                          <Check className="w-2.5 h-2.5 text-white" />
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* COMBINED CONTROLS (POSTER SIZE, LAYOUT & QUOTES) */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {/* POSTER SIZE */}
              <div className="flex flex-col gap-1.5">
                <span className="text-xs font-bold text-slate-700">أبعاد ومقاس البطاقة</span>
                <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200/60">
                  <button
                    onClick={() => {
                      setPosterSize('classic');
                      localStorage.setItem('family_calendar_postersize', 'classic');
                    }}
                    className={`flex-1 flex items-center justify-center gap-1 py-1 px-1 rounded-lg text-[10px] font-bold transition-all cursor-pointer ${
                      posterSize === 'classic'
                        ? 'bg-white text-indigo-700 shadow-xs'
                        : 'text-slate-500 hover:text-slate-700'
                    }`}
                  >
                    <span>مربع 🟢</span>
                  </button>
                  <button
                    onClick={() => {
                      setPosterSize('story');
                      localStorage.setItem('family_calendar_postersize', 'story');
                    }}
                    className={`flex-1 flex items-center justify-center gap-1 py-1 px-1 rounded-lg text-[10px] font-bold transition-all cursor-pointer ${
                      posterSize === 'story'
                        ? 'bg-white text-indigo-700 shadow-xs'
                        : 'text-slate-500 hover:text-slate-700'
                    }`}
                  >
                    <span>ستوري 📱</span>
                  </button>
                </div>
              </div>

              {/* LAYOUT PICKER */}
              <div className="flex flex-col gap-1.5">
                <span className="text-xs font-bold text-slate-700">تخطيط الكروت الرئيسي</span>
                <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200/60">
                  <button
                    onClick={() => handleUpdateLayout('timeline')}
                    className={`flex-1 flex items-center justify-center gap-1 py-1 px-1 rounded-lg text-[10px] font-bold transition-all cursor-pointer ${
                      layoutMode === 'timeline'
                        ? 'bg-white text-indigo-700 shadow-xs'
                        : 'text-slate-500 hover:text-slate-700'
                    }`}
                  >
                    <span>جدول متتالي</span>
                  </button>
                  <button
                    onClick={() => handleUpdateLayout('grid')}
                    className={`flex-1 flex items-center justify-center gap-1 py-1 px-1 rounded-lg text-[10px] font-bold transition-all cursor-pointer ${
                      layoutMode === 'grid'
                        ? 'bg-white text-indigo-700 shadow-xs'
                        : 'text-slate-500 hover:text-slate-700'
                    }`}
                  >
                    <span>مربعات</span>
                  </button>
                </div>
              </div>

              {/* FAMILY QUOTE PRESETS */}
              <div className="flex flex-col gap-1.5">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold text-slate-700">حكمة ذيل الرزنامة</span>
                  <button 
                    onClick={handleRotateQuote}
                    className="text-[9px] text-indigo-600 font-bold hover:underline cursor-pointer"
                  >
                    تدوير 🔄
                  </button>
                </div>
                <input
                  type="text"
                  value={customQuote}
                  onChange={(e) => handleUpdateQuote(e.target.value)}
                  placeholder="مقولة ملهمة في ذيل الرزنامة"
                  className="w-full text-[10px] text-slate-700 bg-slate-50 border border-slate-200 rounded-xl px-2 py-1.5 outline-none focus:border-indigo-500 transition-all font-light"
                />
              </div>
            </div>
          </div>

          {/* ADD / EDIT ACTIVITY FORM */}
          <div id="activity-form-container" className="bg-white rounded-2xl shadow-xs border border-slate-200 p-5 flex flex-col gap-4">
            <h2 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-2 flex items-center justify-between">
              <span className="flex items-center gap-2">
                <Plus className="w-4 h-4 text-emerald-500" />
                <span>{editingId ? 'تعديل الفعالية المختارة ✏️' : 'إضافة فعالية يدوية جديدة 📅'}</span>
              </span>
              {editingId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(null);
                    setTitle('');
                    setLocation('');
                    setNotes('');
                    setDate('');
                    setTime('');
                    setFamilyMembers('جميع أفراد العائلة');
                    setCategory('outdoor');
                  }}
                  className="text-xs text-slate-400 hover:text-rose-500 flex items-center gap-1 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>إلغاء التعديل</span>
                </button>
              )}
            </h2>

            <form onSubmit={handleAddOrUpdate} className="flex flex-col gap-3">
              {formError && (
                <div className="p-2.5 text-xs text-rose-700 bg-rose-50 border border-rose-100 rounded-xl font-bold flex items-center gap-1.5 animate-bounce">
                  <span>⚠️</span>
                  <span>{formError}</span>
                </div>
              )}

              {/* TITLE */}
              <div className="flex flex-col gap-1">
                <label className="text-[11px] font-bold text-slate-600">اسم الفعالية الترفيهية *</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="مثال: رحلة لشواء الكستناء والتمشية"
                  className="w-full text-xs bg-slate-50/50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-xl px-3 py-2 outline-none transition-all"
                />
              </div>

              {/* CATEGORY & TARGET GROUP IN TWO SIDE FIELDS */}
              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1">
                  <label className="text-[11px] font-bold text-slate-600">تصنيف وقالب الفعالية</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as FamilyActivity['category'])}
                    className="w-full text-xs bg-slate-50/50 border border-slate-200 focus:bg-white rounded-xl px-2.5 py-2 outline-none cursor-pointer"
                  >
                    <option value="outdoor">🌳 رحلة وطبيعة خارجية</option>
                    <option value="games">🎳 ألعاب ومسارح ومرح</option>
                    <option value="food">🍕 وجبة عشاء أو كافيه عائلي</option>
                    <option value="culture">📚 ثقافة وفنون وتعلم</option>
                    <option value="sports">🚴 رياضة ولياقة وحركة</option>
                    <option value="movie">🎬 سينما وبوبكورن وسهرات</option>
                    <option value="other">✨ مميز ونادر جداً</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-[11px] font-bold text-slate-600">الفئة المستهدفة</label>
                  <input
                    type="text"
                    value={familyMembers}
                    onChange={(e) => setFamilyMembers(e.target.value)}
                    placeholder="الجميع / الصغار فقط"
                    className="w-full text-xs bg-slate-50/50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-xl px-3 py-2 outline-none transition-all"
                  />
                </div>
              </div>

              {/* DATE & TIME (2 COLS) */}
              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1">
                  <label className="text-[11px] font-bold text-slate-600">اليوم والتاريخ *</label>
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full text-xs bg-slate-50/50 border border-slate-200 rounded-xl px-2.5 py-1.5 outline-none focus:bg-white text-slate-700"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-[11px] font-bold text-slate-600">ساعة البدء والوقت *</label>
                  <input
                    type="time"
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    className="w-full text-xs bg-slate-50/50 border border-slate-200 rounded-xl px-2.5 py-1.5 outline-none focus:bg-white text-slate-700"
                  />
                </div>
              </div>

              {/* LOCATION / PLACE */}
              <div className="flex flex-col gap-1">
                <label className="text-[11px] font-bold text-slate-600">مكان التجمع / الموقع المقترح</label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="مثال: حديقة الحي، الصالة الكبرى، المخيم الخارجي"
                  className="w-full text-xs bg-slate-50/50 border border-slate-200 focus:border-indigo-500 rounded-xl px-3 py-2 outline-none"
                />
              </div>

              {/* STICKER PICKER */}
              <div className="flex flex-col gap-1">
                <label className="text-[11px] font-bold text-slate-600 flex justify-between">
                  <span>تميمة وملصق الفعالية (Emoji Sticker)</span>
                  <span className="text-[11px] font-black text-rose-600">{emoji}</span>
                </label>
                <div className="flex gap-1.5 overflow-x-auto pb-1.5 max-w-full scrollbar-none" style={{ direction: 'rtl' }}>
                  {['🥳', '🍿', '🥩', '🍩', '🍔', '🍕', '☕', '🍦', '🏕️', '⛺', '🚗', '🎢', '🎡', '🎈', '🏞️', '⚽', '🎮', '🎳', '🎨', '🎬', '🎻', '🏊', '🏖️', '🎂', '🎉', '🎁', '✨', '🚶', '🚴', '🛹', '💤'].map((em) => (
                    <button
                      key={em}
                      type="button"
                      onClick={() => setEmoji(em)}
                      className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 border transition-all text-base cursor-pointer ${
                        emoji === em 
                          ? 'bg-rose-50 border-rose-400 scale-110 shadow-xs' 
                          : 'bg-slate-50/50 border-slate-200/80 hover:bg-slate-100'
                      }`}
                    >
                      {em}
                    </button>
                  ))}
                </div>
              </div>

              {/* OPTIONAL EXPANDABLE NOTES */}
              <div className="flex flex-col gap-1">
                <label className="text-[11px] font-bold text-slate-600">ملاحظات ومهام توجيهية (اختياري)</label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="مثال: إحضار سترة دافئة، أو تحضير أوراق اللعب بالأمس"
                  rows={2}
                  className="w-full text-xs bg-slate-50/50 border border-slate-200 rounded-xl px-3 py-1.5 outline-none resize-none focus:bg-white"
                />
              </div>

              {/* ACTION SUBMIT */}
              <button
                type="submit"
                className={`w-full py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 shadow-md cursor-pointer ${
                  editingId
                    ? 'bg-amber-500 hover:bg-amber-600 text-white shadow-amber-500/10'
                    : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-600/10'
                }`}
              >
                {editingId ? <Check className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                <span>{editingId ? 'حفظ وتحديث معلومات التعديل' : 'إدراج في مسار الجدول الترفيهي'}</span>
              </button>
            </form>
          </div>

          {/* TEMPLATES INSPIRED SECTOR (WOW FEATURE) */}
          <div id="ideas-preset-box" className="bg-slate-50 border border-slate-200 rounded-2xl p-4">
            <h3 className="text-xs font-bold text-slate-800 mb-2 flex items-center gap-1">
              <Sparkle className="w-3.5 h-3.5 text-amber-500 fill-amber-500/30" />
              <span>أفكار سريعة ومقترحات (اضغط لتعبئة نموذجية سريعة)</span>
            </h3>
            <p className="text-[10px] text-slate-500 mb-3">انقر على أي من الأنشطة العائلية التالية لإضافتها وتعديل تفاصيل تاريخها فوراً وسهولة:</p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 gap-2">
              {SUGGESTED_IDEAS.map((idea, index) => {
                const catInfo = getCategoryDetails(idea.category);
                return (
                  <button
                    key={index}
                    onClick={() => handleAutofill(idea)}
                    className="flex flex-col items-start gap-1 p-2.5 rounded-xl bg-white border border-slate-200/80 hover:border-indigo-400 text-right hover:shadow-xs group cursor-pointer transition-all"
                  >
                    <span className="text-[11px] font-bold text-indigo-950 group-hover:text-indigo-600 transition-colors truncate w-full">
                      {idea.title}
                    </span>
                    <div className="flex items-center gap-1 text-[9px] text-slate-500">
                      <span>{catInfo.icon}</span>
                      <span className="font-medium">{catInfo.label}</span>
                      <span className="text-slate-300">•</span>
                      <span>{idea.location}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* LEFT COLUMN - THE CHERISHED CALENDAR POSTER (7/12 cols) */}
        <section id="preview-poster-space" className="lg:col-span-7 flex flex-col gap-4 order-1 lg:order-2">
          
          {/* EXPORT ACTION CONTROLLER CARD */}
          <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row justify-between items-center gap-3">
            <div>
              <span className="text-xs font-bold text-slate-900 block flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
                <span>لوحة المعاينة الفورية وصناعة اللوحة</span>
              </span>
              <p className="text-[11px] text-slate-500">هنا يظهر جدولك المنسّق تماماً بالشكل الذي سيصدّر للتحميل كصورة للواتساب والعائلة</p>
            </div>

            <button
              id="export-trigger-btn"
              disabled={isExporting}
              onClick={handleExportPoster}
              className={`px-5 py-3 rounded-xl text-xs font-bold text-white transition-all flex items-center gap-2 shadow-lg cursor-pointer ${
                isExporting 
                  ? 'bg-slate-400 opacity-80 cursor-wait' 
                  : 'bg-gradient-to-r from-rose-500 to-indigo-600 hover:scale-[1.03] hover:shadow-indigo-600/10'
              }`}
            >
              {isExporting ? (
                <>
                  <RefreshCcw className="w-4 h-4 animate-spin" />
                  <span>يرجى الانتظار، نلتقط صورة أنيقة...</span>
                </>
              ) : (
                <>
                  <FileDown className="w-4 h-4" />
                  <span>تصدير وحفظ كـ بطاقة وصورة للواتساب 🖼️</span>
                </>
              )}
            </button>
          </div>

          {exportSuccess && (
            <div className="p-3 text-xs bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl font-bold text-center flex items-center justify-center gap-2 animate-fade-in">
              <Check className="w-4 h-4" />
              <span>تهانينا! تم تحميل صورة الرزنامة الأنيقة بنجاح على جهازك. شارك خطتك مع الأهل الآن!</span>
            </div>
          )}

          {/* THE GOLDEN PORTRAIT POSTER BLOCK */}
          {/* We lock this to the exact beautiful layout. During export, buttons have .no-export so we target them in filter, making them clean and absent. */}
          <div className="overflow-x-auto rounded-3xl shadow-xl shadow-slate-300/40 bg-slate-200/40 p-4 flex justify-center">
            
            <div
              id="family-calendar-poster"
              className={`w-full ${
                posterSize === 'story' 
                  ? 'max-w-[480px] min-h-[960px] p-5 sm:p-6' 
                  : 'max-w-[650px] min-h-[850px] p-6 sm:p-8'
              } flex flex-col justify-between ${currentTheme.bgColor} transition-all relative rounded-2xl shrink-0`}
              style={{ direction: 'rtl' }}
            >
              {/* TOP BACKGROUND DECORATIVE WATERMARK CIRCLE */}
              <div className="absolute top-0 right-0 w-64 h-64 bg-rose-300/10 rounded-full blur-3xl pointer-events-none"></div>
              <div className="absolute bottom-12 left-0 w-80 h-80 bg-indigo-300/10 rounded-full blur-3xl pointer-events-none"></div>
 
              {/* DESIGNER INNER HEADER PATTERN */}
              <div>
                
                {/* HERO BANNER SECTION */}
                <div className={`rounded-2xl ${posterSize === 'story' ? 'p-4 sm:p-5 mb-4' : 'p-5 sm:p-6 mb-6'} text-center shadow-md relative overflow-hidden flex flex-col items-center justify-center ${currentTheme.headerBg}`}>
                  {/* Decorative subtle shine */}
                  <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-white/10 to-transparent pointer-events-none"></div>
                  
                  {/* Hearts Badge sticker */}
                  <div className="absolute top-3 right-3 bg-white/20 backdrop-blur-md text-[9px] text-white px-2.5 py-1 rounded-full font-bold uppercase tracking-widest flex items-center gap-1 border border-white/10">
                    <Heart className="w-2.5 h-2.5 fill-current" />
                    <span>صنعت بحب عائلي</span>
                  </div>
 
                  <span className="text-3xl sm:text-4xl mb-2 text-center select-none block filter drop-shadow-sm">
                    {currentTheme.id === 'sunset' ? '🌅' : currentTheme.id === 'forest' ? '🌲' : currentTheme.id === 'starry' ? '✨' : currentTheme.id === 'pastel' ? '🎈' : '🖤'}
                  </span>
 
                  <h1 className={`${posterSize === 'story' ? 'text-lg sm:text-xl' : 'text-xl sm:text-2xl'} font-bold tracking-tight select-all text-center ${currentTheme.headerText}`}>
                    {familyTitle || 'رزنامة الترفيه والجمعه'}
                  </h1>
 
                  <p className="text-xs text-white/90 font-light mt-1 text-center max-w-sm">
                    {plannerSubtitle || 'خطتنا لصناعة أمتع الذكريات الأسرية'}
                  </p>
 
                  <div className="mt-3.5 bg-black/10 text-white/90 px-3 py-1 rounded-full text-[10px] sm:text-xs font-semibold flex items-center gap-1.5 border border-white/5">
                    <CalendarIcon className="w-3 h-3 text-white" />
                    <span>تاريخ اليوم: {formatArabicDate(new Date().toISOString().split('T')[0])}</span>
                  </div>
                </div>
 
                {/* THE ACTIVITY CONTENTS LOOP */}
                <div id="poster-list-flow" className="flex flex-col gap-4">
                  {sortedActivities.length === 0 ? (
                    // CUTE EMPTY POSTER VIEW
                    <div className="bg-white/50 backdrop-blur-sm border border-slate-300/40 rounded-2xl p-12 text-center flex flex-col items-center justify-center gap-3">
                      <div className="w-14 h-14 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 mb-1">
                        <CalendarIcon className="w-8 h-8" />
                      </div>
                      <h4 className="text-sm font-bold text-slate-800">الرزنامة فارغة حالياً</h4>
                      <p className="text-xs text-slate-500 max-w-xs leading-relaxed">
                        لم تقم بإضافة أي فعاليات ترفيهية بعد. يرجى ملء النموذج اليدوي المصاحب في ركن اليمين أو الاستعانة بمقترحاتنا الجاهزة لإنشاء رزنامة أنيقة!
                      </p>
                    </div>
                  ) : (
                    // TIMELINE VS GRID DISPATCHER
                    <div className={layoutMode === 'timeline' ? "flex flex-col gap-3.5" : "grid grid-cols-1 sm:grid-cols-2 gap-3.5"}>
                      {sortedActivities.map((act) => {
                        const catDetail = getCategoryDetails(act.category);
                        const relBadge = getRelativeDayBadge(act.date);
                        
                        return (
                          <div
                            key={act.id}
                            className={`group relative p-4 rounded-xl border flex flex-col gap-2.5 overflow-hidden transition-all duration-300 ${
                              act.isCompleted ? 'opacity-85 shadow-sm' : 'shadow-xs'
                            } ${currentTheme.cardBg} ${currentTheme.cardBorder}`}
                          >
                            {/* Colorful sidebar stripe */}
                            <div className={`absolute top-0 right-0 w-1.5 h-full ${
                              act.isCompleted ? 'bg-emerald-500' : currentTheme.cardAccent
                            }`}></div>
 
                            {/* Header row in card */}
                            <div className="flex justify-between items-start gap-2">
                              <div className="flex items-center gap-2">
                                <span className="text-2xl select-none shrink-0" title={catDetail.label}>
                                  {act.emoji || getDefaultEmojiForCategory(act.category)}
                                </span>
                                <h3 className={`text-sm font-bold tracking-tight leading-snug select-all ${
                                  act.isCompleted ? 'line-through text-slate-400 decoration-slate-400/80 decoration-2' : currentTheme.textColor
                                }`}>
                                  {act.title}
                                </h3>
                              </div>
 
                              {/* Relative badge or Completed mark */}
                              <div className="flex items-center gap-1 shrink-0">
                                {act.isCompleted && (
                                  <span className="text-[9px] bg-emerald-500 text-white font-bold px-1.5 py-0.5 rounded-md flex items-center gap-0.5 shadow-sm select-none">
                                    <span>✓</span>
                                  </span>
                                )}
                                {relBadge ? (
                                  <span className="text-[9px] bg-amber-100 text-amber-800 border border-amber-200 px-2 py-0.5 rounded-full font-bold">
                                    {relBadge}
                                  </span>
                                ) : (
                                  <span className={`text-[9px] px-2 py-0.5 rounded-full ${currentTheme.badgeStyle[act.category] || 'bg-slate-100 text-slate-700'}`}>
                                    {catDetail.label}
                                  </span>
                                )}
                              </div>
                            </div>
 
                            {/* Details parameters */}
                            <div className="grid grid-cols-2 gap-2 text-xs text-slate-500 mt-0.5">
                              <div className="flex items-center gap-1 text-slate-600 truncate">
                                <CalendarIcon className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                                <span className={`text-[11px] truncate font-medium ${act.isCompleted ? 'line-through text-slate-400' : ''}`}>
                                  {formatArabicDate(act.date)}
                                </span>
                              </div>
 
                              <div className="flex items-center gap-1 text-slate-600 truncate">
                                <Clock className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                                <span className={`text-[11px] truncate font-medium ${act.isCompleted ? 'line-through text-slate-400' : ''}`}>
                                  الساعة {formatArabicTime(act.time)}
                                </span>
                              </div>
 
                              <div className="flex items-center gap-1 text-slate-600 truncate col-span-2">
                                <MapPin className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                                <span className={`text-[11px] truncate font-semibold ${act.isCompleted ? 'line-through text-slate-400' : ''}`}>
                                  الموقع: <span className={act.isCompleted ? 'text-slate-400' : 'text-slate-800'}>{act.location}</span>
                                </span>
                              </div>
                            </div>
 
                            {/* Targets / notes space */}
                            {(act.notes || act.familyMembers) && (
                              <div className="pt-2 border-t border-slate-100/50 mt-1 flex flex-col gap-1 text-[11px]">
                                {act.familyMembers && (
                                  <div className="flex items-center gap-1 font-semibold text-slate-800">
                                    <Users className="w-3 h-3 text-indigo-500 shrink-0" />
                                    <span className={act.isCompleted ? 'text-slate-400 font-normal' : ''}>المشاركون: {act.familyMembers}</span>
                                  </div>
                                )}
                                {act.notes && (
                                  <p className={`text-slate-500 italic block mt-0.5 pl-1 leading-relaxed bg-slate-50/50 p-1.5 rounded-lg border border-slate-100/50 ${
                                    act.isCompleted ? 'text-slate-400 font-normal line-through' : ''
                                  }`}>
                                    💡 {act.notes}
                                  </p>
                                )}
                              </div>
                            )}
 
                            {/* EDITOR AND DETECTOR ACTIONS (HIDDEN IN COMPILING IMAGE VIA CLASS "no-export") */}
                            <div className="mt-3.5 pt-2.5 border-t border-dashed border-slate-200/80 flex items-center justify-end gap-2 text-xs no-export">
                              {/* Toggle Completion Status */}
                              <button
                                type="button"
                                onClick={() => handleToggleComplete(act.id)}
                                className={`flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-bold rounded-lg transition-all cursor-pointer border ${
                                  act.isCompleted
                                    ? 'bg-emerald-50 text-emerald-800 border-emerald-300 hover:bg-emerald-100 shadow-inner'
                                    : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200 hover:border-slate-300'
                                }`}
                                title={act.isCompleted ? "تحديد كغير منجز" : "تحديد كمكتمل وناجح"}
                              >
                                <Check className={`w-3 h-3 ${act.isCompleted ? 'text-emerald-600' : 'text-slate-400'}`} />
                                <span>{act.isCompleted ? 'تم الإنجاز 🎉' : 'خطّ كمنجز'}</span>
                              </button>

                              <button
                                type="button"
                                onClick={() => handleStartEdit(act)}
                                className="flex items-center gap-1 px-3 py-1.5 text-[11px] font-bold bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 rounded-lg transition-all cursor-pointer"
                                title="تعديل الفعالية"
                              >
                                <Edit2 className="w-3 h-3 text-amber-600" />
                                <span>تعديل الفعالية</span>
                              </button>
                              
                              <button
                                type="button"
                                onClick={() => handleDelete(act.id)}
                                className="flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-bold bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-lg transition-all cursor-pointer"
                                title="حذف من الجدول"
                              >
                                <Trash2 className="w-3 h-3 text-rose-600" />
                                <span>حذف</span>
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
 
              </div>

              {/* POSTER FOOTER DESIGN */}
              <div className={`mt-8 p-4 rounded-xl text-center select-none ${currentTheme.footerBg}`}>
                <p className={`text-xs font-semibold px-2 italic text-center max-w-md mx-auto ${currentTheme.quoteColor}`}>
                  “ {customQuote} ”
                </p>
                <div className="text-[9px] text-slate-400 mt-2 font-mono flex items-center justify-center gap-1">
                  <span>تم الإنشاء آلياً عبر</span>
                  <span className="font-bold text-slate-500 text-[10px]">رزنامة عائلتنا السعيدة 👪</span>
                </div>
              </div>

            </div>

          </div>

          {/* QUICK DOCUMENTATION HELP TEXT CARD */}
          <div className="bg-blue-50/40 border border-blue-200/50 rounded-2xl p-4.5 flex gap-3 text-xs text-blue-900 leading-relaxed">
            <Info className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold block mb-0.5">💡 إرشادات وملاحظات مفيدة:</span>
              <p className="mb-1 text-[11px]">يمكنك تعديل أي فعالية بمجرد تمرير الماوس فوقها في لوحة العرض والضغط على زر <strong className="text-amber-800">تعديل</strong>، وسيعاد تعبئتها بالنموذج لتتمكن من تحديثها كيفما تشاء.</p>
              <p className="text-[11px]">يتم حفظ بيانات الجدول وتسمية عائلتك محلياً بمتصفحك؛ لذلك بمجرد رجوعك لاحقاً، ستجد كافّة بياناتك مسجلة بكل حماية وأمان.</p>
            </div>
          </div>

        </section>

      </main>

      {/* FOOTER BAR */}
      <footer id="app-footer-bar" className="w-full bg-slate-900 py-6 px-4 text-center mt-12 border-t border-slate-800 text-slate-400 text-xs">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
          <p>رزنامة الترفيه العائلي © {new Date().getFullYear()} - وسيلتك الذكية للتخطيط والسعادة الأسرية.</p>
          <p className="flex items-center gap-1">
            <span>صُنع بحب ومودة للتقريب بين أفراد عائلتنا 🏠❤️</span>
          </p>
        </div>
      </footer>

    </div>
  );
}
