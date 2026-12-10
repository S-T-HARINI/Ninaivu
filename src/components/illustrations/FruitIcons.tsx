import React from 'react';

const FruitPhoto: React.FC<{ src: string; className?: string }> = ({
  src,
  className = 'w-14 h-14',
}) => (
  <img
    src={src}
    alt=""
    aria-hidden="true"
    loading="eager"
    decoding="async"
    className={`${className} object-cover rounded-xl border border-[#D6CFC2]/70 bg-white shadow-sm`}
  />
);

export const MangoSvg: React.FC<{ className?: string }> = ({ className = 'w-14 h-14' }) => (
  <FruitPhoto src="/images/produce/mango.jpg" className={className} />
);

export const GuavaSvg: React.FC<{ className?: string }> = ({ className = 'w-14 h-14' }) => (
  <FruitPhoto src="/images/produce/guava.jpg" className={className} />
);

export const PomegranateSvg: React.FC<{ className?: string }> = ({
  className = 'w-14 h-14',
}) => <FruitPhoto src="/images/produce/pomegranate.jpg" className={className} />;
