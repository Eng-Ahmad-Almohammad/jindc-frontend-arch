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

  // Calculate the width for each card accounting for gaps
  // We have (cardsPerSlide - 1) gaps, each 16px (1rem = gap-4)
  // Use calc() to subtract pixel gaps from percentage width
  const numberOfGaps = cardsPerSlide - 1;
  const totalGapWidth = numberOfGaps * 12; // 16px per gap
  const cardWidth = `calc((100% - ${totalGapWidth}px) / ${cardsPerSlide})`;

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
      className="w-full flex items-center mx-auto justify-center gap-5"
    >
      <button
        onClick={() => (isRTL ? scrollNext() : scrollPrev())}
        className="bg-neutral-aqua hover:shadow-[0_4px_20px_#0B438133] border-2 border-neutral-white text-gray-700 p-3 rounded-full  shadow transition"
      >
        <ChevronLeft
          className={`w-6 h-6 ${isRTL ? 'rotate-180' : ''} text-white`}
        />
      </button>
      <div className="overflow-hidden flex-1 py-2 px-3" ref={emblaRef}>
        <div className="flex gap-5 pr-5">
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
        className="bg-neutral-aqua hover:shadow-[0_4px_20px_rgba(0,0,0,0.12)] border-2 border-neutral-white text-gray-700 p-3 rounded-full  shadow transition"
      >
        <ChevronRight
          className={`w-6 h-6 ${isRTL ? 'rotate-180' : ''} text-white`}
        />
      </button>
    </div>
  );
}
