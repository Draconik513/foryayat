import React, { useRef, useEffect, useState } from 'react';
import { motion } from 'motion/react';

interface SpaceJourneyProps {
  onComplete: () => void;
  startLyrics: boolean;
}

interface Word {
  text: string;
  delay: number;
}

interface Lyric {
  line: string;
  words: Word[];
  duration: number;
}

// KONFIGURASI LIRIK - Kontrol timing per kata
const lyrics = [
  {
    line: "I'm lookin' back on things I've done",
    words: [
      { text: "I'm", delay: 1.5 },
      { text: "lookin'", delay: 2.5 },
      { text: "back", delay: 3 },
      { text: "on", delay: 4 },
      { text: "things", delay: 4.5 },
      { text: "I've", delay: 4.8 },
      { text: "done", delay: 5 }
    ],
    duration: 6.5
  },
  {
    line: "I never wanna play the same old part",
    words: [
      { text: "I", delay: 0.5 },
      { text: "never", delay: 0.8 },
      { text: "wanna", delay: 1 },
      { text: "play", delay: 1.5 },
      { text: "the", delay: 1.7 },
      { text: "same", delay: 2 },
      { text: "old", delay: 2 },
      { text: "part", delay: 2.3}
    ],
    duration: 5
  },
  {
    line: "I'll keep you in the dark (keep you in the dark)",
    words: [
      { text: "I'll", delay: 0 },
      { text: "keep", delay: 0.3 },
      { text: "you", delay: 0.6 },
      { text: "in", delay: 0.8 },
      { text: "the", delay: 1.0 },
      { text: "dark", delay: 1.2 },
      { text: "(keep", delay: 1.6 },
      { text: "you", delay: 1.9 },
      { text: "in", delay: 2.1 },
      { text: "the", delay: 2.3 },
      { text: "dark)", delay: 2.5 }
    ],
    duration: 5
  },
  {
    line: "Now let me show you the shape of my heart",
    words: [
      { text: "Now", delay: 0 },
      { text: "let", delay: 0.3 },
      { text: "me", delay: 0.5 },
      { text: "show", delay: 0.8 },
      { text: "you", delay: 1.1 },
      { text: "the", delay: 1.4 },
      { text: "shape", delay: 1.7 },
      { text: "of", delay: 2.0 },
      { text: "my", delay: 2.3 },
      { text: "heart", delay: 2.6 }
    ],
    duration: 4.6
  }
];

const textLines = lyrics.map(l => l.line);

export default function SpaceJourney({ onComplete, startLyrics }: SpaceJourneyProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [phase, setPhase] = useState<'lyrics' | 'portal'>('lyrics');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [cameraOffset, setCameraOffset] = useState({ x: 0, y: 0 });
  const dragStart = useRef({ x: 0, y: 0 });
  const portalStartedRef = useRef(false);
  const animationRef = useRef<number>();
  const zoomCompleteRef = useRef(false);

  const handleMouseDown = (e: React.MouseEvent) => {
    if (phase !== 'lyrics' || true) return;
    setIsDragging(true);
    dragStart.current = { x: e.clientX, y: e.clientY };
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging || phase !== 'lyrics' || true) return;
    const deltaX = e.clientX - dragStart.current.x;
    const deltaY = e.clientY - dragStart.current.y;
    setCameraOffset({ x: deltaX * 0.3, y: deltaY * 0.3 });
    dragStart.current = { x: e.clientX, y: e.clientY };
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const stars: { x: number; y: number; z: number; size: number; color: string; originalX: number; originalY: number }[] = [];
    let time = 0;
    let warpSpeed = 8;
    let portalProgress = 0;
    
    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    // Generate stars
    for (let i = 0; i < 500; i++) {
      const originalX = (Math.random() - 0.5) * 2000;
      const originalY = (Math.random() - 0.5) * 2000;
      stars.push({
        x: originalX,
        y: originalY,
        z: Math.random() * 2000,
        size: Math.random() * 2.5 + 0.5,
        color: i % 3 === 0 ? '#ff80ab' : i % 3 === 1 ? '#ff4d6d' : '#ffb3c6',
        originalX: originalX,
        originalY: originalY
      });
    }

    const draw = () => {
      time += 0.016;
      
      // Portal phase: zoom super cepat 1.5 detik
      if (phase === 'portal' && !zoomCompleteRef.current) {
        portalProgress += 0.011; // Complete dalam ~90 frame (1.5 detik)
        warpSpeed = 8 + portalProgress * 200;
        
        if (portalProgress >= 1 && !zoomCompleteRef.current) {
          zoomCompleteRef.current = true;
          setTimeout(() => {
            onComplete();
          }, 50);
        }
      }
      
      // Trail effect
      const trailAlpha = phase === 'portal' ? Math.min(0.2, portalProgress * 0.4) : 0.05;
      ctx.fillStyle = `rgba(5, 5, 5, ${trailAlpha})`;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const centerX = canvas.width / 2 + cameraOffset.x;
      const centerY = canvas.height / 2 + cameraOffset.y;

      stars.forEach(star => {
        star.z -= warpSpeed;
        
        if (star.z <= 0) {
          star.z = 2000;
          star.x = star.originalX;
          star.y = star.originalY;
        }

        let x = star.x;
        let y = star.y;
        
        // Spiral effect saat warp
        if (phase === 'portal') {
          const angle = Math.atan2(star.y, star.x) + time * (3 + portalProgress * 15);
          const distance = Math.sqrt(star.x * star.x + star.y * star.y);
          x = Math.cos(angle) * distance * (1 - portalProgress * 0.6);
          y = Math.sin(angle) * distance * (1 - portalProgress * 0.6);
        }

        const screenX = (x / star.z) * 450 + centerX;
        const screenY = (y / star.z) * 450 + centerY;
        const size = Math.max(0.1, (1 - star.z / 2000) * star.size * (phase === 'portal' ? (1 + portalProgress * 4) : 1));

        // Trail lines saat warp
        if (phase === 'portal' && size > 0.3 && portalProgress > 0.1) {
          const prevZ = star.z + warpSpeed;
          const prevX = (x / prevZ) * 450 + centerX;
          const prevY = (y / prevZ) * 450 + centerY;
          
          const gradient = ctx.createLinearGradient(prevX, prevY, screenX, screenY);
          gradient.addColorStop(0, `${star.color}00`);
          gradient.addColorStop(1, star.color);
          
          ctx.strokeStyle = gradient;
          ctx.lineWidth = size * 1.8;
          ctx.beginPath();
          ctx.moveTo(prevX, prevY);
          ctx.lineTo(screenX, screenY);
          ctx.stroke();
        } else {
          ctx.fillStyle = star.color;
          ctx.beginPath();
          ctx.arc(screenX, screenY, size, 0, Math.PI * 2);
          ctx.fill();
        }
      });

      animationRef.current = requestAnimationFrame(draw);
    };

    window.addEventListener('resize', resize);
    resize();
    draw();

    return () => {
      window.removeEventListener('resize', resize);
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, [onComplete, phase, cameraOffset]);

  // Effect terpisah untuk lyrics timing - hanya jalan kalau startLyrics = true
  useEffect(() => {
    if (!startLyrics) return;

    // Lyrics dengan durasi custom per baris
    let totalDuration = 0;
    const timers: NodeJS.Timeout[] = [];
    
    lyrics.forEach((lyric, index) => {
      const timer = setTimeout(() => {
        setCurrentIndex(index);
      }, totalDuration * 1000);
      timers.push(timer);
      totalDuration += lyric.duration;
    });

    const lyricsTimer = setTimeout(() => {
      if (!portalStartedRef.current) {
        portalStartedRef.current = true;
        setPhase('portal');
      }
    }, totalDuration * 1000);

    // Force complete setelah total durasi + portal
    const completeTimer = setTimeout(() => {
      if (!zoomCompleteRef.current) {
        onComplete();
      }
    }, (totalDuration + 2) * 1000);

    return () => {
      clearTimeout(lyricsTimer);
      clearTimeout(completeTimer);
      timers.forEach(timer => clearTimeout(timer));
    };
  }, [startLyrics, onComplete]);

  return (
    <motion.div 
      className="w-full h-full bg-[#050505]"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      style={{ cursor: isDragging ? 'grabbing' : 'default' }}
    >
      <canvas 
        ref={canvasRef} 
        className="fixed inset-0 w-full h-full"
        style={{ display: 'block' }}
      />
      
      <div className="fixed inset-0 flex flex-col items-center justify-center gap-8 pointer-events-none z-10">
        {startLyrics && phase === 'lyrics' ? (
          <div className="flex flex-col items-center justify-center gap-6">
            {/* Current line - animasi per kata */}
            <motion.div
              key={`current-${currentIndex}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.3 }}
              className="text-3xl md:text-5xl font-mono text-center px-8 font-bold flex flex-wrap gap-3 justify-center"
              style={{ 
                minHeight: '70px',
                maxWidth: '90vw'
              }}
            >
              {lyrics[currentIndex].words.map((word, i) => (
                <motion.span
                  key={`${currentIndex}-${i}`}
                  initial={{ opacity: 0, y: 20, scale: 0.8 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ 
                    delay: word.delay,
                    duration: 0.4,
                    ease: 'easeOut'
                  }}
                  style={{ 
                    background: 'linear-gradient(135deg, #ffffff 0%, #ff80ab 50%, #ff4d6d 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    backgroundClip: 'text',
                    filter: 'drop-shadow(0 0 30px rgba(255, 77, 109, 0.8))',
                    display: 'inline-block'
                  }}
                >
                  {word.text}
                </motion.span>
              ))}
            </motion.div>
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.2 }}
            className="text-center"
          >
            <p className="text-white/50 font-mono text-base tracking-widest animate-pulse">
              ♾️ WARPING TO DESTINATION ♾️
            </p>
          </motion.div>
        )}
      </div>

      <button
        onClick={onComplete}
        className="fixed bottom-8 right-8 text-white/30 hover:text-white/60 transition-colors text-xs font-mono tracking-widest uppercase pointer-events-auto z-20"
      >
        Skip →
      </button>
    </motion.div>
  );
}