"use client";

import { useState } from "react";
import PricingBoard from "@/components/PricingBoard";
import dynamic from "next/dynamic";
import { ArrowRight, Check, CheckCircle2, Clock3, Leaf, MapPin, Menu, ShieldCheck, Sparkles, Star, X } from "lucide-react";

const LocationPicker = dynamic(() => import("@/components/LocationPicker"), { ssr: false, loading: () => <div className="grid h-[300px] place-items-center rounded-2xl bg-[#eef4eb] text-sm text-[#607168]">Loading map…</div> });

const services = [
  { n: "01", title: "Regular home cleaning", desc: "A reliable reset for the rooms you live in every day.", tags: ["Weekly", "Fortnightly", "Monthly"] },
  { n: "02", title: "Deep cleaning", desc: "A detailed top-to-bottom refresh for the places that need extra care.", tags: ["Kitchen", "Bathrooms", "Full home"] },
  { n: "03", title: "Office cleaning", desc: "A tidy, welcoming workspace for your team and your visitors.", tags: ["Workspaces", "Shared areas", "Restrooms"] },
  { n: "04", title: "Move-in / move-out", desc: "Start fresh or leave your old place looking its best.", tags: ["Empty homes", "Apartments", "End of tenancy"] },
  { n: "05", title: "Carpet & upholstery", desc: "Give soft furnishings a little more attention and care.", tags: ["Sofas", "Rugs", "Carpets"] },
  { n: "06", title: "Window cleaning", desc: "Let more light in with clearer glass and brighter views.", tags: ["Interior glass", "Frames", "Glass doors"] }
];

const benefits = [
  { icon: ShieldCheck, title: "People you can trust", desc: "Respectful, careful service with clear communication from start to finish." },
  { icon: Clock3, title: "Your time matters", desc: "Choose a cleaning schedule that works around your day." },
  { icon: Leaf, title: "A thoughtful clean", desc: "Practical cleaning choices and attention to the details that matter." }
];

export default function Home() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({ name: "", email: "", phone: "", service: "Regular home cleaning", frequency: "one_time", date: "", message: "", latitude: null as number | null, longitude: null as number | null, locationDetails: "" });

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (form.latitude === null || form.longitude === null) { setError("Please select your cleaning location on the map first."); return; }
    setBusy(true); setError("");
    try {
      const res = await fetch("/api/bookings", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "We couldn't send your request. Please try again.");
      setSent(true);
    } catch (err) { setError(err instanceof Error ? err.message : "Something went wrong."); }
    finally { setBusy(false); }
  }

  return <main>
    <header className="sticky top-0 z-40 border-b border-[#e7eae2] bg-[#f7f8f2]/95 backdrop-blur">
      <div className="container flex h-[78px] items-center justify-between">
        <a href="#" className="flex items-center gap-3" aria-label="BrightNest home">
          <span className="grid h-10 w-10 place-items-center rounded-2xl bg-[#176b55] text-white"><Sparkles size={21}/></span>
          <span><span className="block text-[17px] font-black tracking-tight">brightnest<span className="text-[#176b55]">.</span></span><span className="block text-[9px] font-bold uppercase tracking-[.2em] text-[#78847d]">cleaning services</span></span>
        </a>
        <nav className="hidden items-center gap-8 text-[13px] font-semibold text-[#52615b] md:flex">
          <a href="#services" className="hover:text-[#176b55]">Services</a><a href="#pricing" className="hover:text-[#176b55]">Prices</a><a href="#why-us" className="hover:text-[#176b55]">Why BrightNest</a><a href="#about" className="hover:text-[#176b55]">About</a><a href="#contact" className="hover:text-[#176b55]">Contact</a>
        </nav>
        <a href="#booking" className="hidden rounded-full bg-[#176b55] px-5 py-3 text-xs font-bold text-white transition hover:bg-[#10523f] md:inline-flex">Get a free quote <ArrowRight size={15} className="ml-2"/></a>
        <button className="md:hidden" aria-label="Toggle menu" onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X/> : <Menu/>}</button>
      </div>
      {menuOpen && <nav className="container grid gap-4 pb-5 text-sm font-semibold md:hidden"><a onClick={() => setMenuOpen(false)} href="#services">Services</a><a onClick={() => setMenuOpen(false)} href="#why-us">Why BrightNest</a><a onClick={() => setMenuOpen(false)} href="#about">About</a><a onClick={() => setMenuOpen(false)} href="#contact">Contact</a><a onClick={() => setMenuOpen(false)} href="#booking">Get a free quote</a></nav>}
    </header>

    <section className="relative overflow-hidden bg-[#eaf0e5]">
      <div className="container grid min-h-[650px] items-center gap-12 py-16 md:grid-cols-[1.05fr_.95fr] md:py-20">
        <div className="relative z-10">
          <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-[#d1ddcf] bg-white/70 px-4 py-2 text-[10px] font-extrabold uppercase tracking-[.16em] text-[#176b55]"><span className="h-2 w-2 rounded-full bg-[#7bbd70]"/> A fresher kind of clean</div>
          <h1 className="max-w-[650px] text-[clamp(3.5rem,7vw,6.6rem)] font-semibold leading-[.94] tracking-[-.075em] text-[#172a26]">Come home to a <span className="font-serif font-normal italic text-[#176b55]">fresh start.</span></h1>
          <p className="mt-7 max-w-[470px] text-base leading-7 text-[#62716a]">More time for what matters. We take care of the cleaning, so you can enjoy the spaces you love.</p>
          <div className="mt-9 flex flex-wrap items-center gap-4"><a href="#booking" className="inline-flex items-center rounded-full bg-[#176b55] px-7 py-4 text-sm font-bold text-white shadow-lg shadow-[#176b55]/15 transition hover:-translate-y-0.5 hover:bg-[#10523f]">Book a cleaning <ArrowRight size={17} className="ml-3"/></a><a href="#services" className="px-3 py-3 text-sm font-bold text-[#42544b] hover:text-[#176b55]">Explore services</a></div>
          <div className="mt-12 flex flex-wrap gap-7 border-t border-[#d4dfd1] pt-6 text-xs font-semibold text-[#5e6d65]"><span className="flex items-center gap-2"><CheckCircle2 size={16} className="text-[#176b55]"/> Flexible scheduling</span><span className="flex items-center gap-2"><CheckCircle2 size={16} className="text-[#176b55]"/> Clear quotes</span></div>
        </div>
        <div className="relative mx-auto w-full max-w-[540px]">
          <div className="absolute -right-7 -top-7 h-40 w-40 rounded-full bg-[#d7edbd] blur-2xl"/>
          <div className="relative overflow-hidden rounded-[2rem] bg-[#d6e2d2] p-3 soft-shadow">
            <div className="relative min-h-[430px] overflow-hidden rounded-[1.5rem] bg-[linear-gradient(145deg,#b9cbb9_0%,#e6e9dc_50%,#a7c0ae_100%)]">
              <div className="absolute left-[8%] top-[10%] h-[68%] w-[53%] rounded-t-full border-[14px] border-[#f4f0e5] bg-[linear-gradient(90deg,#9bb4a0,#dce5d8)] shadow-xl"><div className="absolute inset-x-0 top-1/2 h-2 bg-[#f4f0e5]"/><div className="absolute inset-y-0 left-1/2 w-2 bg-[#f4f0e5]"/><div className="absolute bottom-0 left-0 right-0 h-1/2 bg-[#b4c9b4]/50"/></div>
              <div className="absolute bottom-0 right-[4%] h-[52%] w-[40%] rounded-t-[48%] bg-[#6f8e71]"/><div className="absolute bottom-0 right-[17%] h-[45%] w-[25%] rounded-t-[48%] bg-[#456f59]"/><div className="absolute bottom-[18%] right-[22%] h-24 w-24 rounded-full bg-[#8fae84] blur-sm"/>
              <div className="absolute bottom-[7%] left-[7%] rounded-2xl border border-white/60 bg-white/85 p-4 shadow-xl backdrop-blur"><div className="flex items-center gap-2 text-[10px] font-extrabold uppercase tracking-widest text-[#176b55]"><Sparkles size={13}/> The BrightNest touch</div><p className="mt-2 text-lg font-semibold tracking-tight text-[#172a26]">A little more breathing room.</p></div>
            </div>
          </div>
          <div className="absolute -left-7 top-[18%] hidden rounded-2xl bg-white p-4 shadow-xl sm:block"><div className="flex gap-1 text-[#d3a84f]"><Star size={13} fill="currentColor"/><Star size={13} fill="currentColor"/><Star size={13} fill="currentColor"/><Star size={13} fill="currentColor"/><Star size={13} fill="currentColor"/></div><p className="mt-1 text-xs font-bold text-[#273b33]">A brighter space starts here</p></div>
        </div>
      </div>
    </section>

    <section id="services" className="container py-24">
      <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end"><div><p className="eyebrow">What we do</p><h2 className="section-title mt-4 max-w-[600px]">A clean for every corner of life.</h2></div><p className="max-w-[340px] text-sm leading-6 text-[#68766f]">From a weekly home refresh to a detailed deep clean, find the right kind of help for your space.</p></div>
      <div className="mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-3">{services.map(s => <article key={s.n} className="group rounded-[1.5rem] border border-[#e5e9e1] bg-white p-7 transition hover:-translate-y-1 hover:border-[#c5d8c8] hover:shadow-xl"><div className="flex items-center justify-between"><span className="text-xs font-black tracking-widest text-[#9bad9f]">{s.n}</span><span className="grid h-10 w-10 place-items-center rounded-full bg-[#eef4eb] text-[#176b55] transition group-hover:bg-[#176b55] group-hover:text-white"><ArrowRight size={17}/></span></div><h3 className="mt-8 text-xl font-bold tracking-tight">{s.title}</h3><p className="mt-3 min-h-[48px] text-sm leading-6 text-[#748078]">{s.desc}</p><div className="mt-6 flex flex-wrap gap-2">{s.tags.map(t => <span key={t} className="rounded-full bg-[#f2f5ef] px-3 py-1.5 text-[10px] font-bold text-[#607168]">{t}</span>)}</div></article>)}</div>
    </section>

    <section id="pricing" className="bg-[#f7f8f2] py-20"><div className="container"><p className="eyebrow">Local prices</p><h2 className="section-title mt-4">Compare cleaning prices near you.</h2><p className="mt-4 max-w-[650px] text-sm leading-7 text-[#68766f]">Browse provider-submitted prices by service and location, or submit your own price for review. Locations and currencies are supported worldwide.</p><div className="mt-10"><PricingBoard /></div></div></section>

    <section id="why-us" className="bg-[#173b31] py-24 text-white"><div className="container"><p className="eyebrow !text-[#b8d7a4]">The BrightNest difference</p><div className="mt-4 grid gap-12 md:grid-cols-[.9fr_1.1fr]"><h2 className="section-title max-w-[480px]">Good cleaning. <span className="font-serif font-normal italic text-[#c5dfa9]">Good feeling.</span></h2><div className="grid gap-8 sm:grid-cols-3">{benefits.map(({icon: Icon,title,desc})=><div key={title}><span className="grid h-12 w-12 place-items-center rounded-2xl bg-white/10 text-[#c5dfa9]"><Icon size={22}/></span><h3 className="mt-5 font-bold">{title}</h3><p className="mt-3 text-sm leading-6 text-[#c1d0c8]">{desc}</p></div>)}</div></div></div></section>

    <section id="about" className="container grid gap-12 py-24 md:grid-cols-2 md:items-center"><div className="relative min-h-[350px] overflow-hidden rounded-[2rem] bg-[#e3eadc] p-8"><div className="absolute -left-10 -top-10 h-64 w-64 rounded-full border-[35px] border-white/60"/><div className="absolute bottom-0 right-0 h-[80%] w-[62%] rounded-t-full bg-[#a9c2a7]"/><div className="absolute bottom-0 right-[15%] h-[62%] w-[34%] rounded-t-full bg-[#648d70]"/><div className="absolute left-8 top-8 max-w-[190px] rounded-2xl bg-white/85 p-5 backdrop-blur"><Leaf className="text-[#176b55]"/><p className="mt-3 text-lg font-bold leading-tight">Care in every detail.</p></div></div><div><p className="eyebrow">A little about us</p><h2 className="section-title mt-4">We believe a clean space changes your day.</h2><p className="mt-6 text-sm leading-7 text-[#68766f]">BrightNest is built around a simple idea: cleaning should make life feel lighter. We focus on thoughtful service, dependable communication and the small details that make a space feel cared for.</p><p className="mt-4 text-sm leading-7 text-[#68766f]">Tell us what your space needs and we’ll help you find a practical plan that fits.</p><a href="#booking" className="mt-8 inline-flex items-center rounded-full border border-[#176b55] px-6 py-3 text-sm font-bold text-[#176b55] hover:bg-[#176b55] hover:text-white">Let’s talk <ArrowRight size={16} className="ml-3"/></a></div></section>

    <section id="booking" className="bg-[#eaf0e5] py-24"><div className="container grid gap-12 md:grid-cols-[.8fr_1.2fr]"><div><p className="eyebrow">Start with a hello</p><h2 className="section-title mt-4">Let’s make room for a fresher day.</h2><p className="mt-5 max-w-[350px] text-sm leading-7 text-[#68766f]">Tell us a little about your space. We’ll get back to you to discuss the details and prepare a quote.</p><div className="mt-9 space-y-4 text-sm text-[#52635a]"><div className="flex items-center gap-3"><Check size={17} className="text-[#176b55]"/> No-obligation quote</div><div className="flex items-center gap-3"><Check size={17} className="text-[#176b55]"/> Service tailored to your needs</div><div className="flex items-center gap-3"><Check size={17} className="text-[#176b55]"/> Flexible dates</div></div></div>
      <div className="rounded-[1.7rem] bg-white p-7 shadow-xl shadow-[#314c3b]/5 md:p-10">{sent ? <div className="py-12 text-center"><CheckCircle2 size={48} className="mx-auto text-[#176b55]"/><h3 className="mt-5 text-2xl font-bold">Request received!</h3><p className="mt-3 text-sm text-[#68766f]">Thank you. We’ll be in touch soon to discuss your cleaning request.</p><button onClick={()=>{setSent(false);setForm({name:"",email:"",phone:"",service:"Regular home cleaning",frequency:"one_time",date:"",message:"",latitude:null,longitude:null,locationDetails:""});}} className="mt-7 rounded-full bg-[#176b55] px-6 py-3 text-sm font-bold text-white">Send another request</button></div> : <form onSubmit={submit} className="grid gap-5 sm:grid-cols-2">
        <div className="sm:col-span-2"><div className="mb-3 flex items-center gap-2 text-xs font-bold text-[#45564d]"><MapPin size={16} className="text-[#176b55]"/> Your cleaning location *</div><p className="mb-3 text-xs leading-5 text-[#78847d]">Tap “Use my location” to place a pin, or tap the map to choose the exact spot. Your browser will ask permission before sharing your location.</p><LocationPicker value={form.latitude !== null && form.longitude !== null ? [form.latitude, form.longitude] : null} onChange={(coords) => setForm(f => ({...f, latitude: coords[0], longitude: coords[1]}))}/><p className="mt-2 text-xs text-[#68766f]">{form.latitude !== null && form.longitude !== null ? `Selected: ${form.latitude.toFixed(5)}, ${form.longitude.toFixed(5)}` : "No location selected yet."}</p><label className="mt-4 block text-xs font-bold text-[#45564d]">Address, building, or nearby landmark<input value={form.locationDetails} onChange={e=>setForm({...form,locationDetails:e.target.value})} className="mt-2 w-full rounded-xl border border-[#e1e7df] bg-[#fbfcf9] px-4 py-3.5 text-sm font-normal outline-none focus:border-[#176b55]" placeholder="Street, building, area, or landmark"/></label></div>
        <label className="text-xs font-bold text-[#45564d]">Your name *<input required value={form.name} onChange={e=>setForm({...form,name:e.target.value})} className="mt-2 w-full rounded-xl border border-[#e1e7df] bg-[#fbfcf9] px-4 py-3.5 text-sm font-normal outline-none focus:border-[#176b55]" placeholder="Full name"/></label>
        <label className="text-xs font-bold text-[#45564d]">Email address *<input required type="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} className="mt-2 w-full rounded-xl border border-[#e1e7df] bg-[#fbfcf9] px-4 py-3.5 text-sm font-normal outline-none focus:border-[#176b55]" placeholder="you@example.com"/></label>
        <label className="text-xs font-bold text-[#45564d]">Phone number<input value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})} className="mt-2 w-full rounded-xl border border-[#e1e7df] bg-[#fbfcf9] px-4 py-3.5 text-sm font-normal outline-none focus:border-[#176b55]" placeholder="+ country code"/></label>
        <label className="text-xs font-bold text-[#45564d]">Service needed *<select required value={form.service} onChange={e=>setForm({...form,service:e.target.value})} className="mt-2 w-full rounded-xl border border-[#e1e7df] bg-[#fbfcf9] px-4 py-3.5 text-sm font-normal outline-none focus:border-[#176b55]">{services.map(s=><option key={s.n}>{s.title}</option>)}</select></label>
        <label className="text-xs font-bold text-[#45564d] sm:col-span-2">Cleaning schedule<select value={form.frequency} onChange={e=>setForm({...form,frequency:e.target.value})} className="mt-2 w-full rounded-xl border border-[#e1e7df] bg-[#fbfcf9] px-4 py-3.5 text-sm font-normal outline-none focus:border-[#176b55]"><option value="one_time">One-time cleaning</option><option value="weekly">Weekly subscription</option><option value="monthly">Monthly subscription</option><option value="quarterly">Quarterly subscription (every 3 months)</option></select></label>
        <label className="text-xs font-bold text-[#45564d] sm:col-span-2">Preferred date<input type="date" min={new Date().toISOString().split("T")[0]} value={form.date} onChange={e=>setForm({...form,date:e.target.value})} className="mt-2 w-full rounded-xl border border-[#e1e7df] bg-[#fbfcf9] px-4 py-3.5 text-sm font-normal outline-none focus:border-[#176b55]"/></label>
        <label className="text-xs font-bold text-[#45564d] sm:col-span-2">Anything we should know?<textarea rows={4} value={form.message} onChange={e=>setForm({...form,message:e.target.value})} className="mt-2 w-full resize-y rounded-xl border border-[#e1e7df] bg-[#fbfcf9] px-4 py-3.5 text-sm font-normal outline-none focus:border-[#176b55]" placeholder="Tell us about the size of your space or what you need cleaned..."/></label>
        {error && <p role="alert" className="text-sm text-red-600 sm:col-span-2">{error}</p>}
        <button disabled={busy} className="inline-flex items-center justify-center rounded-full bg-[#176b55] px-7 py-4 text-sm font-bold text-white transition hover:bg-[#10523f] disabled:opacity-60 sm:col-span-2">{busy ? "Sending..." : "Request my free quote"} <ArrowRight size={16} className="ml-3"/></button>
        <p className="text-center text-[10px] text-[#8a968e] sm:col-span-2">By submitting, you agree that we may contact you about this request and share the booking details with our booking team.</p>
      </form>}</div></div></section>

    <footer id="contact" className="bg-[#102d25] py-12 text-white"><div className="container"><div className="flex flex-col justify-between gap-8 border-b border-white/15 pb-10 md:flex-row"><div><div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-2xl bg-[#d7edbd] text-[#176b55]"><Sparkles size={21}/></span><span className="text-xl font-black tracking-tight">brightnest.</span></div><p className="mt-4 max-w-[300px] text-sm leading-6 text-[#b8c9bf]">A fresher kind of clean. Thoughtful cleaning for the spaces that matter.</p></div><div className="grid grid-cols-2 gap-12 text-sm"><div><p className="mb-4 text-xs font-bold uppercase tracking-widest text-[#c5dfa9]">Explore</p><div className="grid gap-3 text-[#d4ded8]"><a href="#services">Services</a><a href="#pricing">Prices</a><a href="#why-us">Why BrightNest</a><a href="#about">About us</a></div></div><div><p className="mb-4 text-xs font-bold uppercase tracking-widest text-[#c5dfa9]">Get in touch</p><div className="grid gap-3 text-[#d4ded8]"><a href="#booking">Request a quote</a><a href="mailto:hello@brightnest.example">Email us</a><span>Service area: To be confirmed</span></div></div></div></div><div className="flex flex-col justify-between gap-3 pt-7 text-[10px] text-[#91a79a] sm:flex-row"><span>© {new Date().getFullYear()} BrightNest Cleaning. All rights reserved.</span><span>Made for a brighter everyday.</span></div></div></footer>
  </main>;
}