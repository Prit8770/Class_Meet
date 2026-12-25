import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ReactionEvent } from '../../types';

interface FloatingReactionsProps {
  reactions: ReactionEvent[];
}

export const FloatingReactions: React.FC<FloatingReactionsProps> = ({ reactions }) => {
  return (
    <div className="fixed bottom-24 right-8 z-50 pointer-events-none w-32 h-96 overflow-hidden flex flex-col items-center justify-end">
      <AnimatePresence>
        {reactions.map((rx) => {
          // Calculate slightly randomized horizontal scatter for visual flair
          const randomX = Math.floor(Math.random() * 60) - 30;
          
          return (
            <motion.div
              key={rx.id}
              initial={{ y: 50, opacity: 0, scale: 0.5, x: randomX }}
              animate={{
                y: -300,
                opacity: [0, 1, 1, 0],
                scale: [0.5, 1.3, 1.2, 0.8],
                x: randomX + (Math.random() > 0.5 ? 20 : -20)
              }}
              exit={{ opacity: 0 }}
              transition={{ duration: 3, ease: 'easeOut' }}
              className="absolute bottom-0 flex flex-col items-center pointer-events-none select-none drop-shadow-2xl"
            >
              <span className="text-4xl sm:text-5xl filter drop-shadow-[0_4px_8px_rgba(0,0,0,0.5)] animate-bounce">
                {rx.emoji}
              </span>
              <span className="text-[10px] font-bold text-white bg-slate-900/80 px-2 py-0.5 rounded-full mt-1 backdrop-blur-md shadow truncate max-w-[90px]">
                {rx.senderName}
              </span>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
};

export default FloatingReactions;
