import { useState } from 'react';
import { ArrowUpRight, Clock } from 'lucide-react';
import { motion } from 'motion/react';
import { ARTISTS } from '../data/studioData';
import { BookingPrefill, ScheduleDay } from '../types/studio';
import { makeSlotKey, STANDARD_TIME_SLOTS } from '../utils/calendar';
import { EditorialImage } from './EditorialImage';

interface LiveScheduleSectionProps {
  days: ScheduleDay[];
  bookedSlotKeys: Set<string>;
  onSelectSlot: (prefill: BookingPrefill) => void;
}

export function LiveScheduleSection({
  days,
  bookedSlotKeys,
  onSelectSlot,
}: LiveScheduleSectionProps) {
  const [selectedDayIndex, setSelectedDayIndex] = useState(0);
  const activeDay = days[selectedDayIndex] || days[0];

  const getOpenCountForDay = (isoDate: string) => {
    let count = 0;
    for (const artist of ARTISTS) {
      for (const slot of STANDARD_TIME_SLOTS) {
        if (!bookedSlotKeys.has(makeSlotKey(artist.id, isoDate, slot))) {
          count++;
        }
      }
    }
    return count;
  };

  return (
    <section id="schedule" className="py-20 lg:py-28 bg-[#F2EDE7]/70 border-t border-[#181512]/8">
      <div className="max-w-[1360px] mx-auto px-5 sm:px-8">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <p className="text-xs tracking-[0.16em] text-[#96724D] font-medium mb-3">
              02. Real-Time Chair Matrix
            </p>
            <h2 className="font-editorial text-[clamp(2.25rem,3.6vw,3.35rem)] leading-[1.06] tracking-[-0.015em] text-[#181512] text-balance">
              Live Artist <span className="italic font-normal">Schedules</span>
            </h2>
            <p className="mt-4 text-[15px] leading-[1.68] text-[#5C544D] max-w-[56ch]">
              Browse real-time availability across the next seven days. Select any open time slot to
              lock in your artist, date, and chair immediately.
            </p>
          </div>

          {/* Legend — Explicit Text & Surface Contrast (No Hue-Only Signaling) */}
          <div className="flex items-center gap-6 text-xs text-[#5C544D] shrink-0">
            <div className="flex items-center gap-2">
              <span className="inline-block w-3.5 h-3.5 rounded bg-[#FAF8F5] border border-[#181512]/30" />
              <span>Available to book</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="inline-block w-3.5 h-3.5 rounded bg-[#E7E0D7] border border-transparent" />
              <span className="line-through">Booked</span>
            </div>
          </div>
        </div>

        {/* 7-Day Date Selector Strip */}
        <div
          role="tablist"
          aria-label="Select schedule day"
          className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5 mb-8"
        >
          {days.map((day, index) => {
            const isActive = index === selectedDayIndex;
            const openCount = getOpenCountForDay(day.isoDate);

            return (
              <button
                key={day.isoDate}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setSelectedDayIndex(index)}
                className={`relative text-left rounded-xl px-4 py-3.5 transition-all duration-200 border ${
                  isActive
                    ? 'bg-[#181512] text-[#FAF8F5] border-[#181512] shadow-sm'
                    : 'bg-[#FAF8F5] text-[#181512] border-[#181512]/10 hover:border-[#B8926A]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`text-[11px] font-medium tracking-[0.04em] ${
                      isActive ? 'text-[#C9A99B]' : 'text-[#96724D]'
                    }`}
                  >
                    {day.relativeLabel}
                  </span>
                  <span
                    className={`text-[11px] tabular-nums ${
                      isActive ? 'text-[#FAF8F5]/75' : 'text-[#5C544D]'
                    }`}
                  >
                    {openCount} open
                  </span>
                </div>
                <p className="font-editorial text-2xl mt-1 leading-none tabular-nums">
                  {day.monthShort} {day.dayNumber}
                </p>
              </button>
            );
          })}
        </div>

        {/* Side-by-Side Artist Timeline Matrix */}
        <div className="rounded-2xl bg-[#FAF8F5] border border-[#181512]/10 overflow-hidden">
          {/* Matrix Header Row */}
          <div className="hidden lg:grid lg:grid-cols-12 items-center px-6 py-3.5 border-b border-[#181512]/10 bg-[#F2EDE7]/45 text-[11px] font-medium tracking-[0.08em] text-[#5C544D]">
            <div className="col-span-4">Artist &amp; Specialty</div>
            <div className="col-span-8 flex items-center justify-between">
              <span>{activeDay.fullLabel} · All Times Eastern (EST)</span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 stroke-[1.5]" />
                Click any open time to reserve
              </span>
            </div>
          </div>

          <div className="divide-y divide-[#181512]/8">
            {ARTISTS.map((artist) => {
              const openSlotsForArtist = STANDARD_TIME_SLOTS.filter(
                (slot) => !bookedSlotKeys.has(makeSlotKey(artist.id, activeDay.isoDate, slot))
              );

              return (
                <motion.div
                  key={`${artist.id}-${activeDay.isoDate}`}
                  initial={{ opacity: 0.7 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.25 }}
                  className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-center p-5 sm:p-6 hover:bg-[#F2EDE7]/30 transition-colors"
                >
                  {/* Artist Identity */}
                  <div className="lg:col-span-4 flex items-center gap-4">
                    <div className="w-14 h-14 rounded-full overflow-hidden shrink-0 border border-[#181512]/10">
                      <EditorialImage
                        src={artist.portrait}
                        alt={artist.name}
                        className="w-full h-full"
                      />
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-editorial text-2xl text-[#181512] leading-tight truncate">
                        {artist.name}
                      </h3>
                      <p className="text-xs text-[#5C544D] truncate mt-0.5">{artist.role}</p>
                      <p className="text-[11px] text-[#96724D] mt-1 tabular-nums">
                        {openSlotsForArtist.length > 0
                          ? `${openSlotsForArtist.length} openings on ${activeDay.relativeLabel}`
                          : `Fully booked on ${activeDay.relativeLabel}`}
                      </p>
                    </div>
                  </div>

                  {/* Time Slots Grid */}
                  <div className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-2.5">
                    {STANDARD_TIME_SLOTS.map((slot) => {
                      const isBooked = bookedSlotKeys.has(
                        makeSlotKey(artist.id, activeDay.isoDate, slot)
                      );

                      if (isBooked) {
                        return (
                          <div
                            key={slot}
                            aria-label={`${artist.name} at ${slot} is booked`}
                            className="py-2.5 px-3 rounded-xl bg-[#EFE9E1]/80 text-[#5C544D]/60 text-center border border-transparent select-none"
                          >
                            <span className="block text-xs font-medium line-through tabular-nums">
                              {slot}
                            </span>
                            <span className="block text-[10px] mt-0.5">Booked</span>
                          </div>
                        );
                      }

                      return (
                        <button
                          key={slot}
                          type="button"
                          onClick={() =>
                            onSelectSlot({
                              artistId: artist.id,
                              isoDate: activeDay.isoDate,
                              timeSlot: slot,
                              initialStep: 2,
                            })
                          }
                          className="group py-2.5 px-3 rounded-xl bg-[#FAF8F5] border border-[#181512]/18 hover:border-[#181512] hover:bg-[#181512] text-[#181512] hover:text-[#FAF8F5] transition-all duration-150 text-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B8926A]"
                        >
                          <span className="block text-xs font-semibold tabular-nums whitespace-nowrap">
                            {slot}
                          </span>
                          <span className="mt-0.5 inline-flex items-center justify-center gap-0.5 text-[10px] text-[#96724D] group-hover:text-[#C9A99B]">
                            Reserve
                            <ArrowUpRight className="w-2.5 h-2.5 stroke-[1.75]" />
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
