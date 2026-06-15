import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';

// CARA GANTI FOTO:
// 1. Masukkan foto ke folder: public/photos/
// 2. Beri nama: 1.jpg, 2.jpg, 3.jpg, dst (atau .png)
// 3. Ganti array PHOTOS di bawah sesuai nama file Anda

const PHOTOS = [
  '/photos/1.jpg',
  '/photos/2.jpg',
  '/photos/3.jpg',
  '/photos/4.jpg',
];

const PhotoFrame = ({ src, angle, radius, size }: { src: string; angle: number; radius: number; size: number }) => {
  const ref = useRef<THREE.Group>(null!);
  
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime() * 0.15 + angle;
    const x = Math.cos(t) * radius;
    const z = Math.sin(t) * radius;
    ref.current.position.set(x, -0.5, z);
  });
  
  return (
    <group ref={ref}>
      <Html transform distanceFactor={7}>
        <div 
          style={{ 
            width: size, 
            height: size, 
            borderRadius: '50%', 
            overflow: 'hidden', 
            border: '3px solid #ff0066', 
            boxShadow: '0 0 25px #ff0066, 0 0 50px #ff0066aa',
            background: '#000'
          }}
        >
          <img 
            src={src} 
            alt="" 
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            onError={(e) => {
              (e.target as HTMLImageElement).src = 'https://via.placeholder.com/300/ff0066/ffffff?text=Photo';
            }}
          />
        </div>
      </Html>
    </group>
  );
};


export default function PhotoRing() {
  return (
    <group>
        {/* Ring 1 - Inner */}
        {Array.from({ length: 4 }).map((_, i) => (
          <PhotoFrame 
            key={`r1-${i}`} 
            src={PHOTOS[i % PHOTOS.length]} 
            angle={(i / 4) * Math.PI * 2} 
            radius={3.5} 
            size={60}
          />
        ))}
        {/* Ring 2 - Mid */}
        {Array.from({ length: 6 }).map((_, i) => (
          <PhotoFrame 
            key={`r2-${i}`} 
            src={PHOTOS[i % PHOTOS.length]} 
            angle={(i / 6) * Math.PI * 2 + 0.3} 
            radius={6} 
            size={75}
          />
        ))}
        {/* Ring 3 - Outer */}
        {Array.from({ length: 6 }).map((_, i) => (
          <PhotoFrame 
            key={`r3-${i}`} 
            src={PHOTOS[i % PHOTOS.length]} 
            angle={(i / 6) * Math.PI * 2 + 0.6} 
            radius={8.5} 
            size={90}
          />
        ))}
      </group>
  );
}
