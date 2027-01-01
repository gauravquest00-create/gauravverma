'use client';

import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Expand, X } from 'lucide-react';
import { resolveMediaUrl } from '@/lib/api';

interface ProjectGalleryCarouselProps {
  images: string[];
  projectName: string;
}

export function ProjectGalleryCarousel({ images, projectName }: ProjectGalleryCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const touchStartX = useRef<number | null>(null);

  const total = images.length;
  const resolvedImages = images.map((img) => resolveMediaUrl(img));

  const goPrev = () => setActiveIndex((prev) => (prev - 1 + total) % total);
  const goNext = () => setActiveIndex((prev) => (prev + 1) % total);

  const openLightbox = (idx: number) => setLightboxIndex(idx);
  const closeLightbox = () => setLightboxIndex(null);

  const lbPrev = () =>
    setLightboxIndex((prev) => (prev === null ? null : (prev - 1 + total) % total));
  const lbNext = () =>
    setLightboxIndex((prev) => (prev === null ? null : (prev + 1) % total));

  useEffect(() => {
    if (lightboxIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeLightbox();
      else if (e.key === 'ArrowLeft') lbPrev();
      else if (e.key === 'ArrowRight') lbNext();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [lightboxIndex, total]);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent, mode: 'carousel' | 'lightbox') => {
    if (touchStartX.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const diff = touchStartX.current - endX;
    touchStartX.current = null;
    if (Math.abs(diff) < 42) return;
    if (diff > 0) {
      mode === 'carousel' ? goNext() : lbNext();
    } else {
      mode === 'carousel' ? goPrev() : lbPrev();
    }
  };

  if (total === 0) return null;

  return (
    <div className="gallery-carousel-root">
      {/* Main Carousel Stage */}
      <div
        className="gallery-carousel-stage"
        onTouchStart={handleTouchStart}
        onTouchEnd={(e) => handleTouchEnd(e, 'carousel')}
      >
        <button
          type="button"
          className="gallery-stage-click"
          onClick={() => openLightbox(activeIndex)}
          aria-label={`Preview ${projectName} screenshot ${activeIndex + 1}`}
        >
          <img
            src={resolvedImages[activeIndex]}
            alt={`${projectName} screenshot ${activeIndex + 1}`}
            className="gallery-stage-img"
            loading="lazy"
          />
          <span className="gallery-expand-pill">
            <Expand size={13} />
            <span>Preview</span>
          </span>
        </button>

        {total > 1 && (
          <>
            <button
              type="button"
              className="gallery-nav-btn prev"
              onClick={goPrev}
              aria-label="Previous screenshot"
            >
              <ChevronLeft size={18} />
            </button>
            <button
              type="button"
              className="gallery-nav-btn next"
              onClick={goNext}
              aria-label="Next screenshot"
            >
              <ChevronRight size={18} />
            </button>
          </>
        )}

        <div className="gallery-counter mono">
          {activeIndex + 1} / {total}
        </div>
      </div>

      {/* Thumbnail Strip */}
      {total > 1 && (
        <div className="gallery-thumbs-row" role="tablist" aria-label="Project screenshots">
          {resolvedImages.map((src, idx) => (
            <button
              key={`${src}-${idx}`}
              type="button"
              role="tab"
              aria-selected={idx === activeIndex}
              className={`gallery-thumb-btn${idx === activeIndex ? ' active' : ''}`}
              onClick={() => setActiveIndex(idx)}
            >
              <img src={src} alt={`${projectName} thumbnail ${idx + 1}`} loading="lazy" />
            </button>
          ))}
        </div>
      )}

      {/* Fullscreen Lightbox Preview Modal */}
      {lightboxIndex !== null && (
        <div
          className="gallery-lightbox-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={`${projectName} screenshot preview`}
          onClick={closeLightbox}
        >
          <div
            className="gallery-lightbox-shell"
            onClick={(e) => e.stopPropagation()}
            onTouchStart={handleTouchStart}
            onTouchEnd={(e) => handleTouchEnd(e, 'lightbox')}
          >
            <div className="gallery-lightbox-head">
              <div className="mono" style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>
                {projectName} · Screenshot {lightboxIndex + 1} of {total}
              </div>
              <button
                type="button"
                className="icon-circle-btn readme-close-btn"
                onClick={closeLightbox}
                aria-label="Close image preview"
              >
                <X size={18} />
              </button>
            </div>

            <div className="gallery-lightbox-body">
              <img
                src={resolvedImages[lightboxIndex]}
                alt={`${projectName} screenshot ${lightboxIndex + 1}`}
                className="gallery-lightbox-img"
              />

              {total > 1 && (
                <>
                  <button
                    type="button"
                    className="gallery-nav-btn lightbox prev"
                    onClick={lbPrev}
                    aria-label="Previous screenshot"
                  >
                    <ChevronLeft size={20} />
                  </button>
                  <button
                    type="button"
                    className="gallery-nav-btn lightbox next"
                    onClick={lbNext}
                    aria-label="Next screenshot"
                  >
                    <ChevronRight size={20} />
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
