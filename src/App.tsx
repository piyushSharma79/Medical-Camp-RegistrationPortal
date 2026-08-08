import { useEffect, useMemo, useState } from 'react';
import { Activity, CalendarDays, Clock, MapPin, Users, ShieldCheck, Stethoscope, HeartPulse, Search, ChevronRight, ListChecks, X, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import type { MedicalCamp, CampRegistration, RegistrationStatus } from '@/types';

const HERO_IMAGE = 'https://images.pexels.com/photos/6129444/pexels-photo-6129444.jpeg?auto=compress&cs=tinysrgb&h=650&w=940';

type View = 'home' | 'camps' | 'manage';

type Toast = { id: number; message: string; type: 'success' | 'error' };

function App() {
  const [view, setView] = useState<View>('home');
  const [camps, setCamps] = useState<MedicalCamp[]>([]);
  const [loadingCamps, setLoadingCamps] = useState(true);
  const [selectedCamp, setSelectedCamp] = useState<MedicalCamp | null>(null);
  const [toasts, setToasts] = useState<Toast[]>([]);

  const pushToast = (message: string, type: 'success' | 'error' = 'success') => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, message, type }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4000);
  };

  useEffect(() => {
    let active = true;
    (async () => {
      setLoadingCamps(true);
      const { data, error } = await supabase
        .from('medical_camps')
        .select('*')
        .order('created_at', { ascending: true });
      if (!active) return;
      if (error) {
        pushToast('Could not load camps. Please try again.', 'error');
      } else {
        setCamps(data ?? []);
      }
      setLoadingCamps(false);
    })();
    return () => {
      active = false;
    };
  }, []);

  const featuredCamp = useMemo(() => camps.find((c) => c.is_featured) ?? camps[0] ?? null, [camps]);

  const openRegistration = (camp: MedicalCamp) => {
    setSelectedCamp(camp);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      <Header view={view} setView={setView} />
      <main>
        {view === 'home' && (
          <Home
            featured={featuredCamp}
            camps={camps}
            loading={loadingCamps}
            onBrowse={() => setView('camps')}
            onRegister={openRegistration}
          />
        )}
        {view === 'camps' && (
          <Camps camps={camps} loading={loadingCamps} onRegister={openRegistration} />
        )}
        {view === 'manage' && <Manage />}
      </main>
      <Footer />

      {selectedCamp && (
        <RegistrationModal
          camp={selectedCamp}
          onClose={() => setSelectedCamp(null)}
          onSubmitted={() => {
            setSelectedCamp(null);
            pushToast('Registration submitted. See you at the camp!');
          }}
          onError={(msg) => pushToast(msg, 'error')}
        />
      )}

      <ToastStack toasts={toasts} />
    </div>
  );
}

function Header({ view, setView }: { view: View; setView: (v: View) => void }) {
  const navItem = (label: string, target: View) => (
    <button
      onClick={() => setView(target)}
      className={`text-sm font-medium transition-colors ${
        view === target ? 'text-teal-700' : 'text-slate-600 hover:text-teal-700'
      }`}
    >
      {label}
    </button>
  );

  return (
    <header className="sticky top-0 z-40 bg-white/90 backdrop-blur border-b border-slate-200">
      <div className="max-w-6xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between">
        <button onClick={() => setView('home')} className="flex items-center gap-2.5">
          <span className="flex items-center justify-center w-9 h-9 rounded-xl bg-teal-600 text-white shadow-sm">
            <HeartPulse size={20} />
          </span>
          <span className="text-lg font-semibold tracking-tight text-slate-900">MedCamp Portal</span>
        </button>
        <nav className="flex items-center gap-6">
          {navItem('Home', 'home')}
          {navItem('Camps', 'camps')}
          {navItem('Registrations', 'manage')}
        </nav>
      </div>
    </header>
  );
}

function Home({
  featured,
  camps,
  loading,
  onBrowse,
  onRegister,
}: {
  featured: MedicalCamp | null;
  camps: MedicalCamp[];
  loading: boolean;
  onBrowse: () => void;
  onRegister: (camp: MedicalCamp) => void;
}) {
  return (
    <>
      <section className="relative overflow-hidden">
        <div className="absolute inset-0">
          <img src={HERO_IMAGE} alt="Medical team consulting a patient" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-slate-900/90 via-slate-900/75 to-teal-900/55" />
        </div>
        <div className="relative max-w-6xl mx-auto px-5 sm:px-8 py-20 sm:py-28">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-500/20 text-teal-100 text-xs font-medium ring-1 ring-teal-300/30">
              <Activity size={14} /> Community health, made accessible
            </span>
            <h1 className="mt-5 text-4xl sm:text-5xl font-semibold text-white leading-tight tracking-tight">
              Free medical camps, closer to you.
            </h1>
            <p className="mt-4 text-base sm:text-lg text-slate-200 leading-relaxed">
              Browse upcoming community health camps, reserve your spot in minutes, and manage your
              registrations — all in one place.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <button
                onClick={onBrowse}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-teal-500 text-white font-medium shadow-lg shadow-teal-900/30 hover:bg-teal-400 transition-colors"
              >
                Browse camps <ChevronRight size={18} />
              </button>
              {featured && (
                <button
                  onClick={() => onRegister(featured)}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white/10 text-white font-medium ring-1 ring-white/25 hover:bg-white/20 transition-colors"
                >
                  Register for featured camp
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-5 sm:px-8 py-16">
        <div className="grid sm:grid-cols-3 gap-5">
          <StatCard icon={<Stethoscope size={22} />} label="Specialties covered" value="12+" />
          <StatCard icon={<Users size={22} />} label="Spots reserved" value="1,400+" />
          <StatCard icon={<ShieldCheck size={22} />} label="Partner clinics" value="30+" />
        </div>

        <div className="mt-14">
          <div className="flex items-end justify-between flex-wrap gap-3">
            <div>
              <h2 className="text-2xl font-semibold text-slate-900">Featured camp</h2>
              <p className="text-slate-500 mt-1">Our next highlighted community event.</p>
            </div>
            <button onClick={onBrowse} className="text-sm font-medium text-teal-700 hover:text-teal-600">
              View all camps →
            </button>
          </div>
          <div className="mt-6">
            {loading ? (
              <CardSkeleton />
            ) : featured ? (
              <FeaturedCard camp={featured} onRegister={() => onRegister(featured)} />
            ) : (
              <p className="text-slate-500">No camps are scheduled right now. Please check back soon.</p>
            )}
          </div>
        </div>

        <div className="mt-14">
          <h2 className="text-2xl font-semibold text-slate-900">How it works</h2>
          <div className="mt-6 grid md:grid-cols-3 gap-5">
            <StepCard step="01" title="Find a camp" desc="Filter by specialty, date, or location to find care that fits your schedule." />
            <StepCard step="02" title="Register online" desc="Fill a short form with your details. You’ll get an instant confirmation." />
            <StepCard step="03" title="Attend & get care" desc="Show up on the day with your confirmation and receive free check-ups." />
          </div>
        </div>

        {camps.length > 0 && (
          <div className="mt-14">
            <h2 className="text-2xl font-semibold text-slate-900">Upcoming camps</h2>
            <div className="mt-6 grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {camps.slice(0, 3).map((c) => (
                <CampCard key={c.id} camp={c} onRegister={() => onRegister(c)} compact />
              ))}
            </div>
          </div>
        )}
      </section>
    </>
  );
}

function StatCard({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-white border border-slate-200 p-5 flex items-center gap-4 shadow-sm">
      <span className="flex items-center justify-center w-12 h-12 rounded-xl bg-teal-50 text-teal-600">{icon}</span>
      <div>
        <div className="text-2xl font-semibold text-slate-900">{value}</div>
        <div className="text-sm text-slate-500">{label}</div>
      </div>
    </div>
  );
}

function StepCard({ step, title, desc }: { step: string; title: string; desc: string }) {
  return (
    <div className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm">
      <div className="text-teal-600 font-semibold text-sm tracking-widest">{step}</div>
      <h3 className="mt-2 text-lg font-semibold text-slate-900">{title}</h3>
      <p className="mt-2 text-sm text-slate-500 leading-relaxed">{desc}</p>
    </div>
  );
}

function FeaturedCard({ camp, onRegister }: { camp: MedicalCamp; onRegister: () => void }) {
  return (
    <div className="rounded-2xl bg-gradient-to-br from-teal-600 to-teal-700 text-white p-6 sm:p-8 shadow-lg shadow-teal-900/20">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 text-teal-50 text-xs font-medium">
            <Stethoscope size={14} /> {camp.specialty}
          </span>
          <h3 className="mt-4 text-2xl sm:text-3xl font-semibold">{camp.name}</h3>
          <p className="mt-2 text-teal-50/90 max-w-xl">{camp.description}</p>
        </div>
        <button
          onClick={onRegister}
          className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white text-teal-700 font-medium hover:bg-teal-50 transition-colors"
        >
          Register now <ChevronRight size={18} />
        </button>
      </div>
      <div className="mt-6 grid sm:grid-cols-3 gap-4 text-sm">
        <InfoLine icon={<CalendarDays size={16} />} text={camp.date_label} />
        <InfoLine icon={<Clock size={16} />} text={camp.time_label} />
        <InfoLine icon={<MapPin size={16} />} text={camp.location} />
      </div>
    </div>
  );
}

function InfoLine({ icon, text }: { icon: React.ReactNode; text: string }) {
  return (
    <div className="flex items-center gap-2 text-teal-50/95">
      <span className="text-teal-100">{icon}</span>
      <span>{text}</span>
    </div>
  );
}

function Camps({
  camps,
  loading,
  onRegister,
}: {
  camps: MedicalCamp[];
  loading: boolean;
  onRegister: (camp: MedicalCamp) => void;
}) {
  const [query, setQuery] = useState('');
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return camps;
    return camps.filter((c) =>
      [c.name, c.specialty, c.location, c.description].join(' ').toLowerCase().includes(q),
    );
  }, [query, camps]);

  return (
    <section className="max-w-6xl mx-auto px-5 sm:px-8 py-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold text-slate-900">All camps</h1>
          <p className="text-slate-500 mt-1">Find a community health event and reserve your spot.</p>
        </div>
        <div className="relative w-full sm:w-72">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name, specialty, or area"
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/40 focus:border-teal-400"
          />
        </div>
      </div>

      <div className="mt-8 grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {loading
          ? Array.from({ length: 3 }).map((_, i) => <CardSkeleton key={i} />)
          : filtered.map((c) => <CampCard key={c.id} camp={c} onRegister={() => onRegister(c)} />)}
      </div>

      {!loading && filtered.length === 0 && (
        <div className="mt-10 text-center text-slate-500">
          No camps match “{query}”. Try a different search.
        </div>
      )}
    </section>
  );
}

function CampCard({
  camp,
  onRegister,
  compact = false,
}: {
  camp: MedicalCamp;
  onRegister: () => void;
  compact?: boolean;
}) {
  return (
    <div className="group rounded-2xl bg-white border border-slate-200 p-6 shadow-sm hover:shadow-md hover:border-teal-200 transition-all flex flex-col">
      <div className="flex items-center justify-between">
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-teal-50 text-teal-700 text-xs font-medium">
          <Stethoscope size={13} /> {camp.specialty}
        </span>
        {camp.is_featured && (
          <span className="text-xs font-medium text-amber-600 flex items-center gap-1">
            <Activity size={13} /> Featured
          </span>
        )}
      </div>
      <h3 className="mt-4 text-lg font-semibold text-slate-900">{camp.name}</h3>
      {!compact && <p className="mt-2 text-sm text-slate-500 leading-relaxed">{camp.description}</p>}
      <div className="mt-4 space-y-2 text-sm text-slate-600">
        <div className="flex items-center gap-2"><CalendarDays size={15} className="text-slate-400" /> {camp.date_label}</div>
        <div className="flex items-center gap-2"><Clock size={15} className="text-slate-400" /> {camp.time_label}</div>
        <div className="flex items-center gap-2"><MapPin size={15} className="text-slate-400" /> {camp.location}</div>
      </div>
      <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between">
        <span className="text-xs text-slate-500 flex items-center gap-1.5">
          <Users size={14} /> {camp.capacity} spots
        </span>
        <button
          onClick={onRegister}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-teal-600 text-white text-sm font-medium hover:bg-teal-500 transition-colors"
        >
          Register <ChevronRight size={16} />
        </button>
      </div>
    </div>
  );
}

function CardSkeleton() {
  return (
    <div className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm animate-pulse">
      <div className="h-6 w-24 bg-slate-200 rounded-full" />
      <div className="mt-4 h-5 w-3/4 bg-slate-200 rounded" />
      <div className="mt-3 h-3 w-full bg-slate-100 rounded" />
      <div className="mt-2 h-3 w-2/3 bg-slate-100 rounded" />
      <div className="mt-5 h-10 w-full bg-slate-100 rounded-lg" />
    </div>
  );
}

const EMPTY_FORM = { full_name: '', age: '', phone: '', email: '', notes: '' };

function RegistrationModal({
  camp,
  onClose,
  onSubmitted,
  onError,
}: {
  camp: MedicalCamp;
  onClose: () => void;
  onSubmitted: () => void;
  onError: (msg: string) => void;
}) {
  const [form, setForm] = useState({ ...EMPTY_FORM });
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const next: Record<string, string> = {};
    if (!form.full_name.trim()) next.full_name = 'Full name is required';
    if (!form.age) next.age = 'Age is required';
    else if (Number(form.age) <= 0 || Number(form.age) > 120) next.age = 'Enter a valid age';
    if (!form.phone.trim()) next.phone = 'Phone number is required';
    else if (!/^[0-9+\-\s()]{7,}$/.test(form.phone.trim())) next.phone = 'Enter a valid phone number';
    if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) next.email = 'Enter a valid email';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const submit = async () => {
    if (!validate()) return;
    setSubmitting(true);
    const { error } = await supabase.from('camp_registrations').insert({
      camp_id: camp.id,
      full_name: form.full_name.trim(),
      age: Number(form.age),
      phone: form.phone.trim(),
      email: form.email.trim() || null,
      notes: form.notes.trim() || null,
      status: 'confirmed' as RegistrationStatus,
    });
    setSubmitting(false);
    if (error) {
      onError('Could not submit registration. Please try again.');
    } else {
      setForm({ ...EMPTY_FORM });
      onSubmitted();
    }
  };

  const field = (
    label: string,
    key: keyof typeof EMPTY_FORM,
    opts: { type?: string; placeholder?: string; required?: boolean; textarea?: boolean } = {},
  ) => (
    <div>
      <label className="block text-sm font-medium text-slate-700 mb-1.5">
        {label} {opts.required && <span className="text-rose-500">*</span>}
      </label>
      {opts.textarea ? (
        <textarea
          value={form[key]}
          onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
          placeholder={opts.placeholder}
          rows={3}
          className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/40 focus:border-teal-400"
        />
      ) : (
        <input
          type={opts.type ?? 'text'}
          value={form[key]}
          onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
          placeholder={opts.placeholder}
          className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/40 focus:border-teal-400"
        />
      )}
      {errors[key] && <p className="mt-1 text-xs text-rose-500">{errors[key]}</p>}
    </div>
  );

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full sm:max-w-lg bg-white rounded-t-2xl sm:rounded-2xl shadow-xl max-h-[92vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-slate-100 px-6 py-4 flex items-center justify-between">
          <div>
            <div className="text-xs font-medium text-teal-600">{camp.specialty}</div>
            <h3 className="text-lg font-semibold text-slate-900">Register for {camp.name}</h3>
          </div>
          <button onClick={onClose} className="p-2 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600">
            <X size={20} />
          </button>
        </div>
        <div className="px-6 py-5 space-y-4">
          <div className="rounded-lg bg-teal-50 border border-teal-100 px-4 py-3 text-sm text-teal-800 flex items-start gap-2">
            <CalendarDays size={16} className="mt-0.5 shrink-0" />
            <span>{camp.date_label} · {camp.time_label} · {camp.location}</span>
          </div>
          {field('Full name', 'full_name', { placeholder: 'e.g. Priya Sharma', required: true })}
          <div className="grid sm:grid-cols-2 gap-4">
            {field('Age', 'age', { type: 'number', placeholder: 'e.g. 34', required: true })}
            {field('Phone number', 'phone', { placeholder: 'e.g. +91 98765 43210', required: true })}
          </div>
          {field('Email (optional)', 'email', { type: 'email', placeholder: 'you@example.com' })}
          {field('Health notes (optional)', 'notes', { textarea: true, placeholder: 'Any conditions, allergies, or accessibility needs we should know about' })}
        </div>
        <div className="sticky bottom-0 bg-white border-t border-slate-100 px-6 py-4 flex items-center justify-end gap-3">
          <button onClick={onClose} className="px-4 py-2.5 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-100">
            Cancel
          </button>
          <button
            onClick={submit}
            disabled={submitting}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-teal-600 text-white text-sm font-medium hover:bg-teal-500 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {submitting ? <Loader2 size={16} className="animate-spin" /> : <CheckCircle2 size={16} />}
            {submitting ? 'Submitting…' : 'Confirm registration'}
          </button>
        </div>
      </div>
    </div>
  );
}

function Manage() {
  const [rows, setRows] = useState<CampRegistration[]>([]);
  const [camps, setCamps] = useState<Record<string, MedicalCamp>>({});
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | RegistrationStatus>('all');

  const load = async () => {
    setLoading(true);
    const [regRes, campRes] = await Promise.all([
      supabase.from('camp_registrations').select('*').order('created_at', { ascending: false }),
      supabase.from('medical_camps').select('*'),
    ]);
    if (regRes.data) setRows(regRes.data as CampRegistration[]);
    if (campRes.data) {
      const map: Record<string, MedicalCamp> = {};
      (campRes.data as MedicalCamp[]).forEach((c) => (map[c.id] = c));
      setCamps(map);
    }
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const updateStatus = async (id: string, status: RegistrationStatus) => {
    setRows((r) => r.map((x) => (x.id === id ? { ...x, status } : x)));
    const { error } = await supabase.from('camp_registrations').update({ status }).eq('id', id);
    if (error) {
      load();
    }
  };

  const remove = async (id: string) => {
    setRows((r) => r.filter((x) => x.id !== id));
    const { error } = await supabase.from('camp_registrations').delete().eq('id', id);
    if (error) load();
  };

  const filtered = filter === 'all' ? rows : rows.filter((r) => r.status === filter);

  const counts = useMemo(() => {
    return {
      all: rows.length,
      confirmed: rows.filter((r) => r.status === 'confirmed').length,
      waitlist: rows.filter((r) => r.status === 'waitlist').length,
      cancelled: rows.filter((r) => r.status === 'cancelled').length,
    };
  }, [rows]);

  return (
    <section className="max-w-6xl mx-auto px-5 sm:px-8 py-12">
      <div className="flex items-center gap-3">
        <span className="flex items-center justify-center w-10 h-10 rounded-xl bg-teal-50 text-teal-600">
          <ListChecks size={20} />
        </span>
        <div>
          <h1 className="text-3xl font-semibold text-slate-900">Registrations</h1>
          <p className="text-slate-500 mt-0.5">Review and manage everyone signed up for a camp.</p>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap gap-2">
        {(['all', 'confirmed', 'waitlist', 'cancelled'] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-3.5 py-1.5 rounded-full text-sm font-medium capitalize transition-colors ${
              filter === f
                ? 'bg-teal-600 text-white'
                : 'bg-white text-slate-600 border border-slate-200 hover:border-teal-300'
            }`}
          >
            {f} {counts[f]}
          </button>
        ))}
      </div>

      <div className="mt-6 rounded-2xl bg-white border border-slate-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-10 text-center text-slate-400">
            <Loader2 size={24} className="animate-spin mx-auto" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-10 text-center text-slate-500 flex flex-col items-center gap-2">
            <AlertCircle size={22} className="text-slate-300" />
            No registrations to show yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-slate-500 text-left">
                <tr>
                  <th className="px-5 py-3 font-medium">Participant</th>
                  <th className="px-5 py-3 font-medium">Camp</th>
                  <th className="px-5 py-3 font-medium">Contact</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                  <th className="px-5 py-3 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((r) => {
                  const camp = camps[r.camp_id];
                  return (
                    <tr key={r.id} className="hover:bg-slate-50/60">
                      <td className="px-5 py-3.5">
                        <div className="font-medium text-slate-900">{r.full_name}</div>
                        <div className="text-xs text-slate-500">Age {r.age}</div>
                      </td>
                      <td className="px-5 py-3.5 text-slate-600">{camp?.name ?? 'Unknown camp'}</td>
                      <td className="px-5 py-3.5 text-slate-600">
                        <div>{r.phone}</div>
                        {r.email && <div className="text-xs text-slate-400">{r.email}</div>}
                      </td>
                      <td className="px-5 py-3.5">
                        <StatusBadge status={r.status} />
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center justify-end gap-2">
                          <select
                            value={r.status}
                            onChange={(e) => updateStatus(r.id, e.target.value as RegistrationStatus)}
                            className="text-xs rounded-md border border-slate-200 px-2 py-1 bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/40"
                          >
                            <option value="confirmed">Confirmed</option>
                            <option value="waitlist">Waitlist</option>
                            <option value="cancelled">Cancelled</option>
                          </select>
                          <button
                            onClick={() => remove(r.id)}
                            className="text-xs text-rose-500 hover:text-rose-600 hover:bg-rose-50 px-2 py-1 rounded-md"
                          >
                            Remove
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}

function StatusBadge({ status }: { status: RegistrationStatus }) {
  const map: Record<RegistrationStatus, { label: string; cls: string }> = {
    confirmed: { label: 'Confirmed', cls: 'bg-emerald-50 text-emerald-700 ring-emerald-200' },
    waitlist: { label: 'Waitlist', cls: 'bg-amber-50 text-amber-700 ring-amber-200' },
    cancelled: { label: 'Cancelled', cls: 'bg-rose-50 text-rose-700 ring-rose-200' },
  };
  const s = map[status];
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ring-1 ring-inset ${s.cls}`}>
      {s.label}
    </span>
  );
}

function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="max-w-6xl mx-auto px-5 sm:px-8 py-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-sm text-slate-500">
        <div className="flex items-center gap-2">
          <span className="flex items-center justify-center w-7 h-7 rounded-lg bg-teal-600 text-white">
            <HeartPulse size={15} />
          </span>
          <span className="font-medium text-slate-700">MedCamp Portal</span>
        </div>
        <p>Bringing community healthcare closer to you. © {new Date().getFullYear()}</p>
      </div>
    </footer>
  );
}

function ToastStack({ toasts }: { toasts: Toast[] }) {
  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`flex items-center gap-2 px-4 py-3 rounded-xl shadow-lg text-sm font-medium text-white ${
            t.type === 'success' ? 'bg-teal-600' : 'bg-rose-600'
          }`}
        >
          {t.type === 'success' ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
          {t.message}
        </div>
      ))}
    </div>
  );
}

export default App;
