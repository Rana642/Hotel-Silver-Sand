import { NextResponse } from "next/server";
import { createHmac, timingSafeEqual } from "node:crypto";
import { findActiveBookings, quoteStay } from "@/lib/botQuote";

/**
 * WhatsApp booking bot API, called by the Ads by Shoaib dashboard and never by browsers. Read-only: the bot collects
 * the guest's details and hotel staff make the booking.
 *
 *   { action: "quote",  checkIn, checkOut, adults, children }   rooms, free or not, and the payable total
 *   { action: "lookup", guestPhone, bookingRef? }               the guest's current and upcoming bookings
 *
 * Signed like /api/portal/whatsapp-purchase: x-portal-ts + x-portal-signature = HMAC-SHA256 of `${ts}.${body}` keyed by
 * this site's SUPABASE_SERVICE_ROLE_KEY. 5-minute window.
 */
export const dynamic = "force-dynamic";

function validSignature(raw: string, ts: string, sig: string) {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!key || !/^\d{10,13}$/.test(ts) || !/^[a-f0-9]{64}$/.test(sig)) return false;
  if (Math.abs(Date.now() - Number(ts)) > 5 * 60 * 1000) return false;
  const expected = createHmac("sha256", key).update(`${ts}.${raw}`).digest("hex");
  return timingSafeEqual(Buffer.from(expected), Buffer.from(sig));
}

const bad = (error: string, status = 400) => NextResponse.json({ success: false, error }, { status });

export async function POST(request: Request) {
  const raw = await request.text();
  if (!validSignature(raw, request.headers.get("x-portal-ts") ?? "", request.headers.get("x-portal-signature") ?? "")) {
    return bad("Unauthorised.", 401);
  }

  let body: Record<string, unknown>;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return bad("Invalid JSON.");
    body = parsed as Record<string, unknown>;
  } catch {
    return bad("Invalid JSON.");
  }

  try {
    if (body.action === "quote") {
      const r = await quoteStay({
        checkIn: String(body.checkIn ?? ""),
        checkOut: String(body.checkOut ?? ""),
        adults: Number(body.adults) || 1,
        children: Number(body.children) || 0,
      });
      return r.ok ? NextResponse.json({ success: true, nights: r.nights, rooms: r.rooms }) : bad(r.error, r.status);
    }

    if (body.action === "lookup") {
      const digits = String(body.guestPhone ?? "").replace(/\D/g, "");
      if (digits.length < 10 || digits.length > 15) return bad("A valid guest phone number is required.");
      const ref = String(body.bookingRef ?? "");
      return NextResponse.json({ success: true, bookings: await findActiveBookings(digits, /^[A-Za-z0-9-]{4,24}$/.test(ref) ? ref : undefined) });
    }
  } catch (error) {
    console.error("[bot-booking]", error instanceof Error ? error.message : error);
    return bad("The hotel system could not answer.", 500);
  }

  return bad("Unknown action.");
}
