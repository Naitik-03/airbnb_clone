import React, { useState } from 'react';
import { CgMenuGridR } from 'react-icons/cg';
import FullGalleryModal from '../common/FullGalleryModal';

export default function ImageGallery({ images = [], title = '' }) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activePhotoIndex, setActivePhotoIndex] = useState(0);

  const fallbackImage = 'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=1200&q=80';
  const displayImages = images.length > 0 ? images : [{ image_url: fallbackImage }];

  const openModal = (index = 0) => {
    setActivePhotoIndex(index);
    setIsModalOpen(true);
  };

  const getUrl = (img) => (typeof img === 'string' ? img : img?.image_url || fallbackImage);

  // If single photo
  if (displayImages.length === 1) {
    return (
      <div className="relative w-full h-[450px] rounded-2xl overflow-hidden group">
        <img
          src={getUrl(displayImages[0])}
          alt={title}
          onClick={() => openModal(0)}
          className="w-full h-full object-cover cursor-pointer group-hover:scale-102 transition-transform duration-300"
        />
        <FullGalleryModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          images={displayImages}
          initialIndex={activePhotoIndex}
          title={title}
        />
      </div>
    );
  }

  return (
    <>
      <div className="relative w-full h-[360px] sm:h-[440px] md:h-[480px] grid grid-cols-1 md:grid-cols-4 md:grid-rows-2 gap-2 rounded-2xl overflow-hidden select-none">
        {/* Main Photo (Left 2 cols, 2 rows) */}
        <div
          onClick={() => openModal(0)}
          className="relative md:col-span-2 md:row-span-2 overflow-hidden cursor-pointer group bg-gray-100"
        >
          <img
            src={getUrl(displayImages[0])}
            alt={title}
            className="w-full h-full object-cover group-hover:scale-105 group-hover:brightness-95 transition-all duration-300"
          />
        </div>

        {/* Photo 2 (Top middle) */}
        {displayImages[1] && (
          <div
            onClick={() => openModal(1)}
            className="relative hidden md:block col-span-1 row-span-1 overflow-hidden cursor-pointer group bg-gray-100"
          >
            <img
              src={getUrl(displayImages[1])}
              alt=""
              className="w-full h-full object-cover group-hover:scale-105 group-hover:brightness-95 transition-all duration-300"
            />
          </div>
        )}

        {/* Photo 3 (Top right) */}
        {displayImages[2] && (
          <div
            onClick={() => openModal(2)}
            className="relative hidden md:block col-span-1 row-span-1 overflow-hidden cursor-pointer group bg-gray-100"
          >
            <img
              src={getUrl(displayImages[2])}
              alt=""
              className="w-full h-full object-cover group-hover:scale-105 group-hover:brightness-95 transition-all duration-300"
            />
          </div>
        )}

        {/* Photo 4 (Bottom middle) */}
        {displayImages[3] && (
          <div
            onClick={() => openModal(3)}
            className="relative hidden md:block col-span-1 row-span-1 overflow-hidden cursor-pointer group bg-gray-100"
          >
            <img
              src={getUrl(displayImages[3])}
              alt=""
              className="w-full h-full object-cover group-hover:scale-105 group-hover:brightness-95 transition-all duration-300"
            />
          </div>
        )}

        {/* Photo 5 (Bottom right) */}
        {displayImages[4] && (
          <div
            onClick={() => openModal(4)}
            className="relative hidden md:block col-span-1 row-span-1 overflow-hidden cursor-pointer group bg-gray-100"
          >
            <img
              src={getUrl(displayImages[4])}
              alt=""
              className="w-full h-full object-cover group-hover:scale-105 group-hover:brightness-95 transition-all duration-300"
            />
          </div>
        )}

        {/* Show all photos button */}
        <button
          type="button"
          onClick={() => openModal(0)}
          className="absolute bottom-4 right-4 z-10 flex items-center gap-2 bg-white/90 hover:bg-white text-gray-900 border border-gray-900/10 text-xs font-semibold px-4 py-2 rounded-lg shadow-md backdrop-blur-sm transition-all hover:scale-105 active:scale-95"
        >
          <CgMenuGridR className="w-4 h-4" />
          <span>Show all photos</span>
        </button>
      </div>

      {/* Fullscreen Viewer Modal */}
      <FullGalleryModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        images={displayImages}
        initialIndex={activePhotoIndex}
        title={title}
      />
    </>
  );
}
