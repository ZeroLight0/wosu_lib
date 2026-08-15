import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../api/client";
import type { PublicStats } from "../api/types";
import {
  ArrowRightIcon,
  BarChartIcon,
  BookIcon,
  BookmarkIcon,
  ChatIcon,
  ClockIcon,
  GlobeIcon,
  GraduationCapIcon,
  PlayIcon,
  QrIcon,
  SearchIcon,
  ShieldIcon,
  StarIcon,
  UsersIcon,
  WifiIcon,
} from "../components/icons";

const SUGGESTED_SEARCHES = ["Introduction to Algorithms", "Gray's Anatomy", "Engineering Mathematics"];

const FEATURES = [
  {
    icon: QrIcon,
    tint: "bg-blue-100 text-blue-600 dark:bg-blue-950/50 dark:text-blue-400",
    title: "One-Click Borrow & Return",
    body: "Borrow an available copy in one click and see your due date immediately. Request a return online — staff confirm it at the desk.",
  },
  {
    icon: BarChartIcon,
    tint: "bg-purple-100 text-purple-600 dark:bg-purple-950/50 dark:text-purple-400",
    title: "Live Admin Reports",
    body: "Librarians get real-time overdue lists, most-borrowed rankings, and inventory counts by status and category.",
  },
  {
    icon: BookIcon,
    tint: "bg-teal-100 text-teal-600 dark:bg-teal-950/50 dark:text-teal-400",
    title: "Campus Book Store",
    body: "Browse titles to own, add them to your cart, and check out — a lightweight ordering flow for students who want their own copy.",
  },
  {
    icon: ShieldIcon,
    tint: "bg-emerald-100 text-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-400",
    title: "Automatic Fine Tracking",
    body: "Overdue fines are calculated automatically at ₦50/day. Librarians can adjust or waive a balance right from the loan record.",
  },
  {
    icon: ChatIcon,
    tint: "bg-amber-100 text-amber-600 dark:bg-amber-950/50 dark:text-amber-400",
    title: "Due Dates, Front and Center",
    body: "Every active loan shows its due date and running fine the moment it matters — no digging through paperwork to find out.",
  },
  {
    icon: WifiIcon,
    tint: "bg-pink-100 text-pink-600 dark:bg-pink-950/50 dark:text-pink-400",
    title: "Secure, Role-Based Access",
    body: "Every action is checked on the server, not just hidden in the UI: guests browse, members borrow, admins manage.",
  },
];

const STEPS = [
  { n: "01", title: "Create Your Account", body: "Sign up with your name, email, and a password — you're in within seconds." },
  { n: "02", title: "Search & Discover", body: "Filter the catalogue by title, author, or subject — no login required to browse." },
  { n: "03", title: "Borrow Instantly", body: "Reserve an available copy and see your computed due date right away." },
  { n: "04", title: "Return & Repeat", body: "Request a return online; library staff confirm it and clear your slot." },
];

const TESTIMONIALS = [
  {
    initials: "CO",
    tint: "bg-indigo-600",
    quote:
      "Finding textbooks used to take forever. Now I search by title or topic and see exactly which shelf and copy is available before I even leave my room.",
    name: "Chioma Okafor",
    meta: "Computer Science, 400L",
  },
  {
    initials: "EN",
    tint: "bg-blue-600",
    quote:
      "Borrowing used to mean queuing with a paper card. Now I reserve online and just walk in to pick it up — it takes less than a minute.",
    name: "Emeka Nwosu",
    meta: "Engineering, 300L",
  },
  {
    initials: "AO",
    tint: "bg-cyan-600",
    quote:
      "I can check if a book's on the shelf from my hostel before walking over, and I even ordered my own copy from the store when it wasn't available.",
    name: "Adaeze Obiora",
    meta: "Medicine, 500L",
  },
];

function StatTile({ icon: Icon, tint, value, label }: { icon: typeof BookIcon; tint: string; value: string; label: string }) {
  return (
    <div className="rounded-2xl border border-border bg-surface px-6 py-7 text-center">
      <span className={`mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-xl ${tint}`}>
        <Icon width={20} height={20} />
      </span>
      <p className="text-2xl font-extrabold text-ink">{value}</p>
      <p className="text-sm text-muted mt-0.5">{label}</p>
    </div>
  );
}

function SectionEyebrow({ children }: { children: ReactNode }) {
  return (
    <p className="mx-auto mb-4 inline-flex w-fit items-center gap-1.5 rounded-full border border-border bg-surface px-3.5 py-1.5 text-xs font-semibold text-primary">
      <span className="text-primary">⚡</span> {children}
    </p>
  );
}

export function HomePage() {
  const [query, setQuery] = useState("");
  const [stats, setStats] = useState<PublicStats | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    api.get<PublicStats>("/stats/public").then(setStats);
  }, []);

  useEffect(() => {
    if (window.location.hash) {
      document.querySelector(window.location.hash)?.scrollIntoView({ behavior: "smooth" });
    }
  }, []);

  function handleSearch(e: FormEvent) {
    e.preventDefault();
    navigate(`/catalogue${query ? `?q=${encodeURIComponent(query)}` : ""}`);
  }

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-50 via-violet-50 to-cyan-50 dark:from-indigo-950/40 dark:via-violet-950/25 dark:to-cyan-950/20" />
        <div className="absolute inset-0 bg-grid" />

        <div className="relative mx-auto max-w-3xl px-4 pt-20 pb-4 text-center">
          <p className="mx-auto mb-6 inline-flex items-center gap-2 rounded-full border border-border bg-surface px-4 py-1.5 text-xs font-medium text-ink">
            <span className="text-primary">⚡</span> Next-Generation University Library System
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
          </p>

          <h1 className="text-5xl sm:text-6xl font-extrabold tracking-tight leading-[1.05]">
            <span className="text-ink">The Future of</span>
            <br />
            <span className="text-gradient">University Libraries</span>
          </h1>

          <p className="text-muted mt-6 max-w-xl mx-auto leading-relaxed">
            RSU Smart Library brings borrowing, due dates, fines, and a campus book store together in one platform
            built for the modern student.
          </p>

          <form onSubmit={handleSearch} className="mt-8 flex items-center gap-2 rounded-full bg-surface shadow-lg shadow-indigo-900/5 p-1.5 pl-5">
            <SearchIcon className="w-4 h-4 text-muted shrink-0" width={18} height={18} />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search books, authors, departments, ISBN…"
              className="flex-1 bg-transparent text-sm text-ink placeholder:text-muted/70 focus:outline-none py-2"
            />
            <button
              type="submit"
              className="rounded-full bg-gradient-to-r from-primary to-accent px-5 py-2.5 text-sm font-semibold text-white hover:brightness-110 transition-all whitespace-nowrap"
            >
              Search
            </button>
          </form>

          <div className="mt-3 flex flex-wrap justify-center gap-x-4 gap-y-1 text-sm text-muted">
            {SUGGESTED_SEARCHES.map((s) => (
              <Link key={s} to={`/catalogue?q=${encodeURIComponent(s)}`} className="hover:text-primary transition-colors">
                {s}
              </Link>
            ))}
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/register"
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-primary to-accent px-6 py-3 text-sm font-semibold text-white shadow-sm shadow-primary/25 hover:brightness-110 transition-all"
            >
              <GraduationCapIcon width={18} height={18} /> Start as Student <ArrowRightIcon width={16} height={16} />
            </Link>
            <a
              href="#preview"
              className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-6 py-3 text-sm font-semibold text-ink hover:border-primary/40 transition-colors"
            >
              <PlayIcon width={16} height={16} /> View Demo
            </a>
          </div>
        </div>

        {/* Dashboard preview mockup — illustrative only */}
        <div id="preview" className="relative mx-auto max-w-4xl px-4 pt-14 pb-4">
          <div className="rounded-2xl border border-border bg-surface shadow-2xl shadow-indigo-900/10 overflow-hidden">
            <div className="flex items-center gap-2 border-b border-border px-4 py-3">
              <span className="h-2.5 w-2.5 rounded-full bg-red-400" />
              <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
              <span className="ml-3 rounded-full bg-surface-muted px-3 py-1 text-xs text-muted font-mono">
                library.rsu.edu.ng/dashboard
              </span>
            </div>
            <div className="p-5 sm:p-6">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
                <div className="rounded-xl border border-border p-3">
                  <p className="text-xs text-muted">Borrowed Books</p>
                  <p className="text-xl font-bold text-primary mt-1">3</p>
                  <p className="text-xs text-muted mt-0.5">+1 this week</p>
                </div>
                <div className="rounded-xl border border-border p-3">
                  <p className="text-xs text-muted">Due in 3 Days</p>
                  <p className="text-xl font-bold text-amber-500 mt-1">1</p>
                  <p className="text-xs text-muted mt-0.5">Action required</p>
                </div>
                <div className="rounded-xl border border-border p-3">
                  <p className="text-xs text-muted">Fine Balance</p>
                  <p className="text-xl font-bold text-emerald-500 mt-1">₦0</p>
                  <p className="text-xs text-muted mt-0.5">All clear</p>
                </div>
                <div className="rounded-xl border border-border p-3">
                  <p className="text-xs text-muted">Borrow Limit</p>
                  <p className="text-xl font-bold text-ink mt-1">3 / 3</p>
                  <p className="text-xs text-muted mt-0.5">Max active loans</p>
                </div>
              </div>

              <div className="grid sm:grid-cols-[1fr_1.4fr] gap-4">
                <div className="rounded-xl border border-border p-4">
                  <div className="flex items-center justify-between mb-3">
                    <p className="font-semibold text-ink text-sm">Notifications</p>
                    <span className="rounded-full bg-red-100 dark:bg-red-950/40 text-red-600 dark:text-red-400 text-xs px-2 py-0.5">2 new</span>
                  </div>
                  <div className="space-y-2 text-sm">
                    <p className="rounded-lg bg-surface-muted px-3 py-2 text-ink">📅 Engineering Mathematics due in 3 days</p>
                    <p className="rounded-lg bg-surface-muted px-3 py-2 text-ink">⚠️ Gray's Anatomy — return reminder</p>
                  </div>
                </div>
                <div className="rounded-xl border border-border p-4">
                  <div className="flex items-center justify-between mb-3">
                    <p className="font-semibold text-ink text-sm">Current Borrowings</p>
                    <span className="text-xs text-primary">See all →</span>
                  </div>
                  <div className="space-y-2.5 text-sm">
                    {[
                      { t: "Introduction to Algorithms", a: "Thomas H. Cormen", d: "5 days left", tone: "success" },
                      { t: "Engineering Mathematics", a: "K.A. Stroud", d: "3 days left", tone: "warning" },
                      { t: "Gray's Anatomy", a: "Henry Gray", d: "13d overdue", tone: "danger" },
                    ].map((row) => (
                      <div key={row.t} className="flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-ink font-medium truncate">{row.t}</p>
                          <p className="text-muted text-xs">{row.a}</p>
                        </div>
                        <span
                          className={`shrink-0 rounded-full px-2 py-0.5 text-xs ${
                            row.tone === "success"
                              ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400"
                              : row.tone === "warning"
                                ? "bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400"
                                : "bg-red-100 text-red-700 dark:bg-red-950/40 dark:text-red-400"
                          }`}
                        >
                          {row.d}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Stats strip — real counts */}
        <div className="relative mx-auto max-w-5xl px-4 pt-10 pb-20">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <StatTile icon={BookIcon} tint="bg-blue-100 text-blue-600 dark:bg-blue-950/50 dark:text-blue-400" value={stats ? stats.totalBooks.toLocaleString() : "—"} label="Titles in Catalogue" />
            <StatTile icon={UsersIcon} tint="bg-purple-100 text-purple-600 dark:bg-purple-950/50 dark:text-purple-400" value={stats ? stats.activeMembers.toLocaleString() : "—"} label="Active Students" />
            <StatTile icon={BookmarkIcon} tint="bg-teal-100 text-teal-600 dark:bg-teal-950/50 dark:text-teal-400" value={stats ? stats.booksBorrowed.toLocaleString() : "—"} label="Books Borrowed" />
            <StatTile icon={ClockIcon} tint="bg-orange-100 text-orange-600 dark:bg-orange-950/50 dark:text-orange-400" value={stats ? stats.overdueBooks.toLocaleString() : "—"} label="Overdue Books" />
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="mx-auto max-w-5xl px-4 py-20 text-center">
        <SectionEyebrow>Why Choose RSU Library System</SectionEyebrow>
        <h2 className="text-4xl font-extrabold tracking-tight">
          <span className="text-ink">Built for the</span> <span className="text-gradient">Modern Student</span>
        </h2>
        <p className="text-muted mt-4 max-w-lg mx-auto">
          A focused set of real, working tools — borrowing, fines, reports, and a book store — built to replace the
          paper ledger, not to overpromise.
        </p>

        <div className="mt-12 grid sm:grid-cols-2 lg:grid-cols-3 gap-5 text-left">
          {FEATURES.map((f) => (
            <div key={f.title} className="rounded-2xl border border-border bg-surface p-6">
              <span className={`flex h-11 w-11 items-center justify-center rounded-xl mb-4 ${f.tint}`}>
                <f.icon width={20} height={20} />
              </span>
              <h3 className="font-bold text-ink mb-1.5">{f.title}</h3>
              <p className="text-sm text-muted leading-relaxed">{f.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="bg-surface-muted/60 py-20">
        <div className="mx-auto max-w-4xl px-4 text-center">
          <h2 className="text-4xl font-extrabold tracking-tight text-ink">How It Works</h2>
          <p className="text-muted mt-3">From signup to borrowed book in under two minutes.</p>

          <div className="mt-14 grid sm:grid-cols-4 gap-8 relative">
            <div className="hidden sm:block absolute top-6 left-[12.5%] right-[12.5%] h-px bg-border" />
            {STEPS.map((step) => (
              <div key={step.n} className="relative">
                <span className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl border border-border bg-surface text-primary font-mono font-bold text-sm relative z-10">
                  {step.n}
                </span>
                <h3 className="font-bold text-ink mb-1.5">{step.title}</h3>
                <p className="text-sm text-muted leading-relaxed">{step.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 bg-gradient-to-b from-transparent to-indigo-50/60 dark:to-indigo-950/20">
        <div className="mx-auto max-w-5xl px-4 text-center">
          <h2 className="text-4xl font-extrabold tracking-tight text-ink">Loved by RSU Students</h2>
          <p className="text-muted mt-3">Join students already using the smarter way to borrow books.</p>

          <div className="mt-12 grid sm:grid-cols-3 gap-5 text-left">
            {TESTIMONIALS.map((t) => (
              <div key={t.name} className="rounded-2xl border border-border bg-surface p-6">
                <div className="flex gap-0.5 text-amber-400 mb-3">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <StarIcon key={i} width={14} height={14} />
                  ))}
                </div>
                <p className="text-sm text-ink leading-relaxed italic">"{t.quote}"</p>
                <div className="flex items-center gap-2.5 mt-4">
                  <span className={`flex h-8 w-8 items-center justify-center rounded-full text-white text-xs font-semibold ${t.tint}`}>
                    {t.initials}
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-ink">{t.name}</p>
                    <p className="text-xs text-muted">{t.meta}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="mx-auto max-w-5xl px-4 pb-20">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary via-violet-600 to-cyan-500 px-8 py-16 text-center">
          <div className="absolute inset-0 opacity-20 bg-grid" />
          <p className="relative mx-auto mb-5 inline-flex w-fit items-center gap-1.5 rounded-full bg-white/15 px-4 py-1.5 text-xs font-medium text-white">
            <GraduationCapIcon width={14} height={14} /> Rivers State University
          </p>
          <h2 className="relative text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            Ready to Transform Your Library Experience?
          </h2>
          <p className="relative text-white/80 mt-4 max-w-lg mx-auto">
            Join the students already using a faster way to borrow, track due dates, and clear fines.
          </p>
          <div className="relative mt-8 flex flex-wrap justify-center gap-3">
            <Link
              to="/register"
              className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-primary hover:bg-white/90 transition-colors"
            >
              Create Free Account <ArrowRightIcon width={16} height={16} />
            </Link>
            <Link
              to="/login"
              className="inline-flex items-center gap-2 rounded-full border border-white/40 px-6 py-3 text-sm font-semibold text-white hover:bg-white/10 transition-colors"
            >
              Sign In
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border bg-surface">
        <div className="mx-auto max-w-6xl px-4 py-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-primary to-accent text-white">
              <BookIcon width={16} height={16} />
            </span>
            <div>
              <p className="font-bold text-ink text-sm leading-tight">RSU Smart Library</p>
              <p className="text-xs text-muted leading-tight">Rivers State University © 2026</p>
            </div>
          </div>
          <div className="flex items-center gap-5 text-sm text-muted">
            <span>Privacy</span>
            <span>Terms</span>
            <span>Support</span>
          </div>
          <div className="flex items-center gap-1.5 text-sm text-muted">
            <GlobeIcon width={14} height={14} /> Port Harcourt, Rivers State
          </div>
        </div>
      </footer>
    </div>
  );
}
