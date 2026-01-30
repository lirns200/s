import React from 'react';
import { ChevronRight } from 'lucide-react';

interface InstructionCardProps {
  icon: React.ReactNode;
  title: string;
  onClick: () => void;
}

export const InstructionCard: React.FC<InstructionCardProps> = ({ icon, title, onClick }) => {
  return (
    <button
      onClick={onClick}
      className="w-full glass-card p-4 flex items-center gap-4 transition-all duration-300 hover:bg-card/90 hover:border-primary/30 active:scale-[0.98] group"
    >
      <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary group-hover:bg-primary/20 transition-colors">
        {icon}
      </div>
      <span className="flex-1 text-left font-medium text-foreground">{title}</span>
      <ChevronRight className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors" />
    </button>
  );
};
