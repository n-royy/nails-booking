import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { SERVICE_CATEGORIES, SERVICES } from '../data/studioData';
import { BookingPrefill, ServiceCategory, ServiceItem } from '../types/studio';

interface ServicesSectionProps {
  onSelectService: (prefill: BookingPrefill) => void;
}

export function ServicesSection({ onSelectService }: ServicesSectionProps) {
  const [activeCategory, setActiveCategory] = useState<ServiceCategory>('Signature Manicures');

  const categoryServices = SERVICES.filter((s) => s.category === activeCategory);

  const handleBookService = (service: ServiceItem) => {
    if (service.isAddOn) {
      // Map menu add-on shortcut to a base Russian manicure + corresponding add-on where applicable
      const mapAddOn: Record<string, string> = {
        'svc-addon-soakoff': 'addon-gel-removal',
        'svc-addon-chrome': 'addon-chrome',
        'svc-addon-3d': 'addon-3d-charms',
        'svc-addon-paraffin': 'addon-paraffin',
      };
      onSelectService({
        serviceId: 'svc-russian-dry',
        addOnIds: mapAddOn[service.id] ? [mapAddOn[service.id]] : [],
        initialStep: 1,
      });
      return;
    }

    onSelectService({
      serviceId: service.id,
      initialStep: 1,
    });
  };

  return (
    <section id="services" className="py-20 lg:py-28 bg-[#FAF8F5] border-t border-[#181512]/8">
      <div className="max-w-[1360px] mx-auto px-5 sm:px-8">
        {/* Header */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end mb-12">
          <div className="lg:col-span-6">
            <p className="text-xs tracking-[0.16em] text-[#96724D] font-medium mb-3">
              03. Treatment Menu
            </p>
            <h2 className="font-editorial text-[clamp(2.25rem,3.6vw,3.35rem)] leading-[1.06] tracking-[-0.015em] text-[#181512] text-balance">
              Curated <span className="italic font-normal">Services</span> &amp; Pricing
            </h2>
          </div>
          <div className="lg:col-span-6 lg:text-right">
            <p className="text-sm text-[#5C544D] leading-relaxed max-w-[48ch] lg:ml-auto">
              Every manicure includes sealed Class-B autoclave implements, HEMA-free Japanese or
              Korean soft gels, and complimentary matcha or sparkling rosé.
            </p>
          </div>
        </div>

        {/* Animated Category Tabs */}
        <div
          role="tablist"
          aria-label="Service menu categories"
          className="flex items-center gap-2 sm:gap-6 border-b border-[#181512]/12 overflow-x-auto editorial-scroll mb-10"
        >
          {SERVICE_CATEGORIES.map((category) => {
            const isActive = category === activeCategory;
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveCategory(category)}
                className={`relative pb-4 pt-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                  isActive ? 'text-[#181512]' : 'text-[#5C544D] hover:text-[#181512]'
                }`}
              >
                {category}
                {isActive && (
                  <motion.span
                    layoutId="service-tab-underline"
                    transition={{ type: 'spring', stiffness: 450, damping: 36 }}
                    className="absolute left-0 right-0 bottom-0 h-[2px] bg-[#B8926A]"
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Editorial Menu Rows */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeCategory}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="grid grid-cols-1 lg:grid-cols-2 gap-x-14 gap-y-2"
          >
            {categoryServices.map((service) => (
              <div
                key={service.id}
                className="group py-7 border-b border-[#181512]/10 flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-baseline justify-between gap-4">
                    <h3 className="font-editorial text-2xl sm:text-[26px] text-[#181512] leading-snug group-hover:text-[#96724D] transition-colors">
                      {service.name}
                    </h3>
                    <span className="text-sm font-medium text-[#181512] tabular-nums whitespace-nowrap shrink-0">
                      {service.durationMin} min · ${service.price}
                    </span>
                  </div>

                  <p className="mt-2.5 text-sm leading-[1.68] text-[#5C544D] max-w-[54ch]">
                    {service.description}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-4 pt-1">
                  <span className="text-xs text-[#96724D]">
                    {service.recommendedFor ? `Ideal for: ${service.recommendedFor}` : 'Available as standalone or add-on'}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleBookService(service)}
                    className="inline-flex items-center gap-1.5 py-2 px-4 rounded-full border border-[#181512]/20 text-xs font-medium text-[#181512] hover:bg-[#181512] hover:text-[#FAF8F5] hover:border-[#181512] transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>Select &amp; Book</span>
                    <ArrowRight className="w-3.5 h-3.5 stroke-[1.5]" />
                  </button>
                </div>
              </div>
            ))}
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}
