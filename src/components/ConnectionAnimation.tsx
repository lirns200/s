import React from 'react';
import { SquirrelIcon } from './SquirrelIcon';

interface ConnectionAnimationProps {
  isConnecting: boolean;
}

export const ConnectionAnimation: React.FC<ConnectionAnimationProps> = ({ isConnecting }) => {
  return (
    <div className="relative flex items-center justify-center">
      {/* Pulse rings */}
      {isConnecting && (
        <>
          <div className="absolute w-32 h-32 rounded-full border-2 border-primary/30 animate-ping" style={{ animationDuration: '2s' }} />
          <div className="absolute w-40 h-40 rounded-full border border-primary/20 animate-ping" style={{ animationDuration: '2.5s', animationDelay: '0.5s' }} />
          <div className="absolute w-48 h-48 rounded-full border border-primary/10 animate-ping" style={{ animationDuration: '3s', animationDelay: '1s' }} />
        </>
      )}
      
      {/* Rotating ring when connecting */}
      {isConnecting && (
        <svg className="absolute w-36 h-36 animate-spin-slow" viewBox="0 0 100 100">
          <circle
            cx="50"
            cy="50"
            r="45"
            fill="none"
            stroke="url(#connectingGradient)"
            strokeWidth="2"
            strokeDasharray="20 10"
            className="connecting-animation"
          />
          <defs>
            <linearGradient id="connectingGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="hsl(25 100% 50%)" />
              <stop offset="100%" stopColor="hsl(40 100% 55%)" />
            </linearGradient>
          </defs>
        </svg>
      )}
      
      {/* Icon container with glow */}
      <div className={`relative z-10 p-4 rounded-full bg-card/80 backdrop-blur-xl border border-border/50 transition-all duration-500 ${isConnecting ? 'animate-pulse-slow scale-110' : ''}`}>
        <div className={`${isConnecting ? 'animate-float' : ''}`}>
          <SquirrelIcon size={80} />
        </div>
      </div>
      
      {/* Glow effect */}
      <div className={`absolute w-28 h-28 rounded-full bg-primary/20 blur-2xl transition-opacity duration-500 ${isConnecting ? 'opacity-100' : 'opacity-30'}`} />
    </div>
  );
};
