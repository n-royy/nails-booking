import { useEffect, useMemo, useState } from 'react';
import { MotionConfig } from 'motion/react';
import { ArtistsSection } from './components/ArtistsSection';
import { BookingDrawer } from './components/BookingDrawer';
import { Footer } from './components/Footer';
import { HeroSection } from './components/HeroSection';
import { LiveScheduleSection } from './components/LiveScheduleSection';
import { MyBookingsModal } from './components/MyBookingsModal';
import { Navbar } from './components/Navbar';
import { PortfolioDrawer } from './components/PortfolioDrawer';
import { ServicesSection } from './components/ServicesSection';
import { StudioFacilitiesSection } from './components/StudioFacilitiesSection';
import { ARTISTS } from './data/studioData';
import { Artist, Booking, BookingPrefill } from './types/studio';
import {
  buildInitialBookedSlotKeys,
  buildNextSevenDays,
  makeSlotKey,
} from './utils/calendar';

const STORAGE_KEY = 'atelier_velour_bookings_v1';

function loadSavedBookings(): Booking[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function App() {
  const days = useMemo(() => buildNextSevenDays(), []);
  const artistIds = useMemo(() => ARTISTS.map((a) => a.id), []);

  const baselineBookedKeys = useMemo(
    () => buildInitialBookedSlotKeys(days, artistIds),
    [days, artistIds]
  );

  const [bookings, setBookings] = useState<Booking[]>(() => loadSavedBookings());
  const [activePortfolioArtist, setActivePortfolioArtist] = useState<Artist | null>(null);
  const [bookingDrawerOpen, setBookingDrawerOpen] = useState(false);
  const [bookingPrefill, setBookingPrefill] = useState<BookingPrefill | null>(null);
  const [myBookingsOpen, setMyBookingsOpen] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(bookings));
    } catch {
      // Ignore storage quota issues in restricted browsing contexts
    }
  }, [bookings]);

  // Live merged set of booked slot keys (baseline schedule + user's confirmed bookings)
  const bookedSlotKeys = useMemo(() => {
    const merged = new Set(baselineBookedKeys);
    for (const booking of bookings) {
      merged.add(makeSlotKey(booking.artistId, booking.isoDate, booking.timeSlot));
    }
    return merged;
  }, [baselineBookedKeys, bookings]);

  const openBookingWithPrefill = (prefill?: BookingPrefill) => {
    setBookingPrefill(prefill || { initialStep: 1 });
    setBookingDrawerOpen(true);
  };

  const handleConfirmBooking = (newBooking: Booking) => {
    setBookings((prev) => [newBooking, ...prev]);
  };

  const handleCancelBooking = (bookingId: string) => {
    setBookings((prev) => prev.filter((b) => b.id !== bookingId));
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#FAF8F5] text-[#181512]">
        <Navbar
          bookingsCount={bookings.length}
          onOpenBooking={() => openBookingWithPrefill({ initialStep: 1 })}
          onOpenMyBookings={() => setMyBookingsOpen(true)}
        />

        <main>
          <HeroSection days={days} onQuickBook={openBookingWithPrefill} />

          <ArtistsSection
            days={days}
            bookedSlotKeys={bookedSlotKeys}
            onViewPortfolio={(artist) => setActivePortfolioArtist(artist)}
            onBookArtist={openBookingWithPrefill}
          />

          <LiveScheduleSection
            days={days}
            bookedSlotKeys={bookedSlotKeys}
            onSelectSlot={openBookingWithPrefill}
          />

          <ServicesSection onSelectService={openBookingWithPrefill} />

          <StudioFacilitiesSection onBookPrivateSuite={openBookingWithPrefill} />
        </main>

        <Footer
          onOpenBooking={() => openBookingWithPrefill({ initialStep: 1 })}
          onOpenMyBookings={() => setMyBookingsOpen(true)}
        />

        <PortfolioDrawer
          artist={activePortfolioArtist}
          days={days}
          bookedSlotKeys={bookedSlotKeys}
          onClose={() => setActivePortfolioArtist(null)}
          onBookLook={openBookingWithPrefill}
        />

        <BookingDrawer
          isOpen={bookingDrawerOpen}
          prefill={bookingPrefill}
          days={days}
          bookedSlotKeys={bookedSlotKeys}
          onClose={() => setBookingDrawerOpen(false)}
          onConfirmBooking={handleConfirmBooking}
          onViewMyBookings={() => setMyBookingsOpen(true)}
        />

        <MyBookingsModal
          isOpen={myBookingsOpen}
          bookings={bookings}
          onClose={() => setMyBookingsOpen(false)}
          onCancelBooking={handleCancelBooking}
          onStartNewBooking={() => openBookingWithPrefill({ initialStep: 1 })}
        />
      </div>
    </MotionConfig>
  );
}
