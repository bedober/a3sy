"use client";

import { useCallback, useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { getSupabaseBrowserClient } from "@/lib/supabase-browser";
import { LogOut, RefreshCw, ShieldCheck } from "lucide-react";

type PriceSubmission = { id: string; provider_name: string; contact: string; service: string; country: string; city_town: string; district_ward: string; currency: string; price: number; price_unit: string; notes: string; status: "pending" | "approved" | "rejected"; created_at: string; };

type Booking = {
  id: string;
  name: string;
  email: string;
  phone: string;
  service: string;
  preferred_date: string | null;
  message: string;
  latitude: number | null;
  longitude: number | null;
  location_details: string;
  status: "new" | "contacted" | "quoted" | "booked" | "closed";
  frequency: "one_time" | "weekly" | "monthly" | "quarterly";
  created_at: string;
};

const statuses: Booking["status"][] = ["new", "contacted", "quoted", "booked", "closed"];

export default function AdminPage() {
  const supabase = getSupabaseBrowserClient();
  const [user, setUser] = useState<User | null>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [prices, setPrices] = useState<PriceSubmission[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [ready, setReady] = useState(false);

  const loadPrices = useCallback(async () => {
    if (!supabase) return;
    const { data, error } = await supabase.from("service_price_submissions").select("*").order("created_at", { ascending: false }).limit(200);
    if (error) setMessage("Could not load price submissions. Check your admin role and database policies.");
    else setPrices((data ?? []) as PriceSubmission[]);
  }, [supabase]);

  const loadBookings = useCallback(async () => {
    if (!supabase) return;
    setLoading(true);
    const { data, error } = await supabase.from("booking_requests").select("*").order("created_at", { ascending: false }).limit(200);
    if (error) setMessage("Could not load bookings. Check your admin role and database policies.");
    else setBookings((data ?? []) as Booking[]);
    setLoading(false);
  }, [supabase]);

  useEffect(() => {
    if (!supabase) { setReady(true); return; }
    let alive = true;
    supabase.auth.getUser().then(({ data }) => {
      if (alive) { setUser(data.user); setReady(true); }
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });
    return () => { alive = false; listener.subscription.unsubscribe(); };
  }, [supabase]);

  useEffect(() => {
    if (!supabase || user?.app_metadata?.role !== "admin") return;
    void loadBookings();
    void loadPrices();
    const channel = supabase.channel("admin-booking-live")
      .on("postgres_changes", { event: "*", schema: "public", table: "booking_requests" }, () => { void loadBookings(); })
      .on("postgres_changes", { event: "*", schema: "public", table: "service_price_submissions" }, () => { void loadPrices(); })
      .subscribe();
    return () => { void supabase.removeChannel(channel); };
  }, [supabase, user, loadBookings, loadPrices]);

  async function signIn(e: React.FormEvent) {
    e.preventDefault();
    if (!supabase) return;
    setMessage("");
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) setMessage("Sign-in failed. Check your credentials or ask the owner to grant admin access.");
    setPassword("");
  }

  async function signOut() {
    await supabase?.auth.signOut();
    setBookings([]);
  }

  async function updatePriceStatus(id: string, status: PriceSubmission["status"]) {
    if (!supabase) return;
    const { error } = await supabase.from("service_price_submissions").update({ status }).eq("id", id);
    if (error) setMessage("Price review update failed. Check your admin permission.");
    else setPrices(rows => rows.map(row => row.id === id ? { ...row, status } : row));
  }

  async function updateStatus(id: string, status: Booking["status"]) {
    if (!supabase) return;
    const { error } = await supabase.from("booking_requests").update({ status }).eq("id", id);
    if (error) setMessage("Status update failed. Your account may not have admin permission.");
    else setBookings(rows => rows.map(row => row.id === id ? { ...row, status } : row));
  }

  if (!ready) return <main className="min-h-screen bg-[#f7f8f2] p-8 text-[#173b31]">Loading secure admin access…</main>;

  return <main className="min-h-screen bg-[#f7f8f2] px-4 py-10 text-[#173b31]">
    <div className="mx-auto max-w-5xl">
      <a href="/" className="text-sm font-bold text-[#176b55]">← BrightNest website</a>
      <div className="mt-6 flex items-center gap-3"><span className="grid h-12 w-12 place-items-center rounded-2xl bg-[#176b55] text-white"><ShieldCheck/></span><div><h1 className="text-3xl font-bold tracking-tight">Booking admin</h1><p className="mt-1 text-sm text-[#68766f]">Private workspace · live booking updates</p></div></div>
      {!supabase ? <section className="mt-8 rounded-2xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-900">Admin access is not configured. Add the Supabase project URL and publishable/anon key to the Vercel environment.</section>
      : !user ? <form onSubmit={signIn} className="mt-8 max-w-md rounded-2xl border border-[#e5e9e1] bg-white p-7 shadow-sm"><h2 className="text-xl font-bold">Administrator sign in</h2><label className="mt-5 block text-xs font-bold">Email<input required type="email" autoComplete="username" value={email} onChange={e=>setEmail(e.target.value)} className="mt-2 w-full rounded-xl border border-[#dfe6dc] px-4 py-3 text-sm font-normal"/></label><label className="mt-4 block text-xs font-bold">Password<input required type="password" autoComplete="current-password" value={password} onChange={e=>setPassword(e.target.value)} className="mt-2 w-full rounded-xl border border-[#dfe6dc] px-4 py-3 text-sm font-normal"/></label>{message && <p role="alert" className="mt-4 text-sm text-red-600">{message}</p>}<button className="mt-6 w-full rounded-full bg-[#176b55] px-5 py-3 text-sm font-bold text-white">Sign in securely</button><p className="mt-4 text-xs leading-5 text-[#78847d]">Admin accounts are created by the site owner. Public registration is disabled.</p></form>
      : user.app_metadata?.role !== "admin" ? <section className="mt-8 rounded-2xl border border-red-200 bg-white p-6"><h2 className="text-lg font-bold">Access not authorised</h2><p className="mt-2 text-sm text-[#68766f]">This account is signed in but does not have the administrator role.</p><button onClick={signOut} className="mt-5 rounded-full bg-[#173b31] px-5 py-3 text-sm font-bold text-white">Sign out</button></section>
      : <><div className="mt-8 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#e5e9e1] bg-white p-4"><div><p className="text-sm font-bold">Signed in as {user.email}</p><p className="mt-1 text-xs text-[#78847d]">Only administrator accounts can read or update bookings.</p></div><div className="flex gap-2"><button onClick={()=>void loadBookings()} className="inline-flex items-center gap-2 rounded-full border border-[#dfe6dc] px-4 py-2 text-xs font-bold"><RefreshCw size={14}/> Refresh</button><button onClick={signOut} className="inline-flex items-center gap-2 rounded-full bg-[#173b31] px-4 py-2 text-xs font-bold text-white"><LogOut size={14}/> Sign out</button></div></div>
      {message && <p role="alert" className="mt-4 text-sm text-red-600">{message}</p>}
      <div className="mt-6 flex items-center justify-between"><h2 className="text-xl font-bold">Bookings <span className="text-sm font-medium text-[#78847d]">({bookings.length})</span></h2><span className="text-xs text-[#78847d]">{loading ? "Updating…" : "Live updates enabled"}</span></div>
      <div className="mt-4 grid gap-4">{bookings.length === 0 && !loading ? <div className="rounded-2xl border border-dashed border-[#cbd8ca] bg-white p-10 text-center text-sm text-[#78847d]">No bookings yet.</div> : bookings.map(booking => <article key={booking.id} className="rounded-2xl border border-[#e5e9e1] bg-white p-5 shadow-sm"><div className="flex flex-wrap items-start justify-between gap-3"><div><h3 className="font-bold">{booking.name}</h3><p className="mt-1 text-xs text-[#68766f]">{booking.email}{booking.phone ? " · " + booking.phone : ""}</p><p className="mt-3 text-sm font-semibold text-[#176b55]">{booking.service}</p></div><select aria-label={"Booking status for " + booking.name} value={booking.status} onChange={e=>void updateStatus(booking.id,e.target.value as Booking["status"])} className="rounded-full border border-[#dfe6dc] bg-[#f7f8f2] px-3 py-2 text-xs font-bold">{statuses.map(status=><option key={status} value={status}>{status}</option>)}</select></div><p className="mt-3 text-xs text-[#68766f]">Schedule: {booking.frequency === "one_time" ? "One-time" : booking.frequency} · Preferred date: {booking.preferred_date || "Not specified"} · Received: {new Date(booking.created_at).toLocaleString()}</p>{booking.location_details && <p className="mt-2 text-sm">Location: {booking.location_details}</p>}{booking.latitude !== null && booking.longitude !== null && <a className="mt-2 inline-block text-xs font-bold text-[#176b55] underline" target="_blank" rel="noreferrer" href={"https://www.google.com/maps?q=" + booking.latitude + "," + booking.longitude}>Open location in Google Maps</a>}{booking.message && <p className="mt-3 whitespace-pre-wrap rounded-xl bg-[#f7f8f2] p-3 text-sm text-[#52635a]">{booking.message}</p>}</article>)}</div><div className="mt-10 flex items-center justify-between"><h2 className="text-xl font-bold">Service price submissions <span className="text-sm font-medium text-[#78847d]">({prices.length})</span></h2><button onClick={()=>void loadPrices()} className="text-xs font-bold text-[#176b55] underline">Refresh prices</button></div><div className="mt-4 grid gap-4">{prices.length === 0 ? <div className="rounded-2xl border border-dashed border-[#cbd8ca] bg-white p-8 text-center text-sm text-[#78847d]">No price submissions yet.</div> : prices.map(price => <article key={price.id} className="rounded-2xl border border-[#e5e9e1] bg-white p-5 shadow-sm"><div className="flex flex-wrap items-start justify-between gap-3"><div><h3 className="font-bold">{price.provider_name}</h3><p className="mt-1 text-xs text-[#68766f]">{price.contact || "No contact supplied"} · {price.country}{price.city_town ? ", " + price.city_town : ""}{price.district_ward ? ", " + price.district_ward : ""}</p><p className="mt-3 text-sm font-semibold text-[#176b55]">{price.service}</p><p className="mt-1 text-lg font-bold">{price.currency} {Number(price.price).toLocaleString()} <span className="text-xs font-medium text-[#68766f]">{price.price_unit}</span></p></div><select aria-label={"Review status for " + price.provider_name} value={price.status} onChange={e=>void updatePriceStatus(price.id,e.target.value as PriceSubmission["status"])} className="rounded-full border border-[#dfe6dc] bg-[#f7f8f2] px-3 py-2 text-xs font-bold"><option value="pending">pending</option><option value="approved">approved</option><option value="rejected">rejected</option></select></div>{price.notes && <p className="mt-3 whitespace-pre-wrap rounded-xl bg-[#f7f8f2] p-3 text-sm text-[#52635a]">{price.notes}</p>}</article>)}</div></>}
    </div>
  </main>;
}
