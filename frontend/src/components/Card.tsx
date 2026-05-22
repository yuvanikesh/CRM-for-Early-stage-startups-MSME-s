import React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  glass?: boolean;
}

export const Card: React.FC<CardProps> = ({ children, className = '', glass = false }) => {
  const baseStyles = 'rounded-xl overflow-hidden';
  const bgStyles = glass ? 'glass' : 'bg-white shadow-md border border-gray-100';

  return (
    <div className={`${baseStyles} ${bgStyles} ${className}`}>
      {children}
    </div>
  );
};
