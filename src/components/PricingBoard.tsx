"use client";

import { useEffect, useState } from "react";

const services = ["Regular home cleaning", "Deep cleaning", "Office cleaning", "Move-in / move-out", "Carpet & upholstery", "Window cleaning"];
type Price = { id: string; provider_name: string; service: string; country: string; city_town: string; district_ward: string; currency: string; price: number; price_unit: string; notes: string };
const empty = { providerName: "", contact: "", service: services[0], country: "Uganda", cityTown: "", districtWard: "", currency: "UGX", price: "", priceUnit: "per visit", notes: "" };

export default function PricingBoard() {
  const [prices, setPrices] = useState<Price[]>([]);
  const [filters, setFilters] = useState({ country: "", city: "", service: "" });
  const [form, setForm] = useState(empty);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  async function loadPrices() {
    const params = new URLSearchParams();
    if (filters.country) params.set("country", filters.country);
    if (filters.city) params.set("city", filters.city);
    if (filters.service) params.set("service", filters.service);
    try {
      const response = await fetch("/api/prices?" + params.toString());
      const data = await response.json();
      if (response.ok) setPrices(data.prices || []);
    } catch { /* Price browsing is optional until the database is configured. */ }
  }
  useEffect(() => { loadPrices(); }, [filters.country, filters.city, filters.service]);

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setNotice(""); setError("");
    try {
      const response = await fetch("/api/prices", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not submit this price.");
      setNotice("Price submitted for review. It will appear publicly after approval.");
      setForm(empty);
    } catch (err) { setError(err instanceof Error ? err.message : "Something went wrong."); }
    finally { setBusy(false); }
  }

  return <div className="grid gap-8 lg:grid-cols-[1.05fr_.95fr]">
    <div className="rounded-3xl border border-[#e5e9e1] bg-white p-6 md:p-8">
      <h3 className="text-xl font-bold text-[#172a26]">Approved local prices</h3>
      <p className="mt-2 text-sm text-[#748078]">Filter by country, city or town, and service.</p>
      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        <input aria-label="Country filter" placeholder="Country" value={filters.country} onChange={e=>setFilters({...filters,country:e.target.value})} className="rounded-xl border border-[#e1e7df] bg-[#fbfcf9] px-3 py-3 text-sm"/>
        <input aria-label="City or town filter" placeholder="City / town" value={filters.city} onChange={e=>setFilters({...filters,city:e.target.value})} className="rounded-xl border border-[#e1e7df] bg-[#fbfcf9] px-3 py-3 text-sm"/>
        <select aria-label="Service filter" value={filters.service} onChange={e=>setFilters({...filters,service:e.target.value})} className="rounded-xl border border-[#e1e7df] bg-[#fbfcf9] px-3 py-3 text-sm"><option value="">All services</option>{services.map(s=><option key={s}>{s}</option>)}</select>
      </div>
      <div className="mt-5 grid gap-3">
        {prices.map(p=><article key={p.id} className="rounded-2xl bg-[#f5f7f2] p-4"><div className="flex flex-wrap items-start justify-between gap-2"><div><h4 className="font-bold text-[#23372e]">{p.service}</h4><p className="mt-1 text-xs text-[#68766f]">{p.provider_name} · {[p.city_town,p.district_ward,p.country].filter(Boolean).join(", ")}</p></div><strong className="text-lg text-[#176b55]">{p.currency} {Number(p.price).toLocaleString()}</strong></div><p className="mt-1 text-xs text-[#748078]">{p.price_unit}{p.notes ? " · "+p.notes : ""}</p></article>)}
        {prices.length===0 && <p className="rounded-2xl bg-[#f5f7f2] p-5 text-sm text-[#748078]">No approved prices match yet. Try another location or submit a price for review.</p>}
      </div>
    </div>
    <form onSubmit={submit} className="rounded-3xl bg-[#173b31] p-6 text-white md:p-8">
      <p className="text-xs font-bold uppercase tracking-[.16em] text-[#c5dfa9]">For cleaning providers</p>
      <h3 className="mt-3 text-2xl font-bold">Add your service prices</h3>
      <p className="mt-2 text-sm leading-6 text-[#c1d0c8]">Submit prices for your area anywhere in the world. Submissions are checked before appearing in the public price list.</p>
      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <input required maxLength={120} placeholder="Provider / business name" value={form.providerName} onChange={e=>setForm({...form,providerName:e.target.value})} className="rounded-xl border border-white/15 bg-white/10 px-4 py-3 text-sm text-white placeholder:text-white/60"/>
        <input maxLength={120} placeholder="Phone or email (optional)" value={form.contact} onChange={e=>setForm({...form,contact:e.target.value})} className="rounded-xl border border-white/15 bg-white/10 px-4 py-3 text-sm text-white placeholder:text-white/60"/>
        <select value={form.service} onChange={e=>setForm({...form,service:e.target.value})} className="rounded-xl border border-white/15 bg-[#244b40] px-4 py-3 text-sm text-white sm:col-span-2">{services.map(s=><option key={s}>{s}</option>)}</select>
        <input required maxLength={100} placeholder="Country" value={form.country} onChange={e=>setForm({...form,country:e.target.value})} className="rounded-xl border border-white/15 bg-white/10 px-4 py-3 text-sm text-white placeholder:text-white/60"/>
        <input maxLength={120} placeholder="City / town / municipality" value={form.cityTown} onChange={e=>setForm({...form,cityTown:e.target.value})} className="rounded-xl border border-white/15 bg-white/10 px-4 py-3 text-sm text-white placeholder:text-white/60"/>
        <input maxLength={120} placeholder="District / ward / village" value={form.districtWard} onChange={e=>setForm({...form,districtWard:e.target.value})} className="rounded-xl border border-white/15 bg-white/10 px-4 py-3 text-sm text-white placeholder:text-white/60 sm:col-span-2"/>
        <input required inputMode="decimal" type="number" min="0.01" step="0.01" placeholder="Price amount" value={form.price} onChange={e=>setForm({...form,price:e.target.value})} className="rounded-xl border border-white/15 bg-white/10 px-4 py-3 text-sm text-white placeholder:text-white/60"/>
        <input required minLength={3} maxLength={3} placeholder="Currency (e.g. UGX)" value={form.currency} onChange={e=>setForm({...form,currency:e.target.value.toUpperCase()})} className="rounded-xl border border-white/15 bg-white/10 px-4 py-3 text-sm uppercase text-white placeholder:text-white/60"/>
        <select value={form.priceUnit} onChange={e=>setForm({...form,priceUnit:e.target.value})} className="rounded-xl border border-white/15 bg-[#244b40] px-4 py-3 text-sm text-white sm:col-span-2">{["per hour","per visit","per room","per square metre","per square foot","per day","custom"].map(u=><option key={u}>{u}</option>)}</select>
        <textarea maxLength={1000} rows={3} placeholder="What's included? (optional)" value={form.notes} onChange={e=>setForm({...form,notes:e.target.value})} className="rounded-xl border border-white/15 bg-white/10 px-4 py-3 text-sm text-white placeholder:text-white/60 sm:col-span-2"/>
      </div>
      {notice && <p role="status" className="mt-4 text-sm text-[#d7edbd]">{notice}</p>}
      {error && <p role="alert" className="mt-4 text-sm text-red-200">{error}</p>}
      <button disabled={busy} className="mt-5 w-full rounded-full bg-[#d7edbd] px-6 py-4 text-sm font-bold text-[#173b31] disabled:opacity-60">{busy ? "Submitting…" : "Submit price for review"}</button>
    </form>
  </div>;
}
