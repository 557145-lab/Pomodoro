import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';

interface MotivationDisplayProps {
  motivations: string[];
}

export function MotivationDisplay({ motivations }: MotivationDisplayProps) {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    if (motivations.length === 0) return;
    
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % motivations.length);
    }, 5000); // Change motivation every 5 seconds

    return () => clearInterval(interval);
  }, [motivations.length]);

  if (motivations.length === 0) return null;

  return (
    <div className="relative h-20 flex items-center justify-center overflow-hidden">
      <AnimatePresence mode="wait">
        <motion.div
          key={currentIndex}
          initial={{ opacity: 0, y: 20, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -20, scale: 0.9 }}
          transition={{ duration: 0.5 }}
          className="absolute w-full"
        >
          <div className="bg-white/10 backdrop-blur-xl border-2 border-white/40 rounded-3xl px-8 py-4 shadow-lg relative overflow-hidden">
            {/* Glossy shine effect */}
            <div className="absolute inset-0 bg-gradient-to-br from-white/20 via-transparent to-transparent pointer-events-none rounded-3xl"></div>
            <p className="text-center text-white text-xl relative z-10 drop-shadow">
              {motivations[currentIndex]}
            </p>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
