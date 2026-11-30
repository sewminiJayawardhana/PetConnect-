import { useState } from 'react';
import { ChevronLeft, ChevronRight, Heart } from 'lucide-react';

interface PetGalleryProps {
  images: string[];
  petName: string;
  isFavorite: boolean;
  onToggleFavorite: () => void;
}

export function PetGallery({
  images,
  petName,
  isFavorite,
  onToggleFavorite,
}: PetGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const safeImages = images.length > 0 ? images : ['/images/pet-placeholder.jpg'];

  const prev = () => setActiveIndex((i) => (i === 0 ? safeImages.length - 1 : i - 1));
  const next = () => setActiveIndex((i) => (i === safeImages.length - 1 ? 0 : i + 1));

  return (
    <div className="space-y-3">
      <div className="relative aspect-[16/10] overflow-hidden rounded-2xl border border-[#EAE4D8] bg-[#FAF7F2]">
        <img
          src={safeImages[activeIndex]}
          alt={`${petName} photo ${activeIndex + 1}`}
          className="h-full w-full object-cover"
        />

        <button
          type="button"
          onClick={onToggleFavorite}
          aria-label="Toggle favorite"
          className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/95 text-[#24352C] shadow transition hover:scale-105"
        >
          <Heart className={`h-5 w-5 ${isFavorite ? 'fill-[#F4A261] text-[#F4A261]' : ''}`} />
        </button>

        {safeImages.length > 1 && (
          <>
            <button
              type="button"
              onClick={prev}
              aria-label="Previous photo"
              className="absolute left-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-[#24352C] shadow hover:bg-white"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={next}
              aria-label="Next photo"
              className="absolute right-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-[#24352C] shadow hover:bg-white"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </>
        )}
      </div>

      {safeImages.length > 1 && (
        <div className="flex gap-2.5 overflow-x-auto pb-1">
          {safeImages.map((img, idx) => (
            <button
              key={img + idx}
              type="button"
              onClick={() => setActiveIndex(idx)}
              className={`h-16 w-24 shrink-0 overflow-hidden rounded-xl border-2 transition ${
                idx === activeIndex ? 'border-[#36745B]' : 'border-transparent opacity-75 hover:opacity-100'
              }`}
            >
              <img src={img} alt="" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
