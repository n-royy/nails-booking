import { useRef, useState } from 'react';
import { ArrowRight, Calendar, ChevronDown, Sparkles, User } from 'lucide-react';
import { motion, useScroll, useTransform } from 'motion/react';
import { ARTISTS, IMAGES, SERVICES } from '../data/studioData';
import { BookingPrefill, ScheduleDay } from '../types/studio';
import { EditorialImage } from './EditorialImage';

interface HeroSectionProps {
  days: ScheduleDay[];
  onQuickBook: (prefill: BookingPrefill) => void;
}

export function HeroSection({ days, onQuickBook }: HeroSectionProps) {
  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const imageY = useTransform(scrollYProgress, [0, 1], ['0%', '10%']);
  const imageScale = useTransform(scrollYProgress, [0, 1], [1.02, 1.09]);

  const [selectedArtistId, setSelectedArtistId] = useState<string>('any');
  const [selectedServiceId, setSelectedServiceId] = useState<string>('svc-russian-dry');
  const [selectedDate, setSelectedDate] = useState<string>(days[0]?.isoDate || '');

  const bookableServices = SERVICES.filter((s) => !s.isAddOn);

  const handleQuickSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onQuickBook({
      artistId: selectedArtistId,
      serviceId: selectedServiceId,
      isoDate: selectedDate,
      initialStep: 3,
    });
  };

  return (
    <section
      id="top"
      ref={heroRef}
      className="relative pt-24 sm:pt-28 pb-16 lg:pb-24 overflow-hidden bg-[#FAF8F5]"
    >
      <div className="max-w-[1360px] mx-auto px-5 sm:px-8">
        {/* Split Editorial Hero Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          {/* Left Column: Kinetic Editorial Typography */}
          <div className="lg:col-span-5 flex flex-col justify-between py-2 lg:py-6">
            <div>
              <motion.p
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                className="text-xs tracking-[0.16em] text-[#96724D] font-medium mb-6"
              >
                SoHo, New York · Austin, Texas · Est. 2021
              </motion.p>

              <motion.h1
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
                className="font-editorial text-[clamp(2.75rem,4.6vw,4.5rem)] leading-[1.03] tracking-[-0.02em] text-[#181512] text-balance"
              >
                Sculpted Nail Artistry.{' '}
                <span className="italic font-normal text-[#96724D]">Hospital-Grade</span> Care.
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
                className="mt-6 text-[15px] sm:text-base leading-[1.7] text-[#5C544D] max-w-[44ch]"
              >
                An architectural nail sanctuary dedicated to Russian dry manicures, weightless Aprés
                Gel-X, and HEMA-free Japanese soft gels—delivered with sealed medical autoclave
                sterilization and quiet gallery stillness.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, delay: 0.24, ease: [0.16, 1, 0.3, 1] }}
                className="mt-8 flex flex-wrap items-center gap-5"
              >
                <button
                  type="button"
                  onClick={() => onQuickBook({ initialStep: 1 })}
                  className="group inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-[#181512] text-[#FAF8F5] text-sm font-medium tracking-[0.02em] hover:bg-[#B8926A] transition-colors duration-200 whitespace-nowrap shrink-0"
                >
                  <span>Reserve a Chair</span>
                  <ArrowRight className="w-4 h-4 stroke-[1.5] transition-transform duration-200 group-hover:translate-x-1" />
                </button>
                <a
                  href="#artists"
                  className="inline-flex items-center gap-2 py-2 text-sm font-medium text-[#181512] border-b border-[#181512]/30 hover:border-[#B8926A] hover:text-[#96724D] transition-colors whitespace-nowrap shrink-0"
                >
                  Explore Artist Lookbooks
                </a>
              </motion.div>
            </div>

            {/* Quiet Unboxed Studio Proof Strip */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.7, delay: 0.35 }}
              className="mt-10 pt-6 border-t border-[#181512]/10 grid grid-cols-3 gap-4"
            >
              <div>
                <p className="font-editorial text-2xl sm:text-3xl text-[#181512] tabular-nums">4.98</p>
                <p className="text-xs text-[#5C544D] mt-0.5">1,039 verified visits</p>
              </div>
              <div>
                <p className="font-editorial text-2xl sm:text-3xl text-[#181512] tabular-nums">100%</p>
                <p className="text-xs text-[#5C544D] mt-0.5">Autoclave sterilized</p>
              </div>
              <div>
                <p className="font-editorial text-2xl sm:text-3xl text-[#181512] tabular-nums">0%</p>
                <p className="text-xs text-[#5C544D] mt-0.5">HEMA &amp; harsh fumes</p>
              </div>
            </motion.div>
          </div>

          {/* Right Column: Parallax Editorial Hero Plate */}
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7 relative rounded-2xl overflow-hidden min-h-[360px] sm:min-h-[460px] lg:min-h-[540px] bg-[#ECE6DD]"
          >
            <motion.div style={{ y: imageY, scale: imageScale }} className="w-full h-full">
              <EditorialImage
                src={IMAGES.hero}
                alt="Sculpted sheer milky almond fingernails with brushed champagne gold linework resting on raw travertine stone"
                loading="eager"
                className="w-full h-full"
              />
            </motion.div>

            {/* Measured contrast scrim for editorial caption */}
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#181512]/55 via-transparent to-transparent" />
            <div className="absolute bottom-5 left-5 right-5 sm:bottom-7 sm:left-7 sm:right-7 flex items-end justify-between gap-4 text-[#FAF8F5]">
              <div>
                <p className="text-xs tracking-[0.12em] text-[#FAF8F5]/80">Lookbook No. 04 · Autumn Edition</p>
                <p className="font-editorial text-xl sm:text-2xl italic mt-0.5">
                  Brushed Champagne Architectural Linework
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  onQuickBook({
                    artistId: 'artist-chloe',
                    serviceId: 'svc-gelx-full',
                    addOnIds: ['addon-chrome'],
                    inspoNote: 'Lookbook No. 04 — Brushed Champagne Architectural Linework on sheer milky almond Gel-X',
                    initialStep: 3,
                  })
                }
                className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#FAF8F5]/18 backdrop-blur-md border border-[#FAF8F5]/30 text-xs font-medium text-[#FAF8F5] hover:bg-[#FAF8F5] hover:text-[#181512] transition-colors whitespace-nowrap shrink-0"
              >
                Book This Look
              </button>
            </div>
          </motion.div>
        </div>

        {/* Full-Width Floating Glassmorphic Quick Book Bar */}
        <motion.form
          onSubmit={handleQuickSubmit}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
          aria-label="Quick appointment reservation"
          className="mt-8 lg:mt-10 rounded-2xl bg-[#FAF8F5]/85 backdrop-blur-xl border border-[#181512]/12 shadow-[0_18px_48px_-24px_rgba(24,21,18,0.18)] p-4 sm:p-5"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-4 items-center">
            {/* Artist Select */}
            <div className="lg:col-span-3 relative">
              <label
                htmlFor="quick-artist"
                className="block text-[11px] font-medium tracking-[0.06em] text-[#5C544D] mb-1.5"
              >
                Nail Artist
              </label>
              <div className="relative">
                <User className="w-4 h-4 stroke-[1.5] text-[#96724D] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <select
                  id="quick-artist"
                  value={selectedArtistId}
                  onChange={(e) => setSelectedArtistId(e.target.value)}
                  className="w-full appearance-none rounded-xl bg-[#F2EDE7]/80 hover:bg-[#F2EDE7] border border-transparent focus:border-[#B8926A] focus:outline-none py-3 pl-10 pr-9 text-sm text-[#181512] transition-colors"
                >
                  <option value="any">First Available Artist</option>
                  {ARTISTS.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name} ({a.firstName === 'Jade' ? 'Spa & Ombré' : a.specialties[0]})
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-4 h-4 text-[#5C544D] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>

            {/* Service Select */}
            <div className="lg:col-span-4 relative">
              <label
                htmlFor="quick-service"
                className="block text-[11px] font-medium tracking-[0.06em] text-[#5C544D] mb-1.5"
              >
                Treatment
              </label>
              <div className="relative">
                <Sparkles className="w-4 h-4 stroke-[1.5] text-[#96724D] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <select
                  id="quick-service"
                  value={selectedServiceId}
                  onChange={(e) => setSelectedServiceId(e.target.value)}
                  className="w-full appearance-none rounded-xl bg-[#F2EDE7]/80 hover:bg-[#F2EDE7] border border-transparent focus:border-[#B8926A] focus:outline-none py-3 pl-10 pr-9 text-sm text-[#181512] transition-colors"
                >
                  {bookableServices.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} — ${s.price} ({s.durationMin} min)
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-4 h-4 text-[#5C544D] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>

            {/* Date Select */}
            <div className="lg:col-span-3 relative">
              <label
                htmlFor="quick-date"
                className="block text-[11px] font-medium tracking-[0.06em] text-[#5C544D] mb-1.5"
              >
                Preferred Day
              </label>
              <div className="relative">
                <Calendar className="w-4 h-4 stroke-[1.5] text-[#96724D] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <select
                  id="quick-date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="w-full appearance-none rounded-xl bg-[#F2EDE7]/80 hover:bg-[#F2EDE7] border border-transparent focus:border-[#B8926A] focus:outline-none py-3 pl-10 pr-9 text-sm text-[#181512] transition-colors tabular-nums"
                >
                  {days.map((d) => (
                    <option key={d.isoDate} value={d.isoDate}>
                      {d.relativeLabel} · {d.fullLabel}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-4 h-4 text-[#5C544D] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>

            {/* Submit CTA */}
            <div className="lg:col-span-2 self-end">
              <button
                type="submit"
                className="w-full py-3.5 px-5 rounded-xl bg-[#181512] hover:bg-[#B8926A] text-[#FAF8F5] text-sm font-medium tracking-[0.02em] transition-colors duration-200 whitespace-nowrap"
              >
                Check Times
              </button>
            </div>
          </div>
        </motion.form>
      </div>
    </section>
  );
}
