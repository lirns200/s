import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { InstructionCard } from './InstructionCard';
import { InstructionModal } from './InstructionModal';
import { 
  iosInstructions, 
  androidInstructions, 
  desktopInstructions, 
  tvInstructions 
} from '@/data/instructions';
import { BookOpen, Apple, Smartphone, Monitor, Tv } from 'lucide-react';

type ModalType = 'ios' | 'android' | 'desktop' | 'tv' | null;

interface InstructionsListModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const InstructionsListModal: React.FC<InstructionsListModalProps> = ({ isOpen, onClose }) => {
  const [activeModal, setActiveModal] = useState<ModalType>(null);

  const getModalData = () => {
    switch (activeModal) {
      case 'ios':
        return { title: 'iOS', icon: <Apple className="w-5 h-5" />, steps: iosInstructions };
      case 'android':
        return { title: 'Android', icon: <Smartphone className="w-5 h-5" />, steps: androidInstructions };
      case 'desktop':
        return { title: 'Windows / MacOS', icon: <Monitor className="w-5 h-5" />, steps: desktopInstructions };
      case 'tv':
        return { title: 'Android TV', icon: <Tv className="w-5 h-5" />, steps: tvInstructions };
      default:
        return null;
    }
  };

  const handlePlatformClick = (platform: ModalType) => {
    setActiveModal(platform);
  };

  const handleInstructionClose = () => {
    setActiveModal(null);
  };

  const handleListClose = () => {
    setActiveModal(null);
    onClose();
  };

  const modalData = getModalData();

  // Show instruction modal when platform is selected, otherwise show list
  if (activeModal && modalData) {
    return (
      <InstructionModal
        isOpen={true}
        onClose={handleInstructionClose}
        title={modalData.title}
        icon={modalData.icon}
        steps={modalData.steps}
      />
    );
  }

  return (
    <AnimatePresence>
      {isOpen && !activeModal && (
        <>
          <motion.div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleListClose}
          />

          <motion.div
            className="fixed inset-x-0 bottom-0 z-50 bg-background border-t border-border rounded-t-3xl max-h-[85vh] flex flex-col"
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 400 }}
            drag="y"
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.5 }}
            onDrag={(_, info) => {
              if (info.offset.y < 0) info.offset.y = 0;
            }}
            onDragEnd={(_, info) => {
              if (info.offset.y > 80 || info.velocity.y > 500) {
                handleListClose();
              }
            }}
          >
            <div className="flex justify-center pt-3 pb-2 cursor-grab active:cursor-grabbing touch-none">
              <div className="w-12 h-1.5 rounded-full bg-muted" />
            </div>

            <div className="px-6 pb-4">
              <h2 className="text-xl font-bold text-foreground flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-primary" />
                Как подключиться
              </h2>
            </div>

            <div className="flex-1 overflow-y-auto px-6 pb-6 space-y-2">
          <InstructionCard
            icon={<Apple className="w-5 h-5" />}
            title="iPhone / iPad"
            onClick={() => handlePlatformClick('ios')}
          />
          <InstructionCard
            icon={<Smartphone className="w-5 h-5" />}
            title="Android"
            onClick={() => handlePlatformClick('android')}
          />
          <InstructionCard
            icon={<Monitor className="w-5 h-5" />}
            title="Windows / MacOS"
            onClick={() => handlePlatformClick('desktop')}
          />
          <InstructionCard
            icon={<Tv className="w-5 h-5" />}
            title="Android TV"
            onClick={() => handlePlatformClick('tv')}
          />
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
