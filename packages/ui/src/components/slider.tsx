'use client';

import useEmblaCarousel from 'embla-carousel-react';
import { useCallback } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { ReactNode } from 'react';

export default function EmblaCards({
  data,
  cardsPerSlide = 4,
}: {
  data: ReactNode[];
  cardsPerSlide?: number;
}) {
  const { i18n } = useTranslation();
  const isRTL = i18n.language === 'ar';

  // Calculate the width percentage for each card
  const cardWidth = `${100 / cardsPerSlide}%`;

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
      <button
        onClick={() => (isRTL ? scrollNext() : scrollPrev())}
        className="bg-white/80 hover:bg-white text-gray-700 p-3 rounded-xl h-full shadow transition"
      >
        <ChevronLeft className={`w-6 h-6 ${isRTL ? 'rotate-180' : ''}`} />
      </button>
      <div className="overflow-hidden flex-1 py-2" ref={emblaRef}>
        <div className="flex gap-4 pr-5">
          {slides.map((slide, index) => (
            <div
              key={index}
              className="shrink-0"
              style={{ flex: `0 0 ${cardWidth}` }}
            >
              {slide}
            </div>
          ))}
        </div>
      </div>

      <button
        onClick={() => (isRTL ? scrollPrev() : scrollNext())}
        className="bg-white/80 hover:bg-white text-gray-700 p-3 rounded-xl h-full shadow transition"
      >
        <ChevronRight className={`w-6 h-6 ${isRTL ? 'rotate-180' : ''}`} />
      </button>
    </div>
  );
}
