import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export const runtime = "nodejs";

const services = ["Regular home cleaning", "Deep cleaning", "Office cleaning", "Move-in / move-out", "Carpet & upholstery", "Window cleaning"];

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const name = typeof body.name === "string" ? body.name.trim().slice(0, 120) : "";
    const email = typeof body.email === "string" ? body.email.trim().slice(0, 254) : "";
    const phone = typeof body.phone === "string" ? body.phone.trim().slice(0, 40) : "";
    const service = typeof body.service === "string" ? body.service : "";
    const date = typeof body.date === "string" && body.date ? body.date : null;
    const message = typeof body.message === "string" ? body.message.trim().slice(0, 2000) : "";\n    const frequency = ["one_time", "weekly", "monthly", "quarterly"].includes(body.frequency) ? body.frequency : "one_time";
    const latitude = typeof body.latitude === "number" ? body.latitude : NaN;
    const longitude = typeof body.longitude === "number" ? body.longitude : NaN;
    const locationDetails = typeof body.locationDetails === "string" ? body.locationDetails.trim().slice(0, 300) : "";

    if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !services.includes(service) || !Number.isFinite(latitude) || !Number.isFinite(longitude) || latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180) {
      return NextResponse.json({ error: "Please enter a valid name, email, service and select your location on the map." }, { status: 400 });
    }
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!url || !key) return NextResponse.json({ error: "Booking is not configured yet. Please contact the site owner." }, { status: 503 });

    const supabase = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
    const { error } = await supabase.from("booking_requests").insert({ name, email, phone, service, preferred_date: date, message, latitude, longitude, location_details: locationDetails, frequency });
    if (error) {
      console.error("Booking insert failed:", error.message);
      return NextResponse.json({ error: "We couldn't save your request. Please try again later." }, { status: 500 });
    }
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Invalid request. Please check the form and try again." }, { status: 400 });
  }
}