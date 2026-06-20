export interface FamilyActivity {
  id: string;
  title: string;
  date: string;
  time: string;
  location: string;
  category: 'outdoor' | 'games' | 'food' | 'culture' | 'sports' | 'movie' | 'other';
  notes?: string;
  familyMembers?: string; // e.g. "جميع العائلة", "الأطفال فقط"
  emoji?: string; // Selected cute sticker emoji
  isCompleted?: boolean; // Done checklist item
}

export interface CalendarTheme {
  id: string;
  name: string;
  icon: string;
  bgColor: string; // wrapper background gradient/color
  headerBg: string; // header styled background card
  headerText: string;
  cardBg: string; // list item cards
  cardBorder: string;
  cardAccent: string;
  textColor: string;
  subtitleColor: string;
  badgeStyle: {
    outdoor: string;
    games: string;
    food: string;
    culture: string;
    sports: string;
    movie: string;
    other: string;
  };
  footerBg: string;
  quoteColor: string;
}

export const CATEGORIES = [
  { id: 'outdoor', name: 'رحلات ونزهات خارجية', icon: 'Trees' },
  { id: 'games', name: 'ألعاب ومرح جماعي', icon: 'Gamepad2' },
  { id: 'food', name: 'وجبات وطعام عائلي', icon: 'Utensils' },
  { id: 'culture', name: 'ثقافة وتعلم وثقافة وفنون', icon: 'BookOpen' },
  { id: 'sports', name: 'رياضة وحركة ومغامرة', icon: 'Bike' },
  { id: 'movie', name: 'سينما وسهرة منزلية', icon: 'Film' },
  { id: 'other', name: 'فعاليات أخرى متنوعة', icon: 'Sparkles' },
] as const;

export const THEMES: CalendarTheme[] = [
  {
    id: 'sunset',
    name: 'الغروب الدافئ (Sunset Cozy)',
    icon: '🌅',
    bgColor: 'bg-gradient-to-br from-amber-50 via-rose-50 to-purple-50',
    headerBg: 'bg-gradient-to-r from-amber-500 via-rose-500 to-purple-600',
    headerText: 'text-white',
    cardBg: 'bg-white/80 backdrop-blur-md shadow-sm hover:shadow-md transition-shadow',
    cardBorder: 'border border-rose-100/60',
    cardAccent: 'bg-rose-500',
    textColor: 'text-slate-800',
    subtitleColor: 'text-pink-600/90',
    badgeStyle: {
      outdoor: 'bg-emerald-50 text-emerald-700 border border-emerald-100',
      games: 'bg-indigo-50 text-indigo-700 border border-indigo-100',
      food: 'bg-amber-50 text-amber-700 border border-amber-100',
      culture: 'bg-teal-50 text-teal-700 border border-teal-100',
      sports: 'bg-cyan-50 text-cyan-700 border border-cyan-100',
      movie: 'bg-purple-50 text-purple-700 border border-purple-100',
      other: 'bg-slate-50 text-slate-700 border border-slate-100',
    },
    footerBg: 'bg-gradient-to-r from-amber-100/50 via-rose-100/50 to-purple-100/50 border-t border-rose-100',
    quoteColor: 'text-rose-700/80',
  },
  {
    id: 'forest',
    name: 'الغابة الهادئة (Serene Sage)',
    icon: '🌲',
    bgColor: 'bg-gradient-to-br from-emerald-50/70 via-stone-50 to-emerald-100/40',
    headerBg: 'bg-gradient-to-r from-emerald-600 to-teal-700',
    headerText: 'text-white',
    cardBg: 'bg-white/90 backdrop-blur-md shadow-sm border border-emerald-100/50',
    cardBorder: 'border border-emerald-100/40',
    cardAccent: 'bg-emerald-600',
    textColor: 'text-stone-800',
    subtitleColor: 'text-emerald-700/95',
    badgeStyle: {
      outdoor: 'bg-emerald-100 text-emerald-800',
      games: 'bg-amber-100 text-amber-800',
      food: 'bg-orange-100 text-orange-800',
      culture: 'bg-stone-100 text-stone-800',
      sports: 'bg-teal-100 text-teal-800',
      movie: 'bg-purple-100 text-purple-800',
      other: 'bg-slate-100 text-slate-800',
    },
    footerBg: 'bg-emerald-50/60 border-t border-emerald-100',
    quoteColor: 'text-emerald-800/80',
  },
  {
    id: 'starry',
    name: 'سينما ونجوم (Starry Cinema)',
    icon: '✨',
    bgColor: 'bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900',
    headerBg: 'bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-700 border-b border-indigo-500/30',
    headerText: 'text-white',
    cardBg: 'bg-slate-800/80 backdrop-blur-md border border-indigo-900/40 hover:border-indigo-500/40 transition-colors shadow-lg shadow-indigo-950/20',
    cardBorder: 'border border-indigo-900/30',
    cardAccent: 'bg-indigo-400',
    textColor: 'text-slate-100',
    subtitleColor: 'text-indigo-400',
    badgeStyle: {
      outdoor: 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30',
      games: 'bg-amber-500/20 text-amber-300 border border-amber-500/30',
      food: 'bg-pink-500/20 text-pink-300 border border-pink-500/30',
      culture: 'bg-blue-500/20 text-blue-300 border border-blue-500/30',
      sports: 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30',
      movie: 'bg-purple-500/20 text-purple-300 border border-purple-500/30',
      other: 'bg-slate-500/20 text-slate-300 border border-slate-500/30',
    },
    footerBg: 'bg-slate-950/40 border-t border-indigo-950',
    quoteColor: 'text-indigo-300/80',
  },
  {
    id: 'pastel',
    name: 'الباستيل المبهج (Cheerful Candy)',
    icon: '🎈',
    bgColor: 'bg-gradient-to-br from-sky-50 via-pink-50 to-yellow-50',
    headerBg: 'bg-gradient-to-r from-sky-400 via-pink-400 to-yellow-400',
    headerText: 'text-slate-800 font-bold',
    cardBg: 'bg-white shadow-sm border border-pink-100 hover:scale-[1.01] transition-transform',
    cardBorder: 'border border-pink-100',
    cardAccent: 'bg-pink-400',
    textColor: 'text-slate-700',
    subtitleColor: 'text-sky-600',
    badgeStyle: {
      outdoor: 'bg-emerald-100 text-emerald-800',
      games: 'bg-sky-100 text-sky-800',
      food: 'bg-pink-100 text-pink-800',
      culture: 'bg-yellow-100 text-yellow-800',
      sports: 'bg-teal-100 text-teal-800',
      movie: 'bg-indigo-100 text-indigo-800',
      other: 'bg-purple-100 text-purple-800',
    },
    footerBg: 'bg-sky-50/50 border-t border-sky-100',
    quoteColor: 'text-pink-600/80',
  },
  {
    id: 'minimal',
    name: 'الحديث الأنيق (Minimalist Luxury)',
    icon: '🖤',
    bgColor: 'bg-zinc-50',
    headerBg: 'bg-zinc-900 border-b border-zinc-800',
    headerText: 'text-white font-light',
    cardBg: 'bg-white border border-zinc-200 hover:border-zinc-900 transition-colors shadow-xs',
    cardBorder: 'border border-zinc-150',
    cardAccent: 'bg-zinc-900',
    textColor: 'text-zinc-800',
    subtitleColor: 'text-zinc-500',
    badgeStyle: {
      outdoor: 'bg-zinc-100 text-zinc-800 border border-zinc-200',
      games: 'bg-zinc-100 text-zinc-800 border border-zinc-200',
      food: 'bg-zinc-100 text-zinc-800 border border-zinc-200',
      culture: 'bg-zinc-100 text-zinc-800 border border-zinc-200',
      sports: 'bg-zinc-100 text-zinc-800 border border-zinc-200',
      movie: 'bg-zinc-100 text-zinc-800 border border-zinc-200',
      other: 'bg-zinc-100 text-zinc-800 border border-zinc-200',
    },
    footerBg: 'bg-zinc-100 border-t border-zinc-200',
    quoteColor: 'text-zinc-600',
  },
];
