import { Booking, ScheduleDay } from '../types/studio';

export const STANDARD_TIME_SLOTS = [
  '10:00 AM',
  '11:30 AM',
  '1:00 PM',
  '2:30 PM',
  '4:00 PM',
  '5:30 PM',
] as const;

export function buildNextSevenDays(baseDate = new Date()): ScheduleDay[] {
  const days: ScheduleDay[] = [];
  const start = new Date(baseDate.getFullYear(), baseDate.getMonth(), baseDate.getDate());

  for (let i = 0; i < 7; i++) {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    const isoDate = `${yyyy}-${mm}-${dd}`;
    const weekdayShort = d.toLocaleDateString('en-US', { weekday: 'short' });
    const monthShort = d.toLocaleDateString('en-US', { month: 'short' });
    const dayNumber = String(d.getDate());
    const relativeLabel = i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : weekdayShort;
    const fullLabel = `${weekdayShort}, ${monthShort} ${dayNumber}`;

    days.push({
      isoDate,
      weekdayShort,
      dayNumber,
      monthShort,
      relativeLabel,
      fullLabel,
    });
  }

  return days;
}

/**
 * Deterministic baseline booked slots so the 7-day Live Schedule feels realistic
 * while guaranteeing every artist has open slots today or tomorrow.
 */
export function buildInitialBookedSlotKeys(days: ScheduleDay[], artistIds: string[]): Set<string> {
  const booked = new Set<string>();

  // Pattern per artist index & day offset (indices into STANDARD_TIME_SLOTS)
  const patterns: number[][][] = [
    // Chloe Nguyen (high demand Gel-X & 3D)
    [
      [0, 1, 3], // Day 0: 1:00 PM, 4:00 PM, 5:30 PM open
      [0, 2, 4], // Day 1
      [1, 3, 5],
      [0, 1, 2],
      [2, 3, 4],
      [0, 4],
      [1, 2, 5],
    ],
    // Elena Vance (Russian Manicure)
    [
      [0, 2, 3, 4], // Day 0: 11:30 AM & 5:30 PM open
      [1, 2, 5],
      [0, 3],
      [1, 4, 5],
      [0, 1, 3],
      [2, 4],
      [0, 2, 3],
    ],
    // Sora Takahashi (Japanese Gel)
    [
      [0, 1, 2, 3, 4, 5], // Day 0 fully booked -> Next Available Tomorrow!
      [0, 3], // Day 1: 11:30 AM open
      [1, 2, 4],
      [0, 5],
      [2, 3],
      [0, 1, 4],
      [3, 5],
    ],
    // Maya Lin (Builder Gel & Bridal)
    [
      [1, 2, 4], // Day 0: 10:00 AM, 2:30 PM, 5:30 PM open
      [0, 1, 3],
      [2, 5],
      [0, 2, 4],
      [1, 3, 5],
      [0, 2],
      [1, 4],
    ],
    // Jade Morales (Luxury Spa Pedicure & Ombré)
    [
      [0, 3, 5], // Day 0: 11:30 AM, 1:00 PM, 4:00 PM open
      [2, 4],
      [0, 1, 3],
      [1, 2],
      [0, 4, 5],
      [1, 3],
      [2, 4],
    ],
  ];

  artistIds.forEach((artistId, aIdx) => {
    const artistPattern = patterns[aIdx % patterns.length];
    days.forEach((day, dIdx) => {
      const slotIndices = artistPattern[dIdx % artistPattern.length];
      slotIndices.forEach((slotIdx) => {
        const slot = STANDARD_TIME_SLOTS[slotIdx];
        if (slot) {
          booked.add(makeSlotKey(artistId, day.isoDate, slot));
        }
      });
    });
  });

  return booked;
}

export function makeSlotKey(artistId: string, isoDate: string, timeSlot: string): string {
  return `${artistId}__${isoDate}__${timeSlot}`;
}

export function getNextAvailableSlot(
  artistId: string,
  days: ScheduleDay[],
  bookedKeys: Set<string>
): { day: ScheduleDay; timeSlot: string; label: string } | null {
  for (const day of days) {
    for (const slot of STANDARD_TIME_SLOTS) {
      if (!bookedKeys.has(makeSlotKey(artistId, day.isoDate, slot))) {
        return {
          day,
          timeSlot: slot,
          label: `${day.relativeLabel}, ${slot}`,
        };
      }
    }
  }
  return null;
}

export function formatUSPhone(value: string): string {
  const digits = value.replace(/\D/g, '').slice(0, 10);
  if (digits.length === 0) return '';
  if (digits.length <= 3) return `(${digits}`;
  if (digits.length <= 6) return `(${digits.slice(0, 3)}) ${digits.slice(3)}`;
  return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
}

export function generateBookingReference(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  const letter = chars[Math.floor(Math.random() * chars.length)];
  const num = Math.floor(1000 + Math.random() * 9000);
  return `AV-${letter}${num}`;
}

function parseTimeSlotToHoursMinutes(timeSlot: string): { hours: number; minutes: number } {
  const match = timeSlot.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (!match) return { hours: 10, minutes: 0 };
  let hours = parseInt(match[1], 10);
  const minutes = parseInt(match[2], 10);
  const period = match[3].toUpperCase();
  if (period === 'PM' && hours !== 12) hours += 12;
  if (period === 'AM' && hours === 12) hours = 0;
  return { hours, minutes };
}

function toICSDateString(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return (
    `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}T` +
    `${pad(date.getHours())}${pad(date.getMinutes())}00`
  );
}

export function downloadBookingICS(booking: Booking): void {
  const [year, month, day] = booking.isoDate.split('-').map(Number);
  const { hours, minutes } = parseTimeSlotToHoursMinutes(booking.timeSlot);
  const start = new Date(year, month - 1, day, hours, minutes, 0);
  const end = new Date(start.getTime() + booking.totalDurationMin * 60 * 1000);

  const addOnList =
    booking.addOns.length > 0
      ? `\\nAdd-ons: ${booking.addOns.map((a) => a.name).join(', ')}`
      : '';
  const inspo = booking.inspoNote ? `\\nNotes: ${booking.inspoNote.replace(/\n/g, ' ')}` : '';

  const icsContent = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Atelier Velour//Nail Artistry & Spa//EN',
    'BEGIN:VEVENT',
    `UID:${booking.referenceCode}@ateliervelour.com`,
    `DTSTAMP:${toICSDateString(new Date())}`,
    `DTSTART:${toICSDateString(start)}`,
    `DTEND:${toICSDateString(end)}`,
    `SUMMARY:ATELIER VÉLOUR — ${booking.serviceName} with ${booking.artistName}`,
    `LOCATION:Atelier Vélour, 48 Mercer St, SoHo, New York, NY 10013`,
    `DESCRIPTION:Reference: ${booking.referenceCode}\\nArtist: ${booking.artistName}\\nService: ${booking.serviceName}${addOnList}\\nTotal: $${booking.totalPrice}${inspo}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `Atelier-Velour-${booking.referenceCode}.ics`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
