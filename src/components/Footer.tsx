interface FooterProps {
  onOpenBooking: () => void;
  onOpenMyBookings: () => void;
}

export function Footer({ onOpenBooking, onOpenMyBookings }: FooterProps) {
  return (
    <footer className="bg-[#181512] text-[#FAF8F5] pt-16 pb-12 border-t border-[#FAF8F5]/10">
      <div className="max-w-[1360px] mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-[#FAF8F5]/12">
          <div className="md:col-span-5">
            <p className="font-editorial text-2xl sm:text-3xl tracking-[0.14em]">ATELIER VÉLOUR</p>
            <p className="mt-4 text-sm leading-relaxed text-[#FAF8F5]/70 max-w-[40ch]">
              Sculpted nail artistry and hospital-grade care. Dedicated to Russian dry manicures,
              Aprés Gel-X, and 100% HEMA-free Japanese soft gels.
            </p>
            <button
              type="button"
              onClick={onOpenBooking}
              className="mt-6 px-6 py-2.5 rounded-full bg-[#FAF8F5] text-[#181512] hover:bg-[#B8926A] hover:text-[#FAF8F5] text-xs font-medium tracking-wide transition-colors"
            >
              Book an Appointment
            </button>
          </div>

          <div className="md:col-span-2 space-y-2.5 text-sm">
            <p className="text-xs tracking-[0.12em] text-[#C9A99B] mb-3">Navigate</p>
            <a href="#artists" className="block text-[#FAF8F5]/75 hover:text-[#FAF8F5] transition-colors">
              Artists &amp; Lookbooks
            </a>
            <a href="#schedule" className="block text-[#FAF8F5]/75 hover:text-[#FAF8F5] transition-colors">
              Live Schedule
            </a>
            <a href="#services" className="block text-[#FAF8F5]/75 hover:text-[#FAF8F5] transition-colors">
              Services Menu
            </a>
            <a href="#studio" className="block text-[#FAF8F5]/75 hover:text-[#FAF8F5] transition-colors">
              Hygiene &amp; Studio
            </a>
            <button
              type="button"
              onClick={onOpenMyBookings}
              className="block text-[#FAF8F5]/75 hover:text-[#FAF8F5] transition-colors"
            >
              My Bookings
            </button>
          </div>

          <div className="md:col-span-3 space-y-3 text-sm text-[#FAF8F5]/75">
            <p className="text-xs tracking-[0.12em] text-[#C9A99B] mb-3">Studios</p>
            <div>
              <p className="text-[#FAF8F5] font-medium">SoHo, New York</p>
              <p className="text-xs mt-0.5">48 Mercer St, Fl 2, NY 10013</p>
              <p className="text-xs tabular-nums">(212) 555-0148</p>
            </div>
            <div>
              <p className="text-[#FAF8F5] font-medium">South Congress, Austin</p>
              <p className="text-xs mt-0.5">1412 S Congress Ave, TX 78704</p>
              <p className="text-xs tabular-nums">(512) 555-0182</p>
            </div>
          </div>

          <div className="md:col-span-2 space-y-2 text-xs text-[#FAF8F5]/75 tabular-nums">
            <p className="text-xs tracking-[0.12em] text-[#C9A99B] mb-3">Hours</p>
            <p>Tue – Fri: 10 AM – 8 PM</p>
            <p>Sat – Mon: 10 AM – 7 PM</p>
            <p className="pt-2 text-[#FAF8F5]/55">concierge@ateliervelour.com</p>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#FAF8F5]/55">
          <p>© {new Date().getFullYear()} Atelier Vélour — Nail Artistry &amp; Spa. All rights reserved.</p>
          <p>Class-B Autoclave Certified · 100% HEMA-Free Studio</p>
        </div>
      </div>
    </footer>
  );
}
