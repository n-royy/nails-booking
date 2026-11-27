import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';

interface NavbarProps {
  bookingsCount: number;
  onOpenBooking: () => void;
  onOpenMyBookings: () => void;
}

export function Navbar({ bookingsCount, onOpenBooking, onOpenMyBookings }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const navItems = [
    { label: 'Artists', href: '#artists' },
    { label: 'Live Schedule', href: '#schedule' },
    { label: 'Services', href: '#services' },
    { label: 'The Studio', href: '#studio' },
  ];

  return (
    <>
      <header
        className={`fixed top-0 inset-x-0 z-40 transition-all duration-300 ${
          scrolled
            ? 'bg-[#FAF8F5]/88 backdrop-blur-md border-b border-[#181512]/10 py-3.5'
            : 'bg-[#FAF8F5]/70 backdrop-blur-sm border-b border-transparent py-4'
        }`}
      >
        <div className="max-w-[1360px] mx-auto px-5 sm:px-8 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <a
            href="#top"
            className="font-editorial text-xl sm:text-2xl tracking-[0.14em] text-[#181512] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#B8926A]"
          >
            ATELIER VÉLOUR
          </a>

          {/* Zone 2: 5 concise single-line text nav links */}
          <nav
            aria-label="Primary"
            className="hidden lg:flex items-center gap-8 text-[13px] font-medium tracking-[0.02em] text-[#5C544D]"
          >
            {navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="relative py-1 hover:text-[#181512] transition-colors whitespace-nowrap shrink-0 after:content-[''] after:absolute after:left-0 after:bottom-0 after:w-full after:h-[1px] after:bg-[#B8926A] after:scale-x-0 hover:after:scale-x-100 after:origin-left after:transition-transform after:duration-200"
              >
                {item.label}
              </a>
            ))}
            <button
              type="button"
              onClick={onOpenMyBookings}
              className="relative py-1 hover:text-[#181512] transition-colors whitespace-nowrap shrink-0 after:content-[''] after:absolute after:left-0 after:bottom-0 after:w-full after:h-[1px] after:bg-[#B8926A] after:scale-x-0 hover:after:scale-x-100 after:origin-left after:transition-transform after:duration-200 tabular-nums"
            >
              My Bookings{bookingsCount > 0 ? ` (${bookingsCount})` : ''}
            </button>
          </nav>

          {/* Zone 3: Single Primary Action + mobile menu trigger */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onOpenBooking}
              className="hidden sm:inline-flex items-center justify-center px-5 py-2.5 text-[13px] font-medium tracking-[0.02em] text-[#FAF8F5] bg-[#181512] hover:bg-[#B8926A] rounded-full transition-colors duration-200 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B8926A]"
            >
              Book Appointment
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              className="lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-full text-[#181512] hover:bg-[#F2EDE7] transition-colors"
            >
              {mobileOpen ? <X className="w-5 h-5 stroke-[1.5]" /> : <Menu className="w-5 h-5 stroke-[1.5]" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Sheet */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-x-0 top-[68px] z-30 lg:hidden bg-[#FAF8F5]/95 backdrop-blur-lg border-b border-[#181512]/10 px-6 py-6 shadow-lg"
          >
            <nav className="flex flex-col gap-4">
              {navItems.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="font-editorial text-2xl text-[#181512] py-1 border-b border-[#181512]/8"
                >
                  {item.label}
                </a>
              ))}
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenMyBookings();
                }}
                className="text-left font-editorial text-2xl text-[#181512] py-1 border-b border-[#181512]/8 tabular-nums"
              >
                My Bookings{bookingsCount > 0 ? ` (${bookingsCount})` : ''}
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenBooking();
                }}
                className="mt-2 w-full py-3.5 px-6 rounded-full bg-[#181512] text-[#FAF8F5] text-sm font-medium tracking-wide"
              >
                Book Appointment
              </button>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
