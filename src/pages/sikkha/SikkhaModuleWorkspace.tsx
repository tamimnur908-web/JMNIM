import React, { useState, useEffect } from 'react';
import { collection, getDocs, addDoc, updateDoc, deleteDoc, doc } from 'firebase/firestore';
import { db } from '../../config/firebase';
import { useLanguage } from '../../context/LanguageContext';
import {
  Building,
  Bus,
  Library,
  Baby,
  DoorOpen,
  Package,
  PartyPopper,
  CalendarOff,
  HelpCircle,
  MessageSquare,
  CheckSquare,
  StickyNote,
  Plus,
  Trash2,
  CheckCircle2,
  Circle,
  Search,
  Loader2
} from 'lucide-react';

export type SikkhaModuleKey =
  | 'hostel'
  | 'transport'
  | 'library'
  | 'daycare'
  | 'gatePass'
  | 'inventory'
  | 'events'
  | 'holidayCalendar'
  | 'questionBank'
  | 'smsCenter'
  | 'myTasks'
  | 'myNotes';

interface ModuleConfig {
  collection: string;
  titleBn: string;
  titleEn: string;
  descBn: string;
  field1Label: string;
  field2Label: string;
  field3Label: string;
  icon: React.ComponentType<{ className?: string }>;
  isTaskMode?: boolean;
}

const MODULE_CONFIGS: Record<SikkhaModuleKey, ModuleConfig> = {
  hostel: {
    collection: 'sikkha_hostel',
    titleBn: 'হোস্টেল (আবাসিক ব্যবস্থাপনা)',
    titleEn: 'Hostel Management',
    descBn: 'আবাসিক ছাত্র/ছাত্রীদের রুম, সিট ও তদারকি রেকর্ড',
    field1Label: 'শিক্ষার্থীর নাম / রুম নং',
    field2Label: 'ভবন / ফ্লোর / সিট',
    field3Label: 'মন্তব্য বা অভিভাবক ফোন',
    icon: Building,
  },
  transport: {
    collection: 'sikkha_transport',
    titleBn: 'পরিবহন ব্যবস্থাপনা',
    titleEn: 'Transport Management',
    descBn: 'গাড়ি, রুট, ড্রাইভার ও যাতায়াতকারী শিক্ষার্থী',
    field1Label: 'রুটের নাম / গাড়ি নং',
    field2Label: 'ড্রাইভারের নাম ও ফোন',
    field3Label: 'সময়সূচি / স্টপেজ',
    icon: Bus,
  },
  library: {
    collection: 'sikkha_library',
    titleBn: 'লাইব্রেরি (কিতাবখানা)',
    titleEn: 'Library Management',
    descBn: 'কিতাব ও বইয়ের তালিকা, ইস্যু ও ফেরতের হিসাব',
    field1Label: 'কিতাব / বইয়ের নাম',
    field2Label: 'লেখক / তাক নং / গ্রহীতা',
    field3Label: 'অবস্থা (সংগ্রহে / ইস্যুকৃত)',
    icon: Library,
  },
  daycare: {
    collection: 'sikkha_daycare',
    titleBn: 'ডে-কেয়ার ব্যবস্থাপনা',
    titleEn: 'Daycare Management',
    descBn: 'ডে-কেয়ার শিক্ষার্থীদের দৈনিক যত্ন, খাবার ও সময়সূচি',
    field1Label: 'শিক্ষার্থীর নাম',
    field2Label: 'অভিভাবকের ফোন / ব্যাচ',
    field3Label: 'বিশেষ নির্দেশনা',
    icon: Baby,
  },
  gatePass: {
    collection: 'sikkha_gate_pass',
    titleBn: 'গেট পাস ও দর্শনার্থী',
    titleEn: 'Gate Pass & Visitors',
    descBn: 'ক্যাম্পাসে আগত দর্শনার্থী ও ছুটির গেট পাসের লগ',
    field1Label: 'দর্শনার্থী / শিক্ষার্থীর নাম',
    field2Label: 'ফোন নম্বর / পরিচয়',
    field3Label: 'উদ্দেশ্য ও সময়',
    icon: DoorOpen,
  },
  inventory: {
    collection: 'sikkha_inventory',
    titleBn: 'মালামাল ও সম্পদ (Inventory)',
    titleEn: 'Assets & Inventory',
    descBn: 'মাদরাসার আসবাবপত্র, ইলেকট্রনিক্স ও স্টক হিসাব',
    field1Label: 'মালামালের নাম',
    field2Label: 'পরিমাণ ও মূল্য',
    field3Label: 'অবস্থান / অবস্থা',
    icon: Package,
  },
  events: {
    collection: 'sikkha_events',
    titleBn: 'অনুষ্ঠান ও মাহফিল',
    titleEn: 'Events & Programs',
    descBn: 'বার্ষিক মাহফিল, পুরস্কার বিতরণ ও সাংস্কৃতিক অনুষ্ঠান',
    field1Label: 'অনুষ্ঠানের নাম',
    field2Label: 'তারিখ ও সময়',
    field3Label: 'স্থান ও বিস্তারিত',
    icon: PartyPopper,
  },
  holidayCalendar: {
    collection: 'sikkha_holidays',
    titleBn: 'ছুটি ও একাডেমিক ক্যালেন্ডার',
    titleEn: 'Holidays & Calendar',
    descBn: 'সরকারি ও মাদরাসার নির্ধারিত ছুটির তালিকা',
    field1Label: 'ছুটির নাম',
    field2Label: 'তারিখ (হতে - পর্যন্ত)',
    field3Label: 'বিস্তারিত',
    icon: CalendarOff,
  },
  questionBank: {
    collection: 'sikkha_question_bank',
    titleBn: 'প্রশ্ন ব্যাংক ও অনলাইন MCQ',
    titleEn: 'Question Bank & MCQ',
    descBn: 'শ্রেণি ও বিষয়ভিত্তিক প্রশ্ন ও পরীক্ষা প্রস্তুতি',
    field1Label: 'প্রশ্ন / অধ্যায়ের শিরোনাম',
    field2Label: 'শ্রেণি ও বিষয়',
    field3Label: 'সঠিক উত্তর / অপশন',
    icon: HelpCircle,
  },
  smsCenter: {
    collection: 'sikkha_sms_logs',
    titleBn: 'SMS ও বার্তা কেন্দ্র',
    titleEn: 'SMS & Messaging',
    descBn: 'অভিভাবক ও শিক্ষকদের কাছে জরুরি বার্তা ও লগ সংরক্ষণ',
    field1Label: 'প্রাপক (যেমন: সকল অভিভাবক / ০১৭...)',
    field2Label: 'বার্তার ধরন (বেতন / হাজিরা / নোটিস)',
    field3Label: 'বার্তার মূল লেখা',
    icon: MessageSquare,
  },
  myTasks: {
    collection: 'sikkha_tasks',
    titleBn: 'আমার কাজ (To-Do)',
    titleEn: 'My Tasks',
    descBn: 'দৈনন্দিন কাজের তালিকা ও অগ্রগতি ট্র্যাকার',
    field1Label: 'কাজের শিরোনাম',
    field2Label: 'অগ্রাধিকার (জরুরি / সাধারণ)',
    field3Label: 'নোট',
    icon: CheckSquare,
    isTaskMode: true,
  },
  myNotes: {
    collection: 'sikkha_notes',
    titleBn: 'নোট ও ফাইল খাতা',
    titleEn: 'Notes & Files',
    descBn: 'ব্যক্তিগত ও দাপ্তরিক গুরুত্বপূর্ণ নোট সংরক্ষণ',
    field1Label: 'নোটের শিরোনাম',
    field2Label: 'ক্যাটাগরি',
    field3Label: 'বিস্তারিত লেখা',
    icon: StickyNote,
  },
};

export const SikkhaModuleWorkspace: React.FC<{ moduleKey: SikkhaModuleKey }> = ({ moduleKey }) => {
  const { language } = useLanguage();
  const isBn = language === 'bn';
  const cfg = MODULE_CONFIGS[moduleKey];
  const Icon = cfg.icon;

  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [f1, setF1] = useState('');
  const [f2, setF2] = useState('');
  const [f3, setF3] = useState('');

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setF1('');
      setF2('');
      setF3('');
      try {
        const snap = await getDocs(collection(db, cfg.collection));
        const list: any[] = [];
        snap.forEach((d) => list.push({ id: d.id, ...d.data() }));
        list.sort((a, b) => (b.createdAt > a.createdAt ? 1 : -1));
        setItems(list);
      } catch (err) {
        console.warn(`Could not load ${cfg.collection}:`, err);
        setItems([]);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [cfg.collection]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!f1.trim()) return;
    const payload = cfg.isTaskMode
      ? {
          title: f1.trim(),
          priority: f2.trim() || 'সাধারণ',
          note: f3.trim(),
          done: false,
          createdAt: new Date().toISOString(),
        }
      : {
          field1: f1.trim(),
          field2: f2.trim(),
          field3: f3.trim(),
          createdAt: new Date().toISOString(),
        };

    try {
      const ref = await addDoc(collection(db, cfg.collection), payload);
      setItems((prev) => [{ id: ref.id, ...payload }, ...prev]);
      setF1('');
      setF2('');
      setF3('');
    } catch (err) {
      console.error(err);
    }
  };

  const toggleTask = async (it: any) => {
    const next = !it.done;
    setItems((prev) => prev.map((x) => (x.id === it.id ? { ...x, done: next } : x)));
    try {
      await updateDoc(doc(db, cfg.collection, it.id), { done: next });
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id: string) => {
    setItems((prev) => prev.filter((x) => x.id !== id));
    try {
      await deleteDoc(doc(db, cfg.collection, id));
    } catch (err) {
      console.error(err);
    }
  };

  const filtered = items.filter((it) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    const text = `${it.title || ''} ${it.field1 || ''} ${it.field2 || ''} ${it.field3 || ''} ${it.note || ''}`.toLowerCase();
    return text.includes(q);
  });

  return (
    <div className="space-y-6 font-bengali">
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-[#6C3FF5]/10 text-[#6C3FF5] flex items-center justify-center shrink-0">
            <Icon className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-slate-900">{isBn ? cfg.titleBn : cfg.titleEn}</h1>
            <p className="text-xs text-slate-500">{cfg.descBn}</p>
          </div>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={isBn ? 'খুঁজুন...' : 'Search...'}
            className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-[#6C3FF5]"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <form onSubmit={handleAdd} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3 h-fit">
          <h3 className="text-sm font-bold text-slate-900">{isBn ? 'নতুন তথ্য যোগ করুন' : 'Add New'}</h3>
          <input
            type="text"
            value={f1}
            onChange={(e) => setF1(e.target.value)}
            required
            placeholder={cfg.field1Label}
            className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-[#6C3FF5]"
          />
          <input
            type="text"
            value={f2}
            onChange={(e) => setF2(e.target.value)}
            placeholder={cfg.field2Label}
            className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-[#6C3FF5]"
          />
          <textarea
            value={f3}
            onChange={(e) => setF3(e.target.value)}
            rows={3}
            placeholder={cfg.field3Label}
            className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-[#6C3FF5]"
          />
          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-[#6C3FF5] hover:bg-[#5B2EE0] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 shadow-sm transition"
          >
            <Plus className="w-4 h-4" />
            <span>{isBn ? 'সংরক্ষণ করুন' : 'Save Record'}</span>
          </button>
        </form>

        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900">
              {isBn ? `তালিকা (${filtered.length})` : `Records (${filtered.length})`}
            </h3>
          </div>

          {loading ? (
            <Loader2 className="w-6 h-6 animate-spin text-[#6C3FF5] mx-auto my-8" />
          ) : filtered.length === 0 ? (
            <div className="py-10 text-center text-xs text-slate-400">
              {isBn ? 'কোনো তথ্য পাওয়া যায়নি' : 'No records yet'}
            </div>
          ) : (
            <div className="space-y-2.5">
              {filtered.map((it) => (
                <div
                  key={it.id}
                  className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 flex items-start justify-between gap-3"
                >
                  <div className="flex items-start gap-2.5 min-w-0">
                    {cfg.isTaskMode && (
                      <button onClick={() => toggleTask(it)} className="mt-0.5 shrink-0">
                        {it.done ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        ) : (
                          <Circle className="w-4 h-4 text-slate-300" />
                        )}
                      </button>
                    )}
                    <div className="min-w-0">
                      <p className={`text-xs font-bold ${it.done ? 'line-through text-slate-400' : 'text-slate-900'}`}>
                        {it.title || it.field1}
                      </p>
                      {(it.priority || it.field2) && (
                        <p className="text-[11px] font-semibold text-[#6C3FF5] mt-0.5">
                          {it.priority || it.field2}
                        </p>
                      )}
                      {(it.note || it.field3) && (
                        <p className="text-xs text-slate-600 mt-1">{it.note || it.field3}</p>
                      )}
                    </div>
                  </div>
                  <button
                    onClick={() => handleDelete(it.id)}
                    className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
