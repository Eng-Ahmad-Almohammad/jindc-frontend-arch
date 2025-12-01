'use client';

import useEmblaCarousel from 'embla-carousel-react';
import { useCallback, useEffect, useState } from 'react';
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

  // Responsive cards per slide
  const [responsiveCardsPerSlide, setResponsiveCardsPerSlide] =
    useState(cardsPerSlide);

  useEffect(() => {
    const updateCardsPerSlide = () => {
      const width = window.innerWidth;
      if (width < 640) {
        // Mobile: 1 card
        setResponsiveCardsPerSlide(1);
      } else if (width < 1024) {
        // Tablet: 2 cards
        setResponsiveCardsPerSlide(2);
      } else if (width < 1280) {
        // Small desktop: 3 cards
        setResponsiveCardsPerSlide(3);
      } else {
        // Large desktop: use provided cardsPerSlide or default 4
        setResponsiveCardsPerSlide(cardsPerSlide);
      }
    };

    updateCardsPerSlide();
    window.addEventListener('resize', updateCardsPerSlide);
    return () => window.removeEventListener('resize', updateCardsPerSlide);
  }, [cardsPerSlide]);

  // Calculate the width for each card accounting for gaps
  // We have (responsiveCardsPerSlide - 1) gaps, each 12px (gap-3)
  // Use calc() to subtract pixel gaps from percentage width
  const numberOfGaps = responsiveCardsPerSlide - 1;
  const totalGapWidth = numberOfGaps * 12; // 12px per gap (gap-3)
  const cardWidth = `calc((100% - ${totalGapWidth}px) / ${responsiveCardsPerSlide})`;

  // Embla Carousel
  const [emblaRef, emblaApi] = useEmblaCarousel({
    loop: false,
    align: 'center',
    direction: isRTL ? 'rtl' : 'ltr',
    containScroll: 'trimSnaps', // يحمي من الفراغ
    skipSnaps: false,
    slidesToScroll: responsiveCardsPerSlide,
  });

  // Track scroll state for button enable/disable
  const [canScrollPrev, setCanScrollPrev] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(false);

  // Update scroll state
  const updateScrollState = useCallback(() => {
    if (!emblaApi) return;
    setCanScrollPrev(emblaApi.canScrollPrev());
    setCanScrollNext(emblaApi.canScrollNext());
  }, [emblaApi]);

  // Initialize scroll state and listen to scroll events
  useEffect(() => {
    if (!emblaApi) return;

    // Set initial state
    updateScrollState();

    // Listen to scroll events
    emblaApi.on('select', updateScrollState);
    emblaApi.on('reInit', updateScrollState);

    return () => {
      emblaApi.off('select', updateScrollState);
      emblaApi.off('reInit', updateScrollState);
    };
  }, [emblaApi, updateScrollState]);

  // Reinitialize carousel when cards per slide changes
  useEffect(() => {
    if (emblaApi) {
      emblaApi.reInit();
    }
  }, [emblaApi, responsiveCardsPerSlide]);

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
  const hasData = data && data.length > 0;

  return (
    <div
      dir={isRTL ? 'rtl' : 'ltr'}
      className="w-full flex items-center mx-auto justify-center gap-2 sm:gap-5"
    >
      <button
        onClick={() => (isRTL ? scrollNext() : scrollPrev())}
        disabled={!hasData || (isRTL ? !canScrollPrev : !canScrollNext)}
        className="bg-neutral-aqua hover:shadow-[0_4px_20px_#0B438133] border-2 border-neutral-white text-gray-700 p-2 sm:p-3 rounded-full shadow transition shrink-0 disabled:opacity-50 disabled:cursor-not-allowed"
        aria-label="Previous slide"
      >
        <ChevronLeft
          className={`w-4 h-4 sm:w-6 sm:h-6 ${isRTL ? 'rotate-180' : ''} text-white`}
        />
      </button>
      <div
        className="overflow-hidden flex-1 py-2 px-2 sm:px-2"
        ref={hasData ? emblaRef : undefined}
      >
        {hasData ? (
          <div className="flex gap-3 sm:gap-3 ">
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
        ) : (
          <div className="flex items-center justify-center py-12 px-4">
            <p className="text-gray-500 text-lg font-medium">
              {i18n.language === 'ar'
                ? 'لا يوجد بيانات حاليا '
                : 'No data available currently'}
            </p>
          </div>
        )}
      </div>

      <button
        onClick={() => (isRTL ? scrollPrev() : scrollNext())}
        disabled={!hasData || (isRTL ? !canScrollNext : !canScrollPrev)}
        className="bg-neutral-aqua hover:shadow-[0_4px_20px_rgba(0,0,0,0.12)] border-2 border-neutral-white text-gray-700 p-2 sm:p-3 rounded-full shadow transition shrink-0 disabled:opacity-50 disabled:cursor-not-allowed"
        aria-label="Next slide"
      >
        <ChevronRight
          className={`w-4 h-4 sm:w-6 sm:h-6 ${isRTL ? 'rotate-180' : ''} text-white`}
        />
      </button>
    </div>
  );
}
