import { useState } from 'react';
import { ArrowUpRight, Calendar, Eye, Star } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { ARTISTS, SPECIALTY_FILTERS } from '../data/studioData';
import { Artist, BookingPrefill, ScheduleDay, SpecialtyFilter } from '../types/studio';
import { getNextAvailableSlot } from '../utils/calendar';
import { EditorialImage } from './EditorialImage';

interface ArtistsSectionProps {
  days: ScheduleDay[];
  bookedSlotKeys: Set<string>;
  onViewPortfolio: (artist: Artist) => void;
  onBookArtist: (prefill: BookingPrefill) => void;
}

export function ArtistsSection({
  days,
  bookedSlotKeys,
  onViewPortfolio,
  onBookArtist,
}: ArtistsSectionProps) {
  const [activeFilter, setActiveFilter] = useState<SpecialtyFilter>('All');

  const filteredArtists =
    activeFilter === 'All'
      ? ARTISTS
      : ARTISTS.filter((artist) => artist.specialties.includes(activeFilter));

  return (
    <section id="artists" className="py-20 lg:py-28 bg-[#FAF8F5] border-t border-[#181512]/8">
      <div className="max-w-[1360px] mx-auto px-5 sm:px-8">
        {/* Section Header + Specialty Filter Bar */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-12 lg:mb-16">
          <div className="max-w-2xl">
            <p className="text-xs tracking-[0.16em] text-[#96724D] font-medium mb-3">
              01. The Resident Roster
            </p>
            <h2 className="font-editorial text-[clamp(2.25rem,3.6vw,3.35rem)] leading-[1.06] tracking-[-0.015em] text-[#181512] text-balance">
              Meet the <span className="italic font-normal">Artists</span> &amp; Lookbooks
            </h2>
            <p className="mt-4 text-[15px] leading-[1.68] text-[#5C544D] max-w-[56ch]">
              Five senior specialists trained across Tokyo, Seoul, Riga, and New York. Inspect each
              artist’s curated archive and book any look directly into their chair.
            </p>
          </div>

          {/* Interactive Filter Controls */}
          <div
            role="tablist"
            aria-label="Filter artists by specialty"
            className="flex items-center gap-1.5 overflow-x-auto editorial-scroll pb-1"
          >
            {SPECIALTY_FILTERS.map((filter) => {
              const isActive = activeFilter === filter;
              return (
                <button
                  key={filter}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveFilter(filter)}
                  className={`relative px-4 py-2 text-[13px] font-medium rounded-full transition-colors whitespace-nowrap shrink-0 ${
                    isActive ? 'text-[#FAF8F5]' : 'text-[#5C544D] hover:text-[#181512]'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="artist-specialty-pill"
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                      className="absolute inset-0 rounded-full bg-[#181512]"
                    />
                  )}
                  <span className="relative z-10">{filter}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Living Portrait Grid */}
        <motion.div
          layout
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12"
        >
          <AnimatePresence mode="popLayout">
            {filteredArtists.map((artist, idx) => {
              const nextOpening = getNextAvailableSlot(artist.id, days, bookedSlotKeys);

              return (
                <motion.article
                  layout
                  key={artist.id}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  viewport={{ once: true, margin: '-40px' }}
                  transition={{
                    duration: 0.5,
                    delay: idx * 0.06,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className="group flex flex-col"
                >
                  {/* Living Portrait Frame */}
                  <div
                    onClick={() => onViewPortfolio(artist)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onViewPortfolio(artist);
                      }
                    }}
                    aria-label={`View ${artist.name}'s portfolio lookbook`}
                    className="relative aspect-[3/4] rounded-2xl overflow-hidden bg-[#ECE6DD] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#B8926A]"
                  >
                    <EditorialImage
                      src={artist.portrait}
                      alt={`${artist.name} — ${artist.role}`}
                      className="w-full h-full"
                      imgClassName="transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.045]"
                    />

                    {/* Subtle gradient scrim for hover reveal */}
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#181512]/72 via-[#181512]/12 to-transparent opacity-80 group-hover:opacity-95 transition-opacity duration-300" />

                    {/* Top subtle editorial index */}
                    <div className="absolute top-4 left-4 right-4 flex items-center justify-between text-[#FAF8F5]/90 text-xs">
                      <span className="tracking-[0.06em]">{artist.studioLocation}</span>
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        <Star className="w-3.5 h-3.5 fill-[#B8926A] text-[#B8926A]" />
                        {artist.rating.toFixed(2)} ({artist.reviewCount})
                      </span>
                    </div>

                    {/* Hover Lookbook Quick Preview Strip */}
                    <div className="absolute bottom-4 left-4 right-4 text-[#FAF8F5]">
                      <div className="flex items-center justify-between gap-2 mb-2.5">
                        <span className="text-xs tracking-[0.04em] text-[#FAF8F5]/90">
                          {nextOpening ? `Next open · ${nextOpening.label}` : 'Waitlist only this week'}
                        </span>
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-[#FAF8F5] opacity-90 group-hover:opacity-100 translate-y-0.5 group-hover:translate-y-0 transition-all duration-200">
                          <Eye className="w-3.5 h-3.5 stroke-[1.5]" />
                          <span>{artist.portfolio.length} looks</span>
                        </span>
                      </div>

                      {/* Mini lookbook thumbnails revealed smoothly on hover */}
                      <div className="grid grid-cols-4 gap-1.5 opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]">
                        {artist.portfolio.slice(0, 4).map((work) => (
                          <div
                            key={work.id}
                            className="aspect-square rounded-lg overflow-hidden border border-[#FAF8F5]/25 bg-[#181512]/30"
                          >
                            <EditorialImage
                              src={work.image}
                              alt={work.title}
                              className="w-full h-full"
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Artist Metadata — Clean Unboxed Typography */}
                  <div className="pt-5 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-baseline justify-between gap-3">
                        <h3 className="font-editorial text-[28px] leading-tight text-[#181512]">
                          {artist.name}
                        </h3>
                        <span className="text-xs text-[#5C544D] tabular-nums whitespace-nowrap shrink-0">
                          {artist.yearsExperience} yrs exp.
                        </span>
                      </div>

                      <p className="text-sm font-medium text-[#96724D] mt-1">{artist.role}</p>

                      {/* Unboxed specialty metadata with typographic separators */}
                      <p className="mt-2.5 text-xs text-[#5C544D] leading-relaxed">
                        {artist.specialties.join('  ·  ')}
                      </p>

                      <p className="mt-2 text-xs text-[#181512] font-medium tabular-nums">
                        {nextOpening
                          ? `Next available: ${nextOpening.label}`
                          : 'Next available: Next week'}
                      </p>
                    </div>

                    {/* Dual Actions */}
                    <div className="mt-5 pt-4 border-t border-[#181512]/10 flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => onViewPortfolio(artist)}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-full border border-[#181512]/20 text-[13px] font-medium text-[#181512] hover:border-[#181512] hover:bg-[#F2EDE7] transition-colors whitespace-nowrap"
                      >
                        <span>View Portfolio</span>
                        <ArrowUpRight className="w-3.5 h-3.5 stroke-[1.5]" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onBookArtist({
                            artistId: artist.id,
                            isoDate: nextOpening?.day.isoDate,
                            timeSlot: nextOpening?.timeSlot,
                            initialStep: 2,
                          })
                        }
                        className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-full bg-[#181512] text-[13px] font-medium text-[#FAF8F5] hover:bg-[#B8926A] transition-colors whitespace-nowrap"
                      >
                        <Calendar className="w-3.5 h-3.5 stroke-[1.5]" />
                        <span>Book with {artist.firstName}</span>
                      </button>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
}
