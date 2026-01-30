import React from 'react';

interface SquirrelIconProps {
  className?: string;
  size?: number;
}

export const SquirrelIcon: React.FC<SquirrelIconProps> = ({ className, size = 80 }) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      {/* Body */}
      <ellipse cx="50" cy="60" rx="25" ry="28" fill="url(#squirrelGradient)" />
      
      {/* Tail */}
      <path
        d="M70 55C85 45 95 30 90 20C85 10 70 15 65 25C60 35 62 50 65 55"
        fill="url(#tailGradient)"
        stroke="hsl(25 100% 40%)"
        strokeWidth="2"
      />
      
      {/* Head */}
      <circle cx="50" cy="35" r="18" fill="url(#squirrelGradient)" />
      
      {/* Ears */}
      <ellipse cx="38" cy="22" rx="6" ry="8" fill="url(#squirrelGradient)" />
      <ellipse cx="62" cy="22" rx="6" ry="8" fill="url(#squirrelGradient)" />
      <ellipse cx="38" cy="22" rx="3" ry="5" fill="hsl(25 80% 70%)" />
      <ellipse cx="62" cy="22" rx="3" ry="5" fill="hsl(25 80% 70%)" />
      
      {/* Eyes */}
      <circle cx="44" cy="33" r="4" fill="white" />
      <circle cx="56" cy="33" r="4" fill="white" />
      <circle cx="45" cy="33" r="2" fill="hsl(0 0% 10%)" />
      <circle cx="57" cy="33" r="2" fill="hsl(0 0% 10%)" />
      <circle cx="45.5" cy="32.5" r="0.8" fill="white" />
      <circle cx="57.5" cy="32.5" r="0.8" fill="white" />
      
      {/* Nose */}
      <ellipse cx="50" cy="40" rx="3" ry="2" fill="hsl(0 0% 15%)" />
      
      {/* Cheeks */}
      <circle cx="40" cy="38" r="3" fill="hsl(25 70% 65%)" opacity="0.6" />
      <circle cx="60" cy="38" r="3" fill="hsl(25 70% 65%)" opacity="0.6" />
      
      {/* Belly */}
      <ellipse cx="50" cy="65" rx="15" ry="18" fill="hsl(35 60% 80%)" opacity="0.8" />
      
      {/* Shield/VPN Symbol */}
      <path
        d="M50 55L42 58V66C42 72 50 78 50 78C50 78 58 72 58 66V58L50 55Z"
        fill="hsl(25 100% 50%)"
        stroke="hsl(35 100% 60%)"
        strokeWidth="1.5"
      />
      <path
        d="M48 65L50 67L54 62"
        stroke="white"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      
      <defs>
        <linearGradient id="squirrelGradient" x1="25" y1="32" x2="75" y2="88" gradientUnits="userSpaceOnUse">
          <stop stopColor="hsl(25 80% 50%)" />
          <stop offset="1" stopColor="hsl(20 70% 35%)" />
        </linearGradient>
        <linearGradient id="tailGradient" x1="65" y1="55" x2="90" y2="20" gradientUnits="userSpaceOnUse">
          <stop stopColor="hsl(25 80% 45%)" />
          <stop offset="1" stopColor="hsl(30 90% 55%)" />
        </linearGradient>
      </defs>
    </svg>
  );
};
