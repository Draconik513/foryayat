import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import SpaceJourney from './components/SpaceJourney';
import HeartScene from './components/HeartScene';

export default function App() {
  const [stage, setStage] = useState<'space' | 'reveal'>('space');
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [audioStarted, setAudioStarted] = useState(false);

  const startAudio = () => {
    if (audioRef.current && !audioStarted) {
      audioRef.current.volume = 0.3;
      audioRef.current.play().catch(() => {});
      setAudioStarted(true);
    }
  };

  useEffect(() => {
    const handleInteraction = () => {
      startAudio();
      document.removeEventListener('click', handleInteraction);
      document.removeEventListener('keydown', handleInteraction);
      document.removeEventListener('touchstart', handleInteraction);
    };

    document.addEventListener('click', handleInteraction);
    document.addEventListener('keydown', handleInteraction);
    document.addEventListener('touchstart', handleInteraction);

    return () => {
      document.removeEventListener('click', handleInteraction);
      document.removeEventListener('keydown', handleInteraction);
      document.removeEventListener('touchstart', handleInteraction);
    };
  }, [audioStarted]);

  return (
    <div className="fixed inset-0 w-screen h-screen bg-[#050505] overflow-hidden">
      <audio ref={audioRef} loop>
        <source src="/music/background.mp3" type="audio/mpeg" />
      </audio>
      
      {!audioStarted && (
        <div 
          className="fixed inset-0 z-10000 flex items-center justify-center bg-black/80 backdrop-blur-sm cursor-pointer"
          onClick={startAudio}
        >
          <div className="text-center space-y-4">
            <div className="text-6xl animate-pulse">🎵</div>
            <div className="text-white text-xl font-mono">Click anywhere to start</div>
          </div>
        </div>
      )}
      <AnimatePresence mode="wait">
        {stage === 'space' ? (
          <motion.div
            key="space"
            initial={{ opacity: 1 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            className="fixed inset-0 w-full h-full"
          >
            <SpaceJourney onComplete={() => setStage('reveal')} startLyrics={audioStarted} />
          </motion.div>
        ) : (
          <motion.div
            key="reveal"
            initial={{ opacity: 0, scale: 1.1 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1, ease: "easeOut" }}
            className="fixed inset-0 w-full h-full"
          >
            <HeartScene />
            
            {/* Subtle tech overlays */}
            <div className="absolute top-8 left-8 text-[10px] font-mono text-white/10 uppercase tracking-widest space-y-1 z-20">
              <div>ln: 420</div>
              <div>id: 0xDEADBEEF</div>
              <div>type: organic_emotion</div>
            </div>
            
            <div className="absolute bottom-8 right-8 text-[10px] font-mono text-white/10 uppercase tracking-widest z-20">
              heart_reveal // success
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}