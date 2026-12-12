import React, { useState, useEffect } from 'react';
import { IoClose, IoChevronBack, IoChevronForward, IoShareOutline, IoHeartOutline } from 'react-icons/io5';

export default function FullGalleryModal({
  isOpen,
  onClose,
  images = [],
  initialIndex = 0,
  title = ''
}) {
  const [currentIndex, setCurrentIndex] = useState(initialIndex);

  useEffect(() => {
    setCurrentIndex(initialIndex);
  }, [initialIndex, isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') handleNext();
      if (e.key === 'ArrowLeft') handlePrev();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, currentIndex, images.length]);

  if (!isOpen || images.length === 0) return null;

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % images.length);
  };

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  const currentImage = images[currentIndex];
  const imageUrl = typeof currentImage === 'string' ? currentImage : currentImage?.image_url;
  const caption = typeof currentImage === 'object' ? currentImage?.caption : '';

  return (
    <div className="fixed inset-0 z-50 bg-black/95 flex flex-col text-white">
      {/* Top action bar */}
      <div className="px-6 py-4 flex items-center justify-between border-b border-white/10">
        <button
          type="button"
          onClick={onClose}
          className="flex items-center gap-2 px-3 py-1.5 rounded-full hover:bg-white/10 transition-colors text-sm font-medium"
        >
          <IoClose className="w-5 h-5" />
          <span>Close</span>
        </button>

        <span className="text-sm font-semibold tracking-wide text-white/90">
          {currentIndex + 1} / {images.length}
        </span>

        <div className="flex items-center gap-2">
          <button
            type="button"
            className="p-2 rounded-full hover:bg-white/10 transition-colors"
            title="Share"
          >
            <IoShareOutline className="w-5 h-5" />
          </button>
          <button
            type="button"
            className="p-2 rounded-full hover:bg-white/10 transition-colors"
            title="Save"
          >
            <IoHeartOutline className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Main photo viewer */}
      <div className="relative flex-1 flex items-center justify-center p-4 select-none">
        {/* Prev button */}
        {images.length > 1 && (
          <button
            type="button"
            onClick={handlePrev}
            className="absolute left-6 z-10 p-3 rounded-full bg-white/10 hover:bg-white/20 transition-all text-white backdrop-blur-sm"
            aria-label="Previous image"
          >
            <IoChevronBack className="w-6 h-6" />
          </button>
        )}

        {/* Center image */}
        <div className="max-w-5xl max-h-[75vh] flex flex-col items-center">
          <img
            src={imageUrl}
            alt={caption || title || `Photo ${currentIndex + 1}`}
            className="max-w-full max-h-[70vh] object-contain rounded-xl shadow-2xl transition-all duration-200"
          />
          {caption && (
            <p className="text-sm text-white/80 mt-3 text-center italic">{caption}</p>
          )}
        </div>

        {/* Next button */}
        {images.length > 1 && (
          <button
            type="button"
            onClick={handleNext}
            className="absolute right-6 z-10 p-3 rounded-full bg-white/10 hover:bg-white/20 transition-all text-white backdrop-blur-sm"
            aria-label="Next image"
          >
            <IoChevronForward className="w-6 h-6" />
          </button>
        )}
      </div>

      {/* Bottom thumbnails scrollbar */}
      {images.length > 1 && (
        <div className="h-20 bg-black/60 border-t border-white/10 px-4 flex items-center justify-center gap-2 overflow-x-auto no-scrollbar">
          {images.map((img, idx) => {
            const url = typeof img === 'string' ? img : img?.image_url;
            const isSelected = idx === currentIndex;
            return (
              <button
                key={idx}
                type="button"
                onClick={() => setCurrentIndex(idx)}
                className={`relative w-16 h-12 flex-shrink-0 rounded-lg overflow-hidden border-2 transition-all ${
                  isSelected ? 'border-white scale-105 opacity-100' : 'border-transparent opacity-50 hover:opacity-80'
                }`}
              >
                <img src={url} alt="" className="w-full h-full object-cover" />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
