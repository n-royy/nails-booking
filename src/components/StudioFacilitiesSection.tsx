import { useState } from 'react';
import { ArrowRight, Clock, Coffee, Droplets, MapPin, ShieldCheck, Sparkles } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { FEATURED_TESTIMONIALS, IMAGES, STUDIO_GALLERY } from '../data/studioData';
import { BookingPrefill } from '../types/studio';
import { EditorialImage } from './EditorialImage';

interface StudioFacilitiesSectionProps {
  onBookPrivateSuite: (prefill: BookingPrefill) => void;
}

export function StudioFacilitiesSection({ onBookPrivateSuite }: StudioFacilitiesSectionProps) {
  const [activeGalleryIdx, setActiveGalleryIdx] = useState(0);
  const currentGallery = STUDIO_GALLERY[activeGalleryIdx] || STUDIO_GALLERY[0];

  return (
    <section id="studio" className="py-20 lg:py-28 bg-[#F2EDE7]/75 border-t border-[#181512]/8">
      <div className="max-w-[1360px] mx-auto px-5 sm:px-8">
        {/* Section Header */}
        <div className="max-w-2xl mb-14">
          <p className="text-xs tracking-[0.16em] text-[#96724D] font-medium mb-3">
            04. Hygiene, Craft &amp; Atmosphere
          </p>
          <h2 className="font-editorial text-[clamp(2.25rem,3.6vw,3.35rem)] leading-[1.06] tracking-[-0.015em] text-[#181512] text-balance">
            Clinical Standards Inside a <span className="italic font-normal">Sunlit</span> Gallery
          </h2>
          <p className="mt-4 text-[15px] leading-[1.68] text-[#5C544D] max-w-[58ch]">
            We designed Atelier Vélour around the four details discerning nail clients refuse to
            compromise on: hospital-grade sterilization, pipeless stone basins, HEMA-free Japanese
            chemistry, and unhurried hospitality.
          </p>
        </div>

        {/* Editorial Bento Grid — Card Story */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Bento 1: Hospital-Grade Sterilization (Wide Feature) */}
          <motion.article
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7 rounded-2xl overflow-hidden bg-[#FAF8F5] border border-[#181512]/10 grid grid-cols-1 sm:grid-cols-12"
          >
            <div className="sm:col-span-6 min-h-[260px]">
              <EditorialImage
                src={IMAGES.studio.sterilization}
                alt="Sealed medical autoclave sterilization pouches and stainless Russian manicure tools on travertine"
                className="w-full h-full"
              />
            </div>
            <div className="sm:col-span-6 p-6 sm:p-8 flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 rounded-full bg-[#F2EDE7] flex items-center justify-center text-[#96724D] mb-5">
                  <ShieldCheck className="w-5 h-5 stroke-[1.5]" />
                </div>
                <p className="text-[11px] tracking-[0.12em] text-[#96724D] font-medium">
                  Class-B Steam Autoclave · 273°F
                </p>
                <h3 className="font-editorial text-2xl sm:text-3xl text-[#181512] mt-1.5 leading-snug">
                  Hospital-Grade Sterilization
                </h3>
                <p className="mt-3 text-sm leading-[1.68] text-[#5C544D]">
                  Every stainless steel nipper and diamond e-file bit is ultrasonically scrubbed,
                  sealed in an indicator-verified autoclave pouch, and opened fresh in front of you.
                  All files, buffers, and orangewood sticks are strictly single-use.
                </p>
              </div>
              <p className="mt-6 pt-4 border-t border-[#181512]/10 text-xs text-[#181512] font-medium">
                100% single-use abrasives · Spore-tested weekly
              </p>
            </div>
          </motion.article>

          {/* Bento 2: Pipeless Spa Chairs */}
          <motion.article
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ duration: 0.55, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5 rounded-2xl overflow-hidden bg-[#FAF8F5] border border-[#181512]/10 flex flex-col"
          >
            <div className="aspect-[16/10] w-full">
              <EditorialImage
                src={IMAGES.studio.pedicure}
                alt="Pipeless sculpted travertine pedicure soaking basin with floating white blossoms"
                className="w-full h-full"
              />
            </div>
            <div className="p-6 sm:p-8 flex-1 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 text-xs text-[#96724D] font-medium">
                  <Droplets className="w-4 h-4 stroke-[1.5]" />
                  <span>Zero-Jet Architecture</span>
                </div>
                <h3 className="font-editorial text-2xl sm:text-3xl text-[#181512] mt-2 leading-snug">
                  Pipeless Stone Spa Chairs
                </h3>
                <p className="mt-2.5 text-sm leading-[1.68] text-[#5C544D]">
                  Conventional whirlpool jets trap biofilm inside hidden plumbing. Our custom-honed
                  pipeless travertine basins are sanitized completely between guests and paired with
                  quiet ergonomic massage seating.
                </p>
              </div>
            </div>
          </motion.article>

          {/* Bento 3: Non-Toxic HEMA-Free Formulas */}
          <motion.article
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ duration: 0.55, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-4 rounded-2xl bg-[#181512] text-[#FAF8F5] p-7 sm:p-8 flex flex-col justify-between"
          >
            <div>
              <div className="w-10 h-10 rounded-full bg-[#FAF8F5]/10 flex items-center justify-center text-[#C9A99B] mb-6">
                <Sparkles className="w-5 h-5 stroke-[1.5]" />
              </div>
              <p className="text-[11px] tracking-[0.12em] text-[#C9A99B] font-medium">
                Kokoist · Leafgel · Bio Seaweed
              </p>
              <h3 className="font-editorial text-3xl mt-2 leading-snug">
                Non-Toxic, 100% HEMA-Free Formulas
              </h3>
              <p className="mt-3.5 text-sm leading-[1.7] text-[#FAF8F5]/78">
                We stock exclusively cosmetic-grade Japanese and Korean soft gels free of HEMA,
                TPO, formaldehyde, and MMA monomer—protecting sensitive skin and keeping our studio
                completely odor-free.
              </p>
            </div>

            <div className="mt-8 pt-5 border-t border-[#FAF8F5]/14 grid grid-cols-2 gap-4 text-xs">
              <div>
                <p className="font-editorial text-2xl text-[#FAF8F5] tabular-nums">10-Free</p>
                <p className="text-[#FAF8F5]/65 mt-0.5">Cruelty-free lacquers</p>
              </div>
              <div>
                <p className="font-editorial text-2xl text-[#FAF8F5] tabular-nums">HEPA-13</p>
                <p className="text-[#FAF8F5]/65 mt-0.5">Medical dust extraction</p>
              </div>
            </div>
          </motion.article>

          {/* Bento 4: Complimentary Lounge Bar */}
          <motion.article
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-40px' }}
            transition={{ duration: 0.55, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-8 rounded-2xl overflow-hidden bg-[#FAF8F5] border border-[#181512]/10 grid grid-cols-1 sm:grid-cols-12"
          >
            <div className="sm:col-span-6 p-7 sm:p-8 flex flex-col justify-between order-2 sm:order-1">
              <div>
                <div className="flex items-center gap-2 text-xs text-[#96724D] font-medium">
                  <Coffee className="w-4 h-4 stroke-[1.5]" />
                  <span>Complimentary with Every Visit</span>
                </div>
                <h3 className="font-editorial text-2xl sm:text-3xl text-[#181512] mt-2 leading-snug">
                  The Matcha, Espresso &amp; Rosé Bar
                </h3>
                <p className="mt-3 text-sm leading-[1.68] text-[#5C544D]">
                  Arrive ten minutes early to unwind. We whisk single-origin Uji ceremonial matcha
                  over oat milk, pull La Marzocco espresso, steep organic chamomile infusions, and
                  pour chilled Provence sparkling rosé.
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-[#181512]/10 text-xs text-[#5C544D]">
                Ceremonial Matcha · Oat Cortado · Sparkling Rosé · Hibiscus Tea
              </div>
            </div>
            <div className="sm:col-span-6 min-h-[250px] order-1 sm:order-2">
              <EditorialImage
                src={IMAGES.studio.lounge}
                alt="Ceremonial iced matcha latte, sparkling rosé coupe, and espresso on fluted travertine"
                className="w-full h-full"
              />
            </div>
          </motion.article>
        </div>

        {/* Interactive Interior Gallery & Private VIP Suite + Studio Info */}
        <div className="mt-10 rounded-2xl bg-[#FAF8F5] border border-[#181512]/10 overflow-hidden grid grid-cols-1 lg:grid-cols-12">
          {/* Interactive Gallery Showcase */}
          <div className="lg:col-span-7 relative min-h-[340px] sm:min-h-[420px] bg-[#ECE6DD]">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentGallery.id}
                initial={{ opacity: 0.4, scale: 1.01 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0.4 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                className="w-full h-full"
              >
                <EditorialImage
                  src={currentGallery.image}
                  alt={currentGallery.title}
                  className="w-full h-full"
                />
              </motion.div>
            </AnimatePresence>

            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#181512]/72 via-transparent to-transparent" />
            <div className="absolute bottom-5 left-5 right-5 sm:bottom-7 sm:left-7 sm:right-7 text-[#FAF8F5]">
              <p className="text-xs tracking-[0.1em] text-[#FAF8F5]/80">{currentGallery.caption}</p>
              <p className="font-editorial text-2xl sm:text-3xl mt-0.5">{currentGallery.title}</p>
              <p className="text-xs sm:text-sm text-[#FAF8F5]/85 mt-1 max-w-[52ch]">
                {currentGallery.detail}
              </p>

              {/* Gallery Switcher Controls */}
              <div className="mt-4 flex flex-wrap gap-2">
                {STUDIO_GALLERY.map((item, idx) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveGalleryIdx(idx)}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors whitespace-nowrap ${
                      idx === activeGalleryIdx
                        ? 'bg-[#FAF8F5] text-[#181512]'
                        : 'bg-[#181512]/45 text-[#FAF8F5] hover:bg-[#181512]/70 backdrop-blur-sm'
                    }`}
                  >
                    {item.title.split(' ')[0]} {item.title.split(' ')[1]}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Private VIP Suite & Locations */}
          <div className="lg:col-span-5 p-7 sm:p-9 flex flex-col justify-between">
            <div>
              <p className="text-xs tracking-[0.14em] text-[#96724D] font-medium">
                Private VIP Suite &amp; Locations
              </p>
              <h3 className="font-editorial text-3xl text-[#181512] mt-2 leading-tight">
                Visit Our Sunlit Ateliers
              </h3>
              <p className="mt-3 text-sm leading-[1.68] text-[#5C544D]">
                Hosting a bridal morning, editorial shoot, or quiet celebration? Our acoustically
                private VIP Suite seats up to six guests with dedicated artists and curated
                champagne service.
              </p>

              <div className="mt-6 space-y-5 pt-5 border-t border-[#181512]/10 text-sm">
                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 stroke-[1.5] text-[#96724D] mt-1 shrink-0" />
                  <div>
                    <p className="font-medium text-[#181512]">SoHo Flagship · New York</p>
                    <p className="text-xs text-[#5C544D] mt-0.5">
                      48 Mercer St, Floor 2, New York, NY 10013 · Steps from N/Q/R/W Canal St &amp;
                      garage parking on Broome St.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 stroke-[1.5] text-[#96724D] mt-1 shrink-0" />
                  <div>
                    <p className="font-medium text-[#181512]">South Congress Annex · Austin</p>
                    <p className="text-xs text-[#5C544D] mt-0.5">
                      1412 S Congress Ave, Suite B, Austin, TX 78704 · Complimentary courtyard valet
                      parking.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className="w-4 h-4 stroke-[1.5] text-[#96724D] mt-1 shrink-0" />
                  <div>
                    <p className="font-medium text-[#181512]">Studio Hours</p>
                    <p className="text-xs text-[#5C544D] mt-0.5 tabular-nums">
                      Tue–Fri: 10:00 AM – 8:00 PM · Sat–Mon: 10:00 AM – 7:00 PM
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() =>
                onBookPrivateSuite({
                  artistId: 'artist-maya',
                  serviceId: 'svc-biab-structured',
                  inspoNote: 'Interested in reserving the Private VIP Suite / Bridal inquiry.',
                  initialStep: 1,
                })
              }
              className="mt-7 w-full py-3.5 px-5 rounded-full bg-[#181512] hover:bg-[#B8926A] text-[#FAF8F5] text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors"
            >
              <span>Inquire or Book VIP Suite</span>
              <ArrowRight className="w-4 h-4 stroke-[1.5]" />
            </button>
          </div>
        </div>

        {/* Attributable Client Proof Strip — Adjacent to Claims */}
        <div className="mt-14 pt-12 border-t border-[#181512]/10 grid grid-cols-1 md:grid-cols-3 gap-8">
          {FEATURED_TESTIMONIALS.map((item) => (
            <blockquote key={item.id} className="flex flex-col justify-between">
              <div>
                <p className="text-xs font-medium tracking-[0.06em] text-[#96724D] mb-3">
                  {item.metric}
                </p>
                <p className="font-editorial text-xl sm:text-[22px] leading-[1.42] text-[#181512]">
                  “{item.quote}”
                </p>
              </div>
              <footer className="mt-5 pt-4 border-t border-[#181512]/8 text-xs text-[#5C544D]">
                <span className="font-medium text-[#181512]">{item.author}</span> · {item.role}
              </footer>
            </blockquote>
          ))}
        </div>
      </div>
    </section>
  );
}
