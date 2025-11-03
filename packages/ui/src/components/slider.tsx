'use client';

import useEmblaCarousel from 'embla-carousel-react';
import { useCallback } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { ReactNode } from 'react';

export default function EmblaCards({ data }: { data: ReactNode[] }) {
  const { i18n } = useTranslation();
  const isRTL = i18n.language === 'ar';

  // Embla Carousel
  const [emblaRef, emblaApi] = useEmblaCarousel({
    loop: true,
    align: 'start',
    direction: isRTL ? 'rtl' : 'ltr',
    containScroll: 'trimSnaps', // يحمي من الفراغ
    skipSnaps: false,
  });

  const scrollPrev = useCallback(() => {
    if (!emblaApi) return;
    if (isRTL) {
      emblaApi.scrollNext();
    } else {
      emblaApi.scrollPrev();
    }
  }, [emblaApi, isRTL]);

  const scrollNext = useCallback(() => {
    if (!emblaApi) return;
    if (isRTL) {
      emblaApi.scrollPrev();
    } else {
      emblaApi.scrollNext();
    }
  }, [emblaApi, isRTL]);

  // Slides are provided as ready React nodes
  const slides = data;

  return (
    <div
      dir={isRTL ? 'rtl' : 'ltr'}
      className="w-full flex items-center justify-center gap-4"
    >
      {/* زر اليسار */}
      <button
        onClick={scrollPrev}
        className="bg-white/80 hover:bg-white text-gray-700 p-3 rounded-xl h-full shadow transition"
      >
        <ChevronLeft className="w-6 h-6" />
      </button>

      {/* السلايدر */}
      <div className="overflow-hidden flex-1 py-2" ref={emblaRef}>
        <div className="flex gap-4 pr-5">
          {slides.map((slide, index) => (
            <div key={index} className="shrink-0" style={{ flex: '0 0 25%' }}>
              {slide}
            </div>
          ))}
        </div>
      </div>

      {/* زر اليمين */}
      <button
        onClick={scrollNext}
        className="bg-white/80 hover:bg-white text-gray-700 p-3 rounded-xl h-full shadow transition"
      >
        <ChevronRight className={`"w-6 h-6 "`} />
      </button>
    </div>
  );
}
