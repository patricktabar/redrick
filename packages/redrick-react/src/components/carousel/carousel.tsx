import { forwardRef, useCallback, useEffect, useRef, useState, type HTMLAttributes, type ReactNode } from 'react';
import { cx } from '../../lib/cx.ts';
import { markedName, part } from '../../lib/part.ts';
import { IconChevronLeft, IconChevronRight } from '../../lib/icons.tsx';
import './carousel.css';

export interface CarouselProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  children: ReactNode;
  /** Accessible name. A carousel with no name is a strip of pictures nobody can ask about. */
  label: string;
  /** Hide the arrows (the strip still scrolls and snaps). */
  controls?: boolean;
  /** Dots under the strip. */
  indicators?: boolean;
  /** How many slides are visible at once, from 1. */
  slidesPerView?: 1 | 2 | 3;
  /** The two words the arrows announce. Defaults are English; a product passes its own. */
  labels?: { previous?: string; next?: string };
}

/**
 * A horizontal strip that snaps. The scrolling is the browser's, not a transform in JavaScript: a track moved
 * with `translateX` loses native inertia, native trackpad gestures, and the ability to select text across
 * slides. The arrows and the dots only call `scrollTo`.
 */
const Carousel = forwardRef<HTMLDivElement, CarouselProps>(function Carousel(
  { className, children, label, controls = true, indicators = true, slidesPerView = 1, labels, ...props },
  ref,
) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [count, setCount] = useState(0);

  const slides = Array.isArray(children) ? children.filter(Boolean) : [children];

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const sync = () => {
      const slide = track.querySelector<HTMLElement>('.rdk-carousel__slide');
      if (!slide) return;
      const step = slide.getBoundingClientRect().width + gapOf(track);
      setCount(track.querySelectorAll('.rdk-carousel__slide').length);
      setActive(Math.round(track.scrollLeft / Math.max(step, 1)));
    };
    sync();
    track.addEventListener('scroll', sync, { passive: true });
    const observer = new ResizeObserver(sync);
    observer.observe(track);
    return () => {
      track.removeEventListener('scroll', sync);
      observer.disconnect();
    };
  }, []);

  const goTo = useCallback((index: number) => {
    const track = trackRef.current;
    if (!track) return;
    const slide = track.querySelector<HTMLElement>('.rdk-carousel__slide');
    if (!slide) return;
    const step = slide.getBoundingClientRect().width + gapOf(track);
    track.scrollTo({ left: index * step, behavior: 'smooth' });
  }, []);

  return (
    <div
      ref={ref}
      data-rdk-part={markedName('rdk-carousel')}
      className={cx('rdk-carousel', className)}
      role='region'
      aria-roledescription='carousel'
      aria-label={label}
      data-per-view={slidesPerView}
      {...props}
    >
      <div
        ref={trackRef}
        {...part('rdk-carousel__track')}
        tabIndex={-1}
      >
        {slides.map((slide, index) => (
          <div
            key={index}
            {...part('rdk-carousel__slide')}
            role='group'
            aria-roledescription='slide'
            aria-label={`${index + 1} of ${slides.length}`}
          >
            {slide}
          </div>
        ))}
      </div>

      {controls ? (
        <>
          <button
            type='button'
            {...part('rdk-carousel__arrow', 'rdk-carousel__arrow--prev')}
            data-rdk-focus='control'
            aria-label={labels?.previous ?? 'Previous slide'}
            disabled={active <= 0}
            onClick={() => goTo(Math.max(active - 1, 0))}
          >
            <IconChevronLeft />
          </button>
          <button
            type='button'
            {...part('rdk-carousel__arrow', 'rdk-carousel__arrow--next')}
            data-rdk-focus='control'
            aria-label={labels?.next ?? 'Next slide'}
            disabled={active >= Math.max(count - 1, 0)}
            onClick={() => goTo(Math.min(active + 1, Math.max(count - 1, 0)))}
          >
            <IconChevronRight />
          </button>
        </>
      ) : null}

      {indicators ? (
        <div {...part('rdk-carousel__dots')}>
          {slides.map((_, index) => (
            <button
              key={index}
              type='button'
              {...part('rdk-carousel__dot')}
              data-rdk-focus='control'
              aria-label={`Go to slide ${index + 1}`}
              aria-current={index === active}
              onClick={() => goTo(index)}
            />
          ))}
        </div>
      ) : null}
    </div>
  );
});

/** The gap is a custom property so the snap step matches the layout exactly. */
function gapOf(track: HTMLElement): number {
  const gap = getComputedStyle(track).columnGap;
  return Number.parseFloat(gap) || 0;
}

export { Carousel };
