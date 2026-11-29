import React from 'react';
import { Link } from 'react-router-dom';

export default function KiteLogo({ size = 'default', showTagline = false, className = '' }) {
  const isSmall = size === 'small';
  const isLarge = size === 'large';

  const imgHeight = isSmall ? 'h-12' : isLarge ? 'h-24 sm:h-28' : 'h-14 sm:h-16';

  return (
    <Link 
      to="/" 
      className={`inline-flex items-center group no-underline select-none transition-transform duration-200 hover:scale-[1.02] ${className}`}
      title="Kite Meals - Warangal Flavours"
    >
      <img
        src="/logo.png"
        alt="Kite Meals - Warangal Flavours"
        className={`${imgHeight} w-auto object-contain drop-shadow-sm`}
        loading="eager"
      />
    </Link>
  );
}
