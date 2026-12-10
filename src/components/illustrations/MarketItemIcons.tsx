import React from 'react';
import { GuavaSvg, MangoSvg, PomegranateSvg } from './FruitIcons';

const PRODUCE_IMAGE_IDS = new Set([
  'tomato',
  'onion',
  'brinjal',
  'coconut',
  'greens',
  'potato',
  'carrot',
  'garlic',
  'ginger',
  'okra',
  'drumstick',
  'pumpkin',
  'bottle_gourd',
  'cabbage',
  'cauliflower',
]);

export const MarketItemIcon: React.FC<{ itemId: string; className?: string }> = ({
  itemId,
  className = 'w-20 h-20',
}) => {
  if (itemId === 'mango') return <MangoSvg className={className} />;
  if (itemId === 'guava') return <GuavaSvg className={className} />;
  if (itemId === 'pomegranate') return <PomegranateSvg className={className} />;

  if (PRODUCE_IMAGE_IDS.has(itemId)) {
    return (
      <img
        src={`/images/produce/${itemId}.jpg`}
        alt=""
        aria-hidden="true"
        loading="eager"
        decoding="async"
        className={`${className} object-cover rounded-xl border border-[#D6CFC2]/70 bg-white shadow-sm`}
      />
    );
  }

  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <circle cx="32" cy="32" r="16" fill="#D8E5F5" stroke="#1C2433" strokeWidth="2" />
    </svg>
  );
};
