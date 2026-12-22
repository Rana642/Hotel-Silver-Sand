import { createServiceClient } from "@/lib/supabase/service";
import { availabilityForStay, pktNowTime, pktToday } from "@/lib/availability";
import { getActiveDeals, pickDeal, priceWithDeal } from "@/lib/deals";
import { addGst } from "@/lib/pricing";

/**
 * Rooms, availability and the payable total for a stay, for the WhatsApp booking bot. Read-only.
 * Uses the same helpers as createBooking (app/actions/booking.ts), so the price the bot shows is the price a booking
 * for the same stay is saved with.
 */

export type RoomQuote = {
  roomId: string;
  name: string;
  maxAdults: number;
  available: boolean;
  /** Why it can't be booked, when it can't. "Sleeps ..." = too small for the group, otherwise sold out. */
  reason?: string;
  nights: number;
  /** Pre-tax rate per night, after any deal. */
  pricePerNight: number;
  /** What the guest pays for the whole stay, tax included. */
  grandTotal: number;
  dealName: string | null;
  refundable: boolean;
  /** Always false: this hotel takes payment at the property. */
  requiresAdvance: boolean;
};

export type ActiveBooking = {
  bookingRef: string;
  status: string;
  checkIn: string;
  checkOut: string;
  nights: number;
  grandTotal: number;
  roomName: string | null;
  source: string | null;
  hasReceipt: boolean;
  /** 'phone' = this guest's own number; 'ref' = only the booking ref was quoted, so it could be anyone's. */
  matchedBy: "phone" | "ref";
};

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const isDate = (v: string) => DATE_RE.test(v) && !Number.isNaN(Date.parse(`${v}T00:00:00Z`)) && new Date(`${v}T00:00:00Z`).toISOString().startsWith(v);
const nightsBetween = (from: string, to: string) => Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / 86_400_000);
const digits = (v: unknown) => String(v ?? "").replace(/\D/g, "");

export async function quoteStay(input: {
  checkIn: string;
  checkOut: string;
  adults: number;
  children: number;
}): Promise<{ ok: true; nights: number; rooms: RoomQuote[] } | { ok: false; error: string; status: number }> {
  const { checkIn, checkOut } = input;
  if (!isDate(checkIn) || !isDate(checkOut)) return { ok: false, error: "Dates must look like 2026-12-05.", status: 400 };
  const today = pktToday();
  if (checkIn < today) return { ok: false, error: "Check-in can not be in the past.", status: 400 };
  const nights = nightsBetween(checkIn, checkOut);
  if (nights < 1 || nights > 30) return { ok: false, error: "A stay asked for on WhatsApp can be 1 to 30 nights.", status: 400 };
  const adults = Math.max(1, Math.floor(input.adults) || 1);
  const children = Math.max(0, Math.floor(input.children) || 0);

  const { data: rooms, error } = await createServiceClient()
    .from("rooms")
    .select("id, name, price_per_night, original_price, gst_percent, max_adults, max_children")
    .eq("is_active", true)
    .order("sort_order");
  if (error || !rooms) return { ok: false, error: "Could not load the rooms.", status: 500 };

  // Strict: a failed read throws (the route answers with an error) rather than give a guest a wrong price or a taken room.
  const [free, deals] = await Promise.all([availabilityForStay(checkIn, nights, true), getActiveDeals(true)]);
  if (rooms.some((r) => free[r.id] === undefined)) return { ok: false, error: "Could not check the rooms.", status: 500 };
  const now = pktNowTime();

  const out: RoomQuote[] = [];
  for (const room of rooms) {
    const offer = Number(room.price_per_night) || 0;
    if (offer <= 0) continue; // no rate set yet: never show a free room
    const matched = pickDeal(deals, room.id, checkIn, today, nights, now);
    const { price, deal } = priceWithDeal(offer, room.original_price ? Number(room.original_price) : null, matched);
    const { total } = addGst(price * nights, Number(room.gst_percent) || 0);

    const maxAdults = Number(room.max_adults) || 1;
    const sleeps = maxAdults + (Number(room.max_children) || 0);
    const reason =
      adults > maxAdults || adults + children > sleeps ? `Sleeps up to ${sleeps} guests.` : free[room.id] < 1 ? "Fully booked on these dates." : undefined;

    out.push({
      roomId: room.id,
      name: room.name,
      maxAdults,
      available: !reason,
      ...(reason ? { reason } : {}),
      nights,
      pricePerNight: price,
      grandTotal: total,
      dealName: deal?.name ?? null,
      refundable: deal ? deal.refundable : true,
      requiresAdvance: false,
    });
  }
  return { ok: true, nights, rooms: out };
}

/** The guest's current and upcoming bookings: same phone (last 10 digits), or the booking ref the guest quoted. */
export async function findActiveBookings(phone: string, bookingRef?: string): Promise<ActiveBooking[]> {
  const { data, error } = await createServiceClient()
    .from("bookings")
    .select("booking_ref, status, check_in, check_out, nights, total, source, guest_phone, room_name")
    .in("status", ["pending", "confirmed", "checked_in"])
    .gte("check_out", pktToday())
    .order("created_at", { ascending: false })
    .limit(500);
  if (error) throw new Error(error.message);

  const tail = digits(phone).slice(-10);
  const ref = (bookingRef ?? "").toUpperCase();
  const out: ActiveBooking[] = [];
  for (const b of data ?? []) {
    const byPhone = tail.length === 10 && digits(b.guest_phone).slice(-10) === tail;
    if (!byPhone && !(ref && b.booking_ref === ref)) continue;
    out.push({
      bookingRef: b.booking_ref,
      status: b.status,
      checkIn: b.check_in,
      checkOut: b.check_out,
      nights: b.nights,
      grandTotal: Number(b.total) || 0,
      roomName: b.room_name ?? null,
      source: b.source ?? null,
      hasReceipt: false,
      matchedBy: byPhone ? "phone" : "ref",
    });
  }
  return out;
}
