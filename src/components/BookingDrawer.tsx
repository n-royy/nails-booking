import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Check,
  Clock,
  Download,
  MapPin,
  Plus,
  Sparkles,
  UserCheck,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { ADD_ONS, ARTISTS, SERVICE_CATEGORIES, SERVICES } from '../data/studioData';
import { Artist, Booking, BookingPrefill, ScheduleDay } from '../types/studio';
import {
  downloadBookingICS,
  formatUSPhone,
  generateBookingReference,
  getNextAvailableSlot,
  makeSlotKey,
  STANDARD_TIME_SLOTS,
} from '../utils/calendar';
import { EditorialImage } from './EditorialImage';

interface BookingDrawerProps {
  isOpen: boolean;
  prefill: BookingPrefill | null;
  days: ScheduleDay[];
  bookedSlotKeys: Set<string>;
  onClose: () => void;
  onConfirmBooking: (booking: Booking) => void;
  onViewMyBookings: () => void;
}

const STEP_LABELS = ['Artist', 'Treatment', 'Date & Time', 'Details'] as const;

export function BookingDrawer({
  isOpen,
  prefill,
  days,
  bookedSlotKeys,
  onClose,
  onConfirmBooking,
  onViewMyBookings,
}: BookingDrawerProps) {
  const [step, setStep] = useState<1 | 2 | 3 | 4 | 5>(1);
  const [selectedArtistId, setSelectedArtistId] = useState<string>('any');
  const [selectedServiceId, setSelectedServiceId] = useState<string>('svc-russian-dry');
  const [selectedAddOnIds, setSelectedAddOnIds] = useState<string[]>([]);
  const [selectedIsoDate, setSelectedIsoDate] = useState<string>(days[0]?.isoDate || '');
  const [selectedTimeSlot, setSelectedTimeSlot] = useState<string>('');
  const [resolvedAnyArtistId, setResolvedAnyArtistId] = useState<string | null>(null);

  // Client Details
  const [clientName, setClientName] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [inspoNote, setInspoNote] = useState('');
  const [formError, setFormError] = useState('');

  // Confirmed Pass
  const [confirmedBooking, setConfirmedBooking] = useState<Booking | null>(null);

  const bookableServices = useMemo(() => SERVICES.filter((s) => !s.isAddOn), []);

  // Hydrate state when drawer opens with a prefill
  useEffect(() => {
    if (!isOpen) return;

    const artistId = prefill?.artistId || 'any';
    const serviceId = prefill?.serviceId || 'svc-russian-dry';
    const addOnIds = prefill?.addOnIds || [];
    const isoDate = prefill?.isoDate || days[0]?.isoDate || '';
    const timeSlot = prefill?.timeSlot || '';
    const note = prefill?.inspoNote || '';

    setSelectedArtistId(artistId);
    setSelectedServiceId(serviceId);
    setSelectedAddOnIds(addOnIds);
    setSelectedIsoDate(isoDate);
    setSelectedTimeSlot(timeSlot);
    setResolvedAnyArtistId(null);
    setInspoNote(note);
    setFormError('');
    setConfirmedBooking(null);
    setStep(prefill?.initialStep || 1);
  }, [isOpen, prefill, days]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose]);

  const selectedService =
    bookableServices.find((s) => s.id === selectedServiceId) || bookableServices[0];

  const selectedAddOns = useMemo(
    () => ADD_ONS.filter((a) => selectedAddOnIds.includes(a.id)),
    [selectedAddOnIds]
  );

  const totalPrice =
    selectedService.price + selectedAddOns.reduce((sum, a) => sum + a.price, 0);
  const totalDurationMin =
    selectedService.durationMin + selectedAddOns.reduce((sum, a) => sum + a.durationMin, 0);

  const activeDay = days.find((d) => d.isoDate === selectedIsoDate) || days[0];

  // Determine available artist(s) for any date/slot
  const getAvailableArtistsForSlot = (isoDate: string, slot: string): Artist[] => {
    return ARTISTS.filter((a) => !bookedSlotKeys.has(makeSlotKey(a.id, isoDate, slot)));
  };

  const effectiveArtist: Artist | null = useMemo(() => {
    if (selectedArtistId !== 'any') {
      return ARTISTS.find((a) => a.id === selectedArtistId) || ARTISTS[0];
    }
    if (resolvedAnyArtistId) {
      return ARTISTS.find((a) => a.id === resolvedAnyArtistId) || null;
    }
    if (selectedTimeSlot) {
      const candidates = getAvailableArtistsForSlot(selectedIsoDate, selectedTimeSlot);
      return candidates[0] || null;
    }
    return null;
  }, [selectedArtistId, resolvedAnyArtistId, selectedIsoDate, selectedTimeSlot, bookedSlotKeys]);

  // If current selectedTimeSlot becomes invalid when changing artist or date, clear it
  useEffect(() => {
    if (!selectedTimeSlot || step === 5) return;
    if (selectedArtistId === 'any') {
      const avail = getAvailableArtistsForSlot(selectedIsoDate, selectedTimeSlot);
      if (avail.length === 0) {
        setSelectedTimeSlot('');
        setResolvedAnyArtistId(null);
      } else if (!resolvedAnyArtistId || !avail.some((a) => a.id === resolvedAnyArtistId)) {
        setResolvedAnyArtistId(avail[0].id);
      }
    } else {
      if (bookedSlotKeys.has(makeSlotKey(selectedArtistId, selectedIsoDate, selectedTimeSlot))) {
        setSelectedTimeSlot('');
      }
    }
  }, [selectedArtistId, selectedIsoDate, bookedSlotKeys, selectedTimeSlot, resolvedAnyArtistId, step]);

  const toggleAddOn = (id: string) => {
    setSelectedAddOnIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    const trimmedName = clientName.trim();
    const digits = clientPhone.replace(/\D/g, '');
    const trimmedEmail = clientEmail.trim();

    if (trimmedName.length < 2) {
      setFormError('Please enter your full name.');
      return;
    }
    if (digits.length < 10) {
      setFormError('Please enter a valid 10-digit US phone number for SMS reminders.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setFormError('Please enter a valid email address for your digital pass.');
      return;
    }

    const finalArtist =
      effectiveArtist ||
      getAvailableArtistsForSlot(selectedIsoDate, selectedTimeSlot)[0] ||
      ARTISTS[0];

    if (!selectedTimeSlot || bookedSlotKeys.has(makeSlotKey(finalArtist.id, selectedIsoDate, selectedTimeSlot))) {
      setFormError('This time slot is no longer available. Please choose another open time.');
      setStep(3);
      return;
    }

    const newBooking: Booking = {
      id: `bk-${Date.now()}`,
      referenceCode: generateBookingReference(),
      artistId: finalArtist.id,
      artistName: finalArtist.name,
      artistRole: finalArtist.role,
      artistPortrait: finalArtist.portrait,
      serviceId: selectedService.id,
      serviceName: selectedService.name,
      servicePrice: selectedService.price,
      serviceDurationMin: selectedService.durationMin,
      addOns: selectedAddOns,
      totalPrice,
      totalDurationMin,
      isoDate: activeDay.isoDate,
      dateLabel: activeDay.fullLabel,
      timeSlot: selectedTimeSlot,
      clientName: trimmedName,
      clientPhone: formatUSPhone(clientPhone),
      clientEmail: trimmedEmail,
      inspoNote: inspoNote.trim(),
      studioLocation: finalArtist.studioLocation,
      createdAt: new Date().toISOString(),
    };

    onConfirmBooking(newBooking);
    setConfirmedBooking(newBooking);
    setStep(5);
  };

  const canProceedFromStep3 = Boolean(selectedTimeSlot);

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Book an appointment at Atelier Vélour"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#181512]/55 backdrop-blur-sm"
          />

          {/* Slide-Over Panel */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.36, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-[600px] bg-[#FAF8F5] h-full flex flex-col shadow-2xl"
          >
            {/* Header */}
            <div className="px-6 py-5 border-b border-[#181512]/10 flex items-center justify-between gap-4 shrink-0 bg-[#FAF8F5]">
              <div>
                <p className="text-[11px] tracking-[0.14em] text-[#96724D] font-medium">
                  {step === 5 ? 'Reservation Confirmed' : 'Private Chair Reservation'}
                </p>
                <h2 className="font-editorial text-2xl text-[#181512] leading-tight">
                  {step === 5 ? 'Your Appointment Pass' : 'ATELIER VÉLOUR'}
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close booking drawer"
                className="w-10 h-10 rounded-full border border-[#181512]/15 flex items-center justify-center text-[#181512] hover:bg-[#F2EDE7] transition-colors"
              >
                <X className="w-4 h-4 stroke-[1.5]" />
              </button>
            </div>

            {/* Stepper Progress Bar (Steps 1–4) */}
            {step < 5 && (
              <div className="px-6 py-3.5 border-b border-[#181512]/8 bg-[#F2EDE7]/45 shrink-0">
                <div className="grid grid-cols-4 gap-2">
                  {STEP_LABELS.map((label, idx) => {
                    const stepNum = (idx + 1) as 1 | 2 | 3 | 4;
                    const isCurrent = step === stepNum;
                    const isCompleted = step > stepNum;
                    const clickable = isCompleted || (stepNum === 3 && Boolean(selectedServiceId));

                    return (
                      <button
                        key={label}
                        type="button"
                        disabled={!clickable && !isCurrent}
                        onClick={() => {
                          if (stepNum <= step || (stepNum === 2) || (stepNum === 3)) {
                            setStep(stepNum);
                          }
                        }}
                        className="text-left group disabled:cursor-default"
                      >
                        <div className="h-[2px] w-full rounded-full overflow-hidden bg-[#181512]/12 mb-2">
                          <div
                            className={`h-full transition-all duration-300 ${
                              isCurrent || isCompleted ? 'w-full bg-[#B8926A]' : 'w-0'
                            }`}
                          />
                        </div>
                        <span
                          className={`text-[11px] font-medium block truncate ${
                            isCurrent
                              ? 'text-[#181512]'
                              : isCompleted
                              ? 'text-[#96724D]'
                              : 'text-[#5C544D]/70'
                          }`}
                        >
                          0{stepNum}. {label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Main Scrollable Step Content */}
            <div className="flex-1 overflow-y-auto editorial-scroll px-6 py-6">
              <AnimatePresence mode="wait">
                {/* STEP 1: CHOOSE ARTIST */}
                {step === 1 && (
                  <motion.div
                    key="step-1"
                    initial={{ opacity: 0, x: 14 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -14 }}
                    transition={{ duration: 0.22 }}
                    className="space-y-3.5"
                  >
                    <div className="mb-4">
                      <h3 className="font-editorial text-2xl text-[#181512]">
                        Select Your Nail Artist
                      </h3>
                      <p className="text-xs text-[#5C544D] mt-1">
                        Choose a specific specialist or let us match you with the earliest open chair.
                      </p>
                    </div>

                    {/* First Available Option */}
                    <button
                      type="button"
                      onClick={() => setSelectedArtistId('any')}
                      className={`w-full text-left p-4 rounded-xl border transition-all flex items-center justify-between gap-4 ${
                        selectedArtistId === 'any'
                          ? 'bg-[#F2EDE7] border-[#181512]'
                          : 'bg-[#FAF8F5] border-[#181512]/12 hover:border-[#B8926A]'
                      }`}
                    >
                      <div className="flex items-center gap-3.5">
                        <div className="w-12 h-12 rounded-full bg-[#181512] text-[#FAF8F5] flex items-center justify-center shrink-0">
                          <Sparkles className="w-5 h-5 stroke-[1.5]" />
                        </div>
                        <div>
                          <p className="font-medium text-sm text-[#181512]">First Available Artist</p>
                          <p className="text-xs text-[#5C544D] mt-0.5">
                            Maximum time-slot flexibility across all five resident specialists
                          </p>
                        </div>
                      </div>
                      <span
                        className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 ${
                          selectedArtistId === 'any'
                            ? 'bg-[#181512] border-[#181512] text-[#FAF8F5]'
                            : 'border-[#181512]/25'
                        }`}
                      >
                        {selectedArtistId === 'any' && <Check className="w-3 h-3 stroke-[2.2]" />}
                      </span>
                    </button>

                    {/* Individual Artists */}
                    {ARTISTS.map((artist) => {
                      const isSelected = selectedArtistId === artist.id;
                      const nextOpen = getNextAvailableSlot(artist.id, days, bookedSlotKeys);

                      return (
                        <button
                          key={artist.id}
                          type="button"
                          onClick={() => setSelectedArtistId(artist.id)}
                          className={`w-full text-left p-4 rounded-xl border transition-all flex items-center justify-between gap-4 ${
                            isSelected
                              ? 'bg-[#F2EDE7] border-[#181512]'
                              : 'bg-[#FAF8F5] border-[#181512]/12 hover:border-[#B8926A]'
                          }`}
                        >
                          <div className="flex items-center gap-3.5 min-w-0">
                            <div className="w-12 h-12 rounded-full overflow-hidden shrink-0 border border-[#181512]/10">
                              <EditorialImage
                                src={artist.portrait}
                                alt={artist.name}
                                className="w-full h-full"
                              />
                            </div>
                            <div className="min-w-0">
                              <p className="font-medium text-sm text-[#181512] truncate">
                                {artist.name}
                              </p>
                              <p className="text-xs text-[#5C544D] truncate mt-0.5">{artist.role}</p>
                              <p className="text-[11px] text-[#96724D] mt-1 tabular-nums">
                                {nextOpen ? `Next open: ${nextOpen.label}` : 'Limited availability'}
                              </p>
                            </div>
                          </div>
                          <span
                            className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 ${
                              isSelected
                                ? 'bg-[#181512] border-[#181512] text-[#FAF8F5]'
                                : 'border-[#181512]/25'
                            }`}
                          >
                            {isSelected && <Check className="w-3 h-3 stroke-[2.2]" />}
                          </span>
                        </button>
                      );
                    })}
                  </motion.div>
                )}

                {/* STEP 2: CHOOSE SERVICE & ADD-ONS */}
                {step === 2 && (
                  <motion.div
                    key="step-2"
                    initial={{ opacity: 0, x: 14 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -14 }}
                    transition={{ duration: 0.22 }}
                    className="space-y-6"
                  >
                    <div>
                      <h3 className="font-editorial text-2xl text-[#181512]">
                        Choose Base Treatment
                      </h3>
                      <p className="text-xs text-[#5C544D] mt-1">
                        Select your primary manicure, extension, or pedicure service.
                      </p>
                    </div>

                    <div className="space-y-5">
                      {SERVICE_CATEGORIES.filter((c) => c !== 'Add-Ons & Removals').map(
                        (category) => {
                          const items = bookableServices.filter((s) => s.category === category);
                          return (
                            <div key={category}>
                              <p className="text-[11px] font-medium tracking-[0.1em] text-[#96724D] mb-2.5">
                                {category}
                              </p>
                              <div className="space-y-2">
                                {items.map((service) => {
                                  const isSelected = selectedServiceId === service.id;
                                  return (
                                    <button
                                      key={service.id}
                                      type="button"
                                      onClick={() => setSelectedServiceId(service.id)}
                                      className={`w-full text-left p-3.5 rounded-xl border transition-all flex items-start justify-between gap-4 ${
                                        isSelected
                                          ? 'bg-[#F2EDE7] border-[#181512]'
                                          : 'bg-[#FAF8F5] border-[#181512]/10 hover:border-[#B8926A]'
                                      }`}
                                    >
                                      <div>
                                        <p className="text-sm font-medium text-[#181512]">
                                          {service.name}
                                        </p>
                                        <p className="text-xs text-[#5C544D] mt-0.5 line-clamp-2">
                                          {service.description}
                                        </p>
                                      </div>
                                      <div className="text-right shrink-0 tabular-nums">
                                        <p className="text-sm font-semibold text-[#181512]">
                                          ${service.price}
                                        </p>
                                        <p className="text-[11px] text-[#5C544D]">
                                          {service.durationMin} min
                                        </p>
                                      </div>
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          );
                        }
                      )}
                    </div>

                    {/* Optional Add-Ons */}
                    <div className="pt-5 border-t border-[#181512]/10">
                      <h4 className="font-editorial text-xl text-[#181512]">
                        Optional Enhancements &amp; Removals
                      </h4>
                      <p className="text-xs text-[#5C544D] mt-0.5 mb-3">
                        Add removals, chrome glaze, 3D sculpted accents, or paraffin hydration.
                      </p>

                      <div className="space-y-2">
                        {ADD_ONS.map((addon) => {
                          const isChecked = selectedAddOnIds.includes(addon.id);
                          return (
                            <button
                              key={addon.id}
                              type="button"
                              onClick={() => toggleAddOn(addon.id)}
                              className={`w-full text-left p-3.5 rounded-xl border transition-all flex items-center justify-between gap-3 ${
                                isChecked
                                  ? 'bg-[#F2EDE7] border-[#181512]'
                                  : 'bg-[#FAF8F5] border-[#181512]/10 hover:border-[#B8926A]'
                              }`}
                            >
                              <div className="flex items-center gap-3 min-w-0">
                                <span
                                  className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                                    isChecked
                                      ? 'bg-[#181512] border-[#181512] text-[#FAF8F5]'
                                      : 'border-[#181512]/25 text-[#5C544D]'
                                  }`}
                                >
                                  {isChecked ? (
                                    <Check className="w-3 h-3 stroke-[2.2]" />
                                  ) : (
                                    <Plus className="w-3 h-3 stroke-[1.75]" />
                                  )}
                                </span>
                                <div className="min-w-0">
                                  <p className="text-sm font-medium text-[#181512] truncate">
                                    {addon.name}
                                  </p>
                                  <p className="text-xs text-[#5C544D] truncate">
                                    {addon.description}
                                  </p>
                                </div>
                              </div>
                              <div className="text-right shrink-0 tabular-nums">
                                <p className="text-xs font-semibold text-[#181512]">
                                  +${addon.price}
                                </p>
                                <p className="text-[11px] text-[#5C544D]">+{addon.durationMin}m</p>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </motion.div>
                )}

                {/* STEP 3: PICK DATE & TIME */}
                {step === 3 && (
                  <motion.div
                    key="step-3"
                    initial={{ opacity: 0, x: 14 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -14 }}
                    transition={{ duration: 0.22 }}
                    className="space-y-6"
                  >
                    <div>
                      <h3 className="font-editorial text-2xl text-[#181512]">
                        Select Date &amp; Time
                      </h3>
                      <p className="text-xs text-[#5C544D] mt-1">
                        Showing live chair availability for{' '}
                        <span className="font-medium text-[#181512]">
                          {selectedArtistId === 'any'
                            ? 'First Available Artist'
                            : ARTISTS.find((a) => a.id === selectedArtistId)?.name}
                        </span>
                        .
                      </p>
                    </div>

                    {/* 7-day strip */}
                    <div className="grid grid-cols-4 sm:grid-cols-7 gap-2">
                      {days.map((day) => {
                        const isSelected = day.isoDate === selectedIsoDate;
                        const openCount = STANDARD_TIME_SLOTS.filter((slot) =>
                          selectedArtistId === 'any'
                            ? getAvailableArtistsForSlot(day.isoDate, slot).length > 0
                            : !bookedSlotKeys.has(makeSlotKey(selectedArtistId, day.isoDate, slot))
                        ).length;

                        return (
                          <button
                            key={day.isoDate}
                            type="button"
                            onClick={() => setSelectedIsoDate(day.isoDate)}
                            className={`p-2.5 rounded-xl border text-center transition-all ${
                              isSelected
                                ? 'bg-[#181512] text-[#FAF8F5] border-[#181512]'
                                : 'bg-[#FAF8F5] text-[#181512] border-[#181512]/12 hover:border-[#B8926A]'
                            }`}
                          >
                            <span
                              className={`block text-[10px] ${
                                isSelected ? 'text-[#C9A99B]' : 'text-[#5C544D]'
                              }`}
                            >
                              {day.weekdayShort}
                            </span>
                            <span className="block font-editorial text-xl leading-tight mt-0.5 tabular-nums">
                              {day.dayNumber}
                            </span>
                            <span
                              className={`block text-[10px] mt-0.5 tabular-nums ${
                                isSelected
                                  ? 'text-[#FAF8F5]/75'
                                  : openCount > 0
                                  ? 'text-[#96724D]'
                                  : 'text-[#5C544D]/50'
                              }`}
                            >
                              {openCount > 0 ? `${openCount} open` : 'Full'}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    {/* Available Time Slots */}
                    <div>
                      <p className="text-xs font-medium text-[#181512] mb-3">
                        {activeDay.fullLabel} · Eastern Time (EST)
                      </p>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                        {STANDARD_TIME_SLOTS.map((slot) => {
                          const availableArtists =
                            selectedArtistId === 'any'
                              ? getAvailableArtistsForSlot(activeDay.isoDate, slot)
                              : bookedSlotKeys.has(
                                  makeSlotKey(selectedArtistId, activeDay.isoDate, slot)
                                )
                              ? []
                              : [ARTISTS.find((a) => a.id === selectedArtistId)!];

                          const isAvailable = availableArtists.length > 0;
                          const isChosen = selectedTimeSlot === slot && isAvailable;

                          return (
                            <button
                              key={slot}
                              type="button"
                              disabled={!isAvailable}
                              onClick={() => {
                                setSelectedTimeSlot(slot);
                                if (selectedArtistId === 'any' && availableArtists[0]) {
                                  setResolvedAnyArtistId(availableArtists[0].id);
                                }
                              }}
                              className={`py-3 px-3 rounded-xl border text-center transition-all ${
                                !isAvailable
                                  ? 'bg-[#EFE9E1]/80 border-transparent text-[#5C544D]/55 cursor-not-allowed'
                                  : isChosen
                                  ? 'bg-[#181512] border-[#181512] text-[#FAF8F5]'
                                  : 'bg-[#FAF8F5] border-[#181512]/18 text-[#181512] hover:border-[#181512]'
                              }`}
                            >
                              <span
                                className={`block text-sm font-medium tabular-nums ${
                                  !isAvailable ? 'line-through' : ''
                                }`}
                              >
                                {slot}
                              </span>
                              <span
                                className={`block text-[10px] mt-0.5 ${
                                  !isAvailable
                                    ? 'text-[#5C544D]/55'
                                    : isChosen
                                    ? 'text-[#C9A99B]'
                                    : 'text-[#96724D]'
                                }`}
                              >
                                {!isAvailable
                                  ? 'Booked'
                                  : selectedArtistId === 'any'
                                  ? `${availableArtists[0].firstName} available`
                                  : 'Available'}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {selectedTimeSlot && effectiveArtist && (
                      <div className="p-4 rounded-xl bg-[#F2EDE7]/80 border border-[#181512]/10 flex items-center gap-3">
                        <UserCheck className="w-4 h-4 stroke-[1.5] text-[#96724D] shrink-0" />
                        <p className="text-xs text-[#181512] tabular-nums">
                          Reserved chair: <span className="font-semibold">{effectiveArtist.name}</span>{' '}
                          on <span className="font-semibold">{activeDay.fullLabel}</span> at{' '}
                          <span className="font-semibold">{selectedTimeSlot}</span>.
                        </p>
                      </div>
                    )}
                  </motion.div>
                )}

                {/* STEP 4: CLIENT DETAILS & CONFIRMATION FORM */}
                {step === 4 && (
                  <motion.form
                    id="booking-details-form"
                    onSubmit={handleConfirm}
                    key="step-4"
                    initial={{ opacity: 0, x: 14 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -14 }}
                    transition={{ duration: 0.22 }}
                    className="space-y-5"
                  >
                    <div>
                      <h3 className="font-editorial text-2xl text-[#181512]">
                        Guest Details &amp; Inspo Note
                      </h3>
                      <p className="text-xs text-[#5C544D] mt-1">
                        We send a single SMS reminder 24 hours prior. No deposit is charged today.
                      </p>
                    </div>

                    {/* Compact Reservation Summary */}
                    <div className="p-4 rounded-xl bg-[#F2EDE7]/75 border border-[#181512]/10 space-y-2 text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[#5C544D]">Artist</span>
                        <span className="font-medium text-[#181512]">
                          {effectiveArtist?.name || 'First Available'}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[#5C544D]">Date &amp; Time</span>
                        <span className="font-medium text-[#181512] tabular-nums">
                          {activeDay.fullLabel} · {selectedTimeSlot}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[#5C544D]">Treatment</span>
                        <span className="font-medium text-[#181512] text-right">
                          {selectedService.name}
                          {selectedAddOns.length > 0 ? ` + ${selectedAddOns.length} add-on(s)` : ''}
                        </span>
                      </div>
                    </div>

                    {formError && (
                      <div
                        role="alert"
                        className="p-3.5 rounded-xl bg-[#C9A99B]/20 border border-[#96724D]/40 text-xs text-[#181512]"
                      >
                        {formError}
                      </div>
                    )}

                    <div className="space-y-4">
                      <div>
                        <label
                          htmlFor="client-name"
                          className="block text-xs font-medium text-[#181512] mb-1.5"
                        >
                          Full Name
                        </label>
                        <input
                          id="client-name"
                          type="text"
                          required
                          placeholder="e.g. Camille Laurent"
                          value={clientName}
                          onChange={(e) => setClientName(e.target.value)}
                          className="w-full rounded-xl bg-[#FAF8F5] border border-[#181512]/18 focus:border-[#B8926A] focus:outline-none px-4 py-3 text-sm text-[#181512] placeholder:text-[#5C544D]/50"
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label
                            htmlFor="client-phone"
                            className="block text-xs font-medium text-[#181512] mb-1.5"
                          >
                            US Mobile (SMS Reminders)
                          </label>
                          <input
                            id="client-phone"
                            type="tel"
                            required
                            placeholder="(212) 555-0194"
                            value={clientPhone}
                            onChange={(e) => setClientPhone(formatUSPhone(e.target.value))}
                            className="w-full rounded-xl bg-[#FAF8F5] border border-[#181512]/18 focus:border-[#B8926A] focus:outline-none px-4 py-3 text-sm text-[#181512] placeholder:text-[#5C544D]/50 tabular-nums"
                          />
                        </div>

                        <div>
                          <label
                            htmlFor="client-email"
                            className="block text-xs font-medium text-[#181512] mb-1.5"
                          >
                            Email Address
                          </label>
                          <input
                            id="client-email"
                            type="email"
                            required
                            placeholder="camille@domain.com"
                            value={clientEmail}
                            onChange={(e) => setClientEmail(e.target.value)}
                            className="w-full rounded-xl bg-[#FAF8F5] border border-[#181512]/18 focus:border-[#B8926A] focus:outline-none px-4 py-3 text-sm text-[#181512] placeholder:text-[#5C544D]/50"
                          />
                        </div>
                      </div>

                      <div>
                        <label
                          htmlFor="client-inspo"
                          className="block text-xs font-medium text-[#181512] mb-1.5"
                        >
                          Nail Inspo Note <span className="text-[#5C544D] font-normal">(Optional)</span>
                        </label>
                        <textarea
                          id="client-inspo"
                          rows={3}
                          placeholder="Preferred shape (short oval, medium almond), sheer tint preferences, or allergen notes..."
                          value={inspoNote}
                          onChange={(e) => setInspoNote(e.target.value)}
                          className="w-full rounded-xl bg-[#FAF8F5] border border-[#181512]/18 focus:border-[#B8926A] focus:outline-none px-4 py-3 text-sm text-[#181512] placeholder:text-[#5C544D]/50 resize-none"
                        />
                      </div>
                    </div>
                  </motion.form>
                )}

                {/* STEP 5: DIGITAL APPOINTMENT PASS CONFIRMATION */}
                {step === 5 && confirmedBooking && (
                  <motion.div
                    key="step-5"
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                    className="space-y-6"
                  >
                    {/* Digital Pass Card */}
                    <div className="rounded-2xl overflow-hidden bg-[#181512] text-[#FAF8F5] shadow-xl">
                      <div className="p-6 sm:p-7 border-b border-[#FAF8F5]/14 flex items-center justify-between gap-4">
                        <div>
                          <p className="text-[11px] tracking-[0.16em] text-[#C9A99B]">
                            CONFIRMED DIGITAL PASS
                          </p>
                          <p className="font-editorial text-3xl mt-1 tracking-[0.04em] tabular-nums">
                            {confirmedBooking.referenceCode}
                          </p>
                        </div>
                        <div className="w-11 h-11 rounded-full bg-[#B8926A] text-[#181512] flex items-center justify-center shrink-0">
                          <Check className="w-5 h-5 stroke-[2]" />
                        </div>
                      </div>

                      <div className="p-6 sm:p-7 space-y-5">
                        <div className="flex items-center gap-4">
                          <div className="w-14 h-14 rounded-full overflow-hidden border border-[#FAF8F5]/20 shrink-0">
                            <EditorialImage
                              src={confirmedBooking.artistPortrait}
                              alt={confirmedBooking.artistName}
                              className="w-full h-full"
                            />
                          </div>
                          <div>
                            <p className="text-xs text-[#FAF8F5]/65">Your Specialist</p>
                            <p className="font-editorial text-2xl leading-tight">
                              {confirmedBooking.artistName}
                            </p>
                            <p className="text-xs text-[#C9A99B]">{confirmedBooking.artistRole}</p>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4 pt-4 border-t border-[#FAF8F5]/14 text-sm">
                          <div>
                            <p className="text-[11px] text-[#FAF8F5]/60 inline-flex items-center gap-1">
                              <Calendar className="w-3 h-3" /> Date
                            </p>
                            <p className="font-medium mt-0.5 tabular-nums">
                              {confirmedBooking.dateLabel}
                            </p>
                          </div>
                          <div>
                            <p className="text-[11px] text-[#FAF8F5]/60 inline-flex items-center gap-1">
                              <Clock className="w-3 h-3" /> Time &amp; Duration
                            </p>
                            <p className="font-medium mt-0.5 tabular-nums">
                              {confirmedBooking.timeSlot} ({confirmedBooking.totalDurationMin} min)
                            </p>
                          </div>
                        </div>

                        <div className="pt-4 border-t border-[#FAF8F5]/14 space-y-2 text-xs">
                          <div className="flex justify-between gap-2">
                            <span className="text-[#FAF8F5]/75">{confirmedBooking.serviceName}</span>
                            <span className="tabular-nums">${confirmedBooking.servicePrice}</span>
                          </div>
                          {confirmedBooking.addOns.map((addon) => (
                            <div key={addon.id} className="flex justify-between gap-2">
                              <span className="text-[#FAF8F5]/75">+ {addon.name}</span>
                              <span className="tabular-nums">${addon.price}</span>
                            </div>
                          ))}
                          <div className="flex justify-between gap-2 pt-2 border-t border-[#FAF8F5]/14 text-sm font-medium">
                            <span>Estimated Total</span>
                            <span className="tabular-nums">${confirmedBooking.totalPrice} USD</span>
                          </div>
                        </div>

                        {confirmedBooking.inspoNote && (
                          <div className="p-3.5 rounded-xl bg-[#FAF8F5]/8 text-xs text-[#FAF8F5]/85">
                            <span className="block text-[10px] tracking-[0.1em] text-[#C9A99B] mb-1">
                              INSPO NOTE
                            </span>
                            {confirmedBooking.inspoNote}
                          </div>
                        )}

                        <div className="pt-2 flex items-center gap-2 text-xs text-[#FAF8F5]/70">
                          <MapPin className="w-3.5 h-3.5 text-[#C9A99B] shrink-0" />
                          <span>
                            {confirmedBooking.studioLocation === 'Austin, TX'
                              ? '1412 S Congress Ave, Suite B, Austin, TX'
                              : '48 Mercer St, Floor 2, SoHo, New York, NY'}
                          </span>
                        </div>
                      </div>
                    </div>

                    <p className="text-xs text-[#5C544D] leading-relaxed">
                      A confirmation copy has been prepared for{' '}
                      <span className="text-[#181512] font-medium">{confirmedBooking.clientEmail}</span>{' '}
                      and your time slot is now locked on the Live Schedule.
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => downloadBookingICS(confirmedBooking)}
                        className="py-3 px-4 rounded-full bg-[#181512] hover:bg-[#B8926A] text-[#FAF8F5] text-xs font-medium inline-flex items-center justify-center gap-2 transition-colors"
                      >
                        <Download className="w-3.5 h-3.5 stroke-[1.75]" />
                        <span>Add to Calendar (.ics)</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onViewMyBookings();
                        }}
                        className="py-3 px-4 rounded-full border border-[#181512]/20 hover:bg-[#F2EDE7] text-[#181512] text-xs font-medium transition-colors"
                      >
                        View My Bookings
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Sticky Bottom Bar with Dynamic Total & Step Navigation (Steps 1–4) */}
            {step < 5 && (
              <div className="px-6 py-4 border-t border-[#181512]/10 bg-[#FAF8F5] shrink-0">
                <div className="flex items-center justify-between gap-4 mb-3.5">
                  <div>
                    <p className="text-[11px] text-[#5C544D] tabular-nums">
                      {selectedService.name}
                      {selectedAddOns.length > 0 ? ` · +${selectedAddOns.length} add-on` : ''}
                    </p>
                    <p className="text-base font-semibold text-[#181512] tabular-nums">
                      ${totalPrice} USD{' '}
                      <span className="text-xs font-normal text-[#5C544D]">
                        · {totalDurationMin} min
                      </span>
                    </p>
                  </div>
                  {selectedTimeSlot && (
                    <span className="text-xs text-[#96724D] font-medium tabular-nums text-right">
                      {activeDay.relativeLabel}, {selectedTimeSlot}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-3">
                  {step > 1 && (
                    <button
                      type="button"
                      onClick={() => setStep((s) => (s - 1) as 1 | 2 | 3 | 4)}
                      className="px-4 py-3 rounded-full border border-[#181512]/20 text-xs font-medium text-[#181512] hover:bg-[#F2EDE7] inline-flex items-center gap-1.5 transition-colors"
                    >
                      <ArrowLeft className="w-3.5 h-3.5 stroke-[1.75]" />
                      Back
                    </button>
                  )}

                  {step < 4 ? (
                    <button
                      type="button"
                      disabled={step === 3 && !canProceedFromStep3}
                      onClick={() => setStep((s) => (s + 1) as 1 | 2 | 3 | 4)}
                      className="flex-1 py-3.5 px-5 rounded-full bg-[#181512] hover:bg-[#B8926A] disabled:bg-[#181512]/30 disabled:cursor-not-allowed text-[#FAF8F5] text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors"
                    >
                      <span>
                        {step === 1
                          ? 'Continue to Treatments'
                          : step === 2
                          ? 'Choose Date & Time'
                          : 'Continue to Guest Details'}
                      </span>
                      <ArrowRight className="w-4 h-4 stroke-[1.5]" />
                    </button>
                  ) : (
                    <button
                      type="submit"
                      form="booking-details-form"
                      className="flex-1 py-3.5 px-5 rounded-full bg-[#181512] hover:bg-[#B8926A] text-[#FAF8F5] text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors"
                    >
                      <span>Confirm Reservation · ${totalPrice}</span>
                      <Check className="w-4 h-4 stroke-[1.75]" />
                    </button>
                  )}
                </div>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
