import { useEffect, useState } from 'react';
import { ArrowRight, Calendar, Clock, Instagram, Star, X, ZoomIn } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { Artist, BookingPrefill, PortfolioWork, ScheduleDay } from '../types/studio';
import { getNextAvailableSlot } from '../utils/calendar';
import { EditorialImage } from './EditorialImage';

interface PortfolioDrawerProps {
  artist: Artist | null;
  days: ScheduleDay[];
  bookedSlotKeys: Set<string>;
  onClose: () => void;
  onBookLook: (prefill: BookingPrefill) => void;
}

export function PortfolioDrawer({
  artist,
  days,
  bookedSlotKeys,
  onClose,
  onBookLook,
}: PortfolioDrawerProps) {
  const [selectedWork, setSelectedWork] = useState<PortfolioWork | null>(null);

  useEffect(() => {
    setSelectedWork(null);
  }, [artist?.id]);

  useEffect(() => {
    if (!artist) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (selectedWork) {
          setSelectedWork(null);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', handleKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKey);
      document.body.style.overflow = '';
    };
  }, [artist, selectedWork, onClose]);

  const nextOpening = artist ? getNextAvailableSlot(artist.id, days, bookedSlotKeys) : null;

  return (
    <AnimatePresence>
      {artist && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label={`${artist.name} Portfolio Lookbook`}
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#181512]/55 backdrop-blur-sm"
          />

          {/* Runway Lookbook Drawer */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.38, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-[820px] bg-[#FAF8F5] h-full overflow-y-auto editorial-scroll shadow-2xl flex flex-col"
          >
            {/* Sticky Top Bar */}
            <div className="sticky top-0 z-20 bg-[#FAF8F5]/92 backdrop-blur-md border-b border-[#181512]/10 px-6 sm:px-8 py-4 flex items-center justify-between gap-4">
              <div>
                <p className="text-[11px] tracking-[0.14em] text-[#96724D] font-medium">
                  Runway Lookbook Archive
                </p>
                <h2 className="font-editorial text-2xl text-[#181512] leading-tight">
                  {artist.name}
                </h2>
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onBookLook({
                      artistId: artist.id,
                      isoDate: nextOpening?.day.isoDate,
                      timeSlot: nextOpening?.timeSlot,
                      initialStep: 2,
                    });
                  }}
                  className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#181512] text-[#FAF8F5] text-xs font-medium hover:bg-[#B8926A] transition-colors whitespace-nowrap"
                >
                  Book with {artist.firstName}
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close artist portfolio"
                  className="w-10 h-10 rounded-full border border-[#181512]/15 flex items-center justify-center text-[#181512] hover:bg-[#F2EDE7] transition-colors"
                >
                  <X className="w-4 h-4 stroke-[1.5]" />
                </button>
              </div>
            </div>

            {/* Artist Profile Monograph Header */}
            <div className="px-6 sm:px-8 py-8 border-b border-[#181512]/10">
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-center">
                <div className="sm:col-span-4 aspect-[3/4] rounded-xl overflow-hidden bg-[#ECE6DD]">
                  <EditorialImage
                    src={artist.portrait}
                    alt={artist.name}
                    className="w-full h-full"
                  />
                </div>
                <div className="sm:col-span-8">
                  <p className="text-xs text-[#5C544D] tracking-[0.04em]">
                    {artist.role} · {artist.studioLocation}
                  </p>
                  <h3 className="font-editorial text-3xl sm:text-4xl text-[#181512] mt-1.5">
                    {artist.name}
                  </h3>

                  <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#5C544D] tabular-nums">
                    <span className="inline-flex items-center gap-1 text-[#181512] font-medium">
                      <Star className="w-3.5 h-3.5 fill-[#B8926A] text-[#B8926A]" />
                      {artist.rating.toFixed(2)} ({artist.reviewCount} reviews)
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{artist.yearsExperience} years experience</span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1 text-[#181512]">
                      <Instagram className="w-3.5 h-3.5 stroke-[1.5] text-[#96724D]" />
                      {artist.instagram}
                    </span>
                  </div>

                  <p className="mt-4 text-sm leading-[1.7] text-[#5C544D]">{artist.bio}</p>

                  <div className="mt-4 pt-4 border-t border-[#181512]/10 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-[11px] text-[#5C544D]">Signature discipline</p>
                      <p className="text-xs font-medium text-[#181512] mt-0.5">
                        {artist.signatureTechnique}
                      </p>
                    </div>
                    {nextOpening && (
                      <div className="text-left sm:text-right">
                        <p className="text-[11px] text-[#5C544D]">Earliest opening</p>
                        <p className="text-xs font-medium text-[#96724D] mt-0.5 tabular-nums">
                          {nextOpening.label}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Curated Masonry Lookbook Gallery */}
            <div className="px-6 sm:px-8 py-8">
              <div className="flex items-baseline justify-between gap-4 mb-6">
                <div>
                  <h4 className="font-editorial text-2xl text-[#181512]">Selected Works</h4>
                  <p className="text-xs text-[#5C544D] mt-0.5">
                    Select any look to inspect technique specs and reserve the exact treatment.
                  </p>
                </div>
                <span className="text-xs text-[#5C544D] tabular-nums">
                  {artist.portfolio.length} archived sets
                </span>
              </div>

              <div className="columns-1 sm:columns-2 gap-5 space-y-5">
                {artist.portfolio.map((work) => (
                  <motion.div
                    key={work.id}
                    whileHover={{ y: -2 }}
                    transition={{ duration: 0.2 }}
                    onClick={() => setSelectedWork(work)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedWork(work);
                      }
                    }}
                    className="group break-inside-avoid cursor-pointer rounded-xl overflow-hidden bg-[#F2EDE7] border border-[#181512]/8 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B8926A]"
                  >
                    <div className={`relative ${work.aspectClass} overflow-hidden`}>
                      <EditorialImage
                        src={work.image}
                        alt={work.title}
                        className="w-full h-full"
                        imgClassName="transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-[#181512]/0 group-hover:bg-[#181512]/25 transition-colors duration-200 flex items-center justify-center">
                        <span className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#FAF8F5]/95 text-[#181512] text-xs font-medium shadow-md">
                          <ZoomIn className="w-3.5 h-3.5 stroke-[1.5]" />
                          Inspect Look
                        </span>
                      </div>
                    </div>

                    <div className="p-4">
                      <p className="text-[11px] text-[#96724D] font-medium">
                        {work.collectionTag} · {work.durationMin} min · {work.priceRange}
                      </p>
                      <h5 className="font-editorial text-xl text-[#181512] mt-1">{work.title}</h5>
                      <p className="text-xs text-[#5C544D] mt-1 leading-relaxed">{work.technique}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* Verified Client Notes for Artist */}
            <div className="px-6 sm:px-8 py-8 bg-[#F2EDE7]/65 border-t border-[#181512]/8 mt-auto">
              <h4 className="font-editorial text-2xl text-[#181512] mb-5">Client Impressions</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                {artist.reviews.map((review) => (
                  <div
                    key={review.id}
                    className="p-5 rounded-xl bg-[#FAF8F5] border border-[#181512]/8"
                  >
                    <div className="flex items-center justify-between text-xs text-[#5C544D] mb-2.5">
                      <span>{review.service}</span>
                      <span>{review.dateLabel}</span>
                    </div>
                    <p className="text-sm leading-relaxed text-[#181512]">“{review.quote}”</p>
                    <p className="mt-3 text-xs text-[#5C544D]">
                      <span className="font-medium text-[#181512]">{review.clientName}</span> ·{' '}
                      {review.clientMeta}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>

          {/* High-Res Lightbox Zoom Modal */}
          <AnimatePresence>
            {selectedWork && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                onClick={() => setSelectedWork(null)}
                className="fixed inset-0 z-50 bg-[#181512]/82 backdrop-blur-md flex items-center justify-center p-4 sm:p-8"
              >
                <motion.div
                  initial={{ opacity: 0, scale: 0.94, y: 12 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: 8 }}
                  transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                  onClick={(e) => e.stopPropagation()}
                  className="w-full max-w-[920px] bg-[#FAF8F5] rounded-2xl overflow-hidden shadow-2xl grid grid-cols-1 md:grid-cols-12 max-h-[90vh]"
                >
                  {/* High-Res Photo */}
                  <div className="md:col-span-7 bg-[#181512] relative max-h-[45vh] md:max-h-[85vh]">
                    <EditorialImage
                      src={selectedWork.image}
                      alt={selectedWork.title}
                      className="w-full h-full"
                    />
                  </div>

                  {/* Specs & Direct Book CTA */}
                  <div className="md:col-span-5 p-6 sm:p-8 flex flex-col justify-between overflow-y-auto editorial-scroll">
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <p className="text-xs tracking-[0.12em] text-[#96724D] font-medium">
                          {selectedWork.collectionTag} · By {artist.name}
                        </p>
                        <button
                          type="button"
                          onClick={() => setSelectedWork(null)}
                          aria-label="Close look preview"
                          className="w-9 h-9 rounded-full border border-[#181512]/15 flex items-center justify-center text-[#181512] hover:bg-[#F2EDE7] transition-colors shrink-0"
                        >
                          <X className="w-4 h-4 stroke-[1.5]" />
                        </button>
                      </div>

                      <h3 className="font-editorial text-3xl text-[#181512] mt-2 leading-tight">
                        {selectedWork.title}
                      </h3>

                      <p className="mt-4 text-sm leading-relaxed text-[#5C544D]">
                        {selectedWork.notes}
                      </p>

                      <dl className="mt-6 space-y-3.5 pt-5 border-t border-[#181512]/10 text-sm">
                        <div>
                          <dt className="text-[11px] text-[#5C544D] tracking-[0.06em]">
                            Technique Used
                          </dt>
                          <dd className="text-[#181512] font-medium mt-0.5">
                            {selectedWork.technique}
                          </dd>
                        </div>
                        <div className="grid grid-cols-2 gap-4 pt-1">
                          <div>
                            <dt className="text-[11px] text-[#5C544D] tracking-[0.06em]">
                              Duration
                            </dt>
                            <dd className="text-[#181512] font-medium mt-0.5 inline-flex items-center gap-1.5 tabular-nums">
                              <Clock className="w-3.5 h-3.5 stroke-[1.5] text-[#96724D]" />
                              {selectedWork.durationMin} min
                            </dd>
                          </div>
                          <div>
                            <dt className="text-[11px] text-[#5C544D] tracking-[0.06em]">
                              Price Range
                            </dt>
                            <dd className="text-[#181512] font-medium mt-0.5 tabular-nums">
                              {selectedWork.priceRange}
                            </dd>
                          </div>
                        </div>
                      </dl>
                    </div>

                    <div className="mt-8 pt-5 border-t border-[#181512]/10">
                      {nextOpening && (
                        <p className="text-xs text-[#5C544D] mb-3 inline-flex items-center gap-1.5 tabular-nums">
                          <Calendar className="w-3.5 h-3.5 stroke-[1.5] text-[#96724D]" />
                          Next opening with {artist.firstName}:{' '}
                          <span className="text-[#181512] font-medium">{nextOpening.label}</span>
                        </p>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          const work = selectedWork;
                          setSelectedWork(null);
                          onClose();
                          onBookLook({
                            artistId: artist.id,
                            serviceId: work.matchedServiceId,
                            addOnIds: work.matchedAddOnIds,
                            isoDate: nextOpening?.day.isoDate,
                            inspoNote: `Exact Lookbook Request: "${work.title}" (${work.technique})`,
                            initialStep: 3,
                          });
                        }}
                        className="w-full py-3.5 px-5 rounded-full bg-[#181512] hover:bg-[#B8926A] text-[#FAF8F5] text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors"
                      >
                        <span>Book This Exact Look with {artist.firstName}</span>
                        <ArrowRight className="w-4 h-4 stroke-[1.5]" />
                      </button>
                    </div>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}
    </AnimatePresence>
  );
}
