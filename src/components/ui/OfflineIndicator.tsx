import React from 'react';
import {WifiOff} from 'lucide-react';
import {AnimatePresence, motion} from 'motion/react';

interface OfflineIndicatorProps {
  isOnline: boolean;
  textColor: string;
  accentColor: string;
}

export const OfflineIndicator: React.FC<OfflineIndicatorProps> = ({
  isOnline,
  textColor,
  accentColor,
}) => {
  return (
    <AnimatePresence>
      {!isOnline && (
        <motion.div
          initial={{opacity: 0, y: -8, scale: 0.96}}
          animate={{opacity: 1, y: 0, scale: 1}}
          exit={{opacity: 0, y: -8, scale: 0.96}}
          transition={{duration: 0.18, ease: [0.16, 1, 0.3, 1]}}
          role="status"
          aria-live="polite"
          className="fixed top-[calc(3.45rem+env(safe-area-inset-top))] sm:top-[calc(4.15rem+env(safe-area-inset-top))] inset-x-0 z-30 flex justify-center px-3 pointer-events-none"
        >
          <div
            style={{color: textColor}}
            className="ios-liquid-pill h-7 px-3 rounded-full inline-flex items-center gap-1.5 text-[11px] font-editorial font-bold shadow-sm"
          >
            <WifiOff
              className="w-3 h-3 shrink-0"
              style={{color: accentColor}}
              strokeWidth={2.2}
            />
            <span>وضع عدم الاتصال · السورة والتفسير متاحان بدون إنترنت</span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
