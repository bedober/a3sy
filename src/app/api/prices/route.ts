import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export const runtime = "nodejs";
const services = ["Regular home cleaning", "Deep cleaning", "Office cleaning", "Move-in / move-out", "Carpet & upholstery", "Window cleaning"];
const units = ["per hour", "per visit", "per room", "per square metre", "per square foot", "per day", "custom"];

function db() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  return url && key
    ? createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } })
    : null;
}

export async function GET(request: Request) {
  const supabase = db();
  if (!supabase) return NextResponse.json({ prices: [], configured: false }, { status: 503 });
  const { searchParams } = new URL(request.url);
  let query = supabase
    .from("service_price_submissions")
    .select("id,provider_name,service,country,city_town,district_ward,currency,price,price_unit,notes")
    .eq("status", "approved")
    .order("created_at", { ascending: false })
    .limit(100);
  const country = searchParams.get("country")?.trim();
  const city = searchParams.get("city")?.trim();
  const service = searchParams.get("service")?.trim();
  if (country) query = query.ilike("country", `%${country.slice(0, 100)}%`);
  if (city) query = query.or(`city_town.ilike.%${city.slice(0, 100)}%,district_ward.ilike.%${city.slice(0, 100)}%`);
  if (service && services.includes(service)) query = query.eq("service", service);
  const { data, error } = await query;
  if (error) {
    console.error("Public price lookup failed:", error.message);
    return NextResponse.json({ error: "Could not load prices." }, { status: 500 });
  }
  return NextResponse.json({ prices: data || [], configured: true });
}

export async function POST(request: Request) {
  const supabase = db();
  if (!supabase) return NextResponse.json({ error: "Price submissions are not configured yet." }, { status: 503 });
  try {
    const b = await request.json();
    const provider_name = typeof b.providerName === "string" ? b.providerName.trim().slice(0, 120) : "";
    const contact = typeof b.contact === "string" ? b.contact.trim().slice(0, 120) : "";
    const service = typeof b.service === "string" ? b.service : "";
    const country = typeof b.country === "string" ? b.country.trim().slice(0, 100) : "";
    const city_town = typeof b.cityTown === "string" ? b.cityTown.trim().slice(0, 120) : "";
    const district_ward = typeof b.districtWard === "string" ? b.districtWard.trim().slice(0, 120) : "";
    const currency = typeof b.currency === "string" ? b.currency.trim().toUpperCase() : "";
    const price = Number(b.price);
    const price_unit = typeof b.priceUnit === "string" ? b.priceUnit : "";
    const notes = typeof b.notes === "string" ? b.notes.trim().slice(0, 1000) : "";

    if (!provider_name || !country || !services.includes(service) || !/^[A-Z]{3}$/.test(currency) ||
      !Number.isFinite(price) || price <= 0 || price > 100000000000 || !units.includes(price_unit)) {
      return NextResponse.json({ error: "Please check the provider, service, location, currency and price." }, { status: 400 });
    }

    const { error } = await supabase.from("service_price_submissions").insert({
      provider_name, contact, service, country, city_town, district_ward, currency, price, price_unit, notes
    });
    if (error) {
      console.error("Price submission failed:", error.message);
      return NextResponse.json({ error: "We couldn't save this price. Please try again." }, { status: 500 });
    }
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Invalid price submission." }, { status: 400 });
  }
}
