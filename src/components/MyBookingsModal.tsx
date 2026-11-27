import { useEffect, useState } from 'react';
import { Calendar, Clock, Download, MapPin, Trash2, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { Booking } from '../types/studio';
import { downloadBookingICS } from '../utils/calendar';
import { EditorialImage } from './EditorialImage';

interface MyBookingsModalProps {
  isOpen: boolean;
  bookings: Booking[];
  onClose: () => void;
  onCancelBooking: (bookingId: string) => void;
  onStartNewBooking: () => void;
}

export function MyBookingsModal({
  isOpen,
  bookings,
  onClose,
  onCancelBooking,
  onStartNewBooking,
}: MyBookingsModalProps) {
  const [confirmCancelId, setConfirmCancelId] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) {
      setConfirmCancelId(null);
      return;
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label="My Bookings"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#181512]/55 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-[640px] max-h-[85vh] bg-[#FAF8F5] rounded-2xl overflow-hidden shadow-2xl flex flex-col"
          >
            {/* Header */}
            <div className="px-6 py-5 border-b border-[#181512]/10 flex items-center justify-between gap-4">
              <div>
                <p className="text-[11px] tracking-[0.14em] text-[#96724D] font-medium">
                  Saved Appointments
                </p>
                <h2 className="font-editorial text-2xl sm:text-3xl text-[#181512] leading-tight">
                  My Bookings
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close my bookings"
                className="w-10 h-10 rounded-full border border-[#181512]/15 flex items-center justify-center text-[#181512] hover:bg-[#F2EDE7] transition-colors"
              >
                <X className="w-4 h-4 stroke-[1.5]" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto editorial-scroll p-6">
              {bookings.length === 0 ? (
                <div className="py-12 text-center">
                  <p className="font-editorial text-2xl text-[#181512]">
                    No upcoming reservations yet
                  </p>
                  <p className="text-sm text-[#5C544D] mt-2 max-w-[38ch] mx-auto">
                    Reserve a chair from our Live Schedule or Artist Lookbooks and your digital
                    appointment passes will appear here.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onStartNewBooking();
                    }}
                    className="mt-6 px-6 py-3 rounded-full bg-[#181512] hover:bg-[#B8926A] text-[#FAF8F5] text-xs font-medium transition-colors"
                  >
                    Book Your First Visit
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {bookings.map((booking) => (
                    <div
                      key={booking.id}
                      className="rounded-xl bg-[#F2EDE7]/70 border border-[#181512]/10 p-5 space-y-4"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex items-center gap-3.5">
                          <div className="w-12 h-12 rounded-full overflow-hidden border border-[#181512]/10 shrink-0">
                            <EditorialImage
                              src={booking.artistPortrait}
                              alt={booking.artistName}
                              className="w-full h-full"
                            />
                          </div>
                          <div>
                            <p className="text-[11px] font-medium tracking-[0.1em] text-[#96724D] tabular-nums">
                              PASS {booking.referenceCode} · CONFIRMED
                            </p>
                            <h3 className="font-editorial text-2xl text-[#181512] leading-tight">
                              {booking.serviceName}
                            </h3>
                            <p className="text-xs text-[#5C544D]">with {booking.artistName}</p>
                          </div>
                        </div>
                        <div className="text-right tabular-nums shrink-0">
                          <p className="text-base font-semibold text-[#181512]">
                            ${booking.totalPrice}
                          </p>
                          <p className="text-[11px] text-[#5C544D]">
                            {booking.totalDurationMin} min
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-3 border-t border-[#181512]/8 text-xs text-[#181512] tabular-nums">
                        <span className="inline-flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 stroke-[1.5] text-[#96724D]" />
                          {booking.dateLabel}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 stroke-[1.5] text-[#96724D]" />
                          {booking.timeSlot}
                        </span>
                        <span className="inline-flex items-center gap-1.5 text-[#5C544D]">
                          <MapPin className="w-3.5 h-3.5 stroke-[1.5] text-[#96724D]" />
                          {booking.studioLocation}
                        </span>
                      </div>

                      {booking.addOns.length > 0 && (
                        <p className="text-xs text-[#5C544D]">
                          Add-ons: {booking.addOns.map((a) => a.name).join(' · ')}
                        </p>
                      )}

                      {booking.inspoNote && (
                        <p className="text-xs text-[#5C544D] italic">“{booking.inspoNote}”</p>
                      )}

                      <div className="pt-3 border-t border-[#181512]/8 flex flex-wrap items-center justify-between gap-3">
                        <button
                          type="button"
                          onClick={() => downloadBookingICS(booking)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#181512] hover:bg-[#B8926A] text-[#FAF8F5] text-xs font-medium transition-colors"
                        >
                          <Download className="w-3.5 h-3.5 stroke-[1.5]" />
                          Add to Calendar
                        </button>

                        {confirmCancelId === booking.id ? (
                          <div className="flex items-center gap-2">
                            <span className="text-xs text-[#5C544D]">Release slot?</span>
                            <button
                              type="button"
                              onClick={() => {
                                onCancelBooking(booking.id);
                                setConfirmCancelId(null);
                              }}
                              className="px-3 py-1.5 rounded-full bg-[#181512] text-[#FAF8F5] text-xs font-medium"
                            >
                              Yes, Cancel
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmCancelId(null)}
                              className="px-3 py-1.5 rounded-full border border-[#181512]/20 text-xs text-[#181512]"
                            >
                              Keep
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmCancelId(booking.id)}
                            className="inline-flex items-center gap-1.5 text-xs text-[#5C544D] hover:text-[#181512] transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5 stroke-[1.5]" />
                            Cancel Appointment
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
