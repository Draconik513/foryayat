import React, { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Text, Stars, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import PhotoRing from './PhotoRing';

// Spiral Galaxy
const Galaxy = () => {
  const points = useRef<THREE.Points>(null!);
  const particles = useMemo(() => {
    const count = 40000; // Dikurangi dari 80000
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    
    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      const arm = Math.floor(Math.random() * 2);
      const spinAngle = Math.random() * Math.PI * 2;
      const radius = Math.pow(Math.random(), 0.6) * 12;
      const spin = radius * 1.5;
      const angle = spinAngle + arm * Math.PI + spin;
      
      positions[i3] = Math.cos(angle) * radius;
      positions[i3 + 1] = (Math.random() - 0.5) * 0.1 * radius; // Lebih tipis
      positions[i3 + 2] = Math.sin(angle) * radius;
      
      if (radius < 1.5) {
        colors[i3] = 1;
        colors[i3 + 1] = 0.98;
        colors[i3 + 2] = 0.7;
      } else if (radius < 6) {
        colors[i3] = 1;
        colors[i3 + 1] = 0.2 + Math.random() * 0.3;
        colors[i3 + 2] = 0.7 + Math.random() * 0.3;
      } else {
        colors[i3] = 0.5 + Math.random() * 0.4;
        colors[i3 + 1] = 0.1 + Math.random() * 0.2;
        colors[i3 + 2] = 0.9 + Math.random() * 0.1;
      }
    }
    
    return { positions, colors };
  }, []);

  useFrame(({ clock }) => {
    if (points.current) {
      points.current.rotation.y = clock.getElapsedTime() * 0.05;
    }
  });

  return (
    <group position={[0, -0.5, 0]}>
      <points ref={points}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={particles.positions.length / 3}
            array={particles.positions}
            itemSize={3}
            args={[particles.positions, 3]}
          />
          <bufferAttribute
            attach="attributes-color"
            count={particles.colors.length / 3}
            array={particles.colors}
            itemSize={3}
            args={[particles.colors, 3]}
          />
        </bufferGeometry>
        <pointsMaterial size={0.05} vertexColors sizeAttenuation transparent opacity={1} blending={THREE.AdditiveBlending} />
      </points>
      
      <mesh>
        <sphereGeometry args={[0.6, 32, 32]} />
        <meshBasicMaterial color="#ffffe6" />
      </mesh>
      <mesh>
        <sphereGeometry args={[1, 32, 32]} />
        <meshBasicMaterial color="#ffeb3b" transparent opacity={0.4} />
      </mesh>
      
      <pointLight position={[0, 0, 0]} intensity={30} color="#ffeb3b" distance={20} />
    </group>
  );
};

// Heart Particle - VERSION YANG SUDAH DIPERBAIKI
const HeartParticle = () => {
  const mesh = useRef<THREE.InstancedMesh>(null!);
  const innerHeart = useRef<THREE.InstancedMesh>(null!);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  
  // Geometry dan material untuk InstancedMesh
  const sphereGeo = useMemo(() => new THREE.SphereGeometry(1, 8, 8), []);
  const outerMaterial = useMemo(() => new THREE.MeshBasicMaterial({ color: "#FF61F8" }), []);
  const innerMaterial = useMemo(() => new THREE.MeshBasicMaterial({ color: "#FFB0FC" }), []);
  
  const positions = useMemo(() => {
    const pts = [];
    const scale = 0.35;
    
    // Outline heart dengan partikel tebal tapi dioptimasi
    for (let t = 0; t < Math.PI * 2; t += 0.03) { // Dikurangi: 0.01 -> 0.03
      const x = 16 * Math.pow(Math.sin(t), 3);
      const y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
      
      // Buat tebal tapi lebih sedikit partikel
      for (let offsetRadius = 0; offsetRadius < 0.35; offsetRadius += 0.08) { // Step lebih besar
        for (let theta = 0; theta < Math.PI * 2; theta += 0.8) { // Dikurangi: 0.4 -> 0.8
          for (let phi = 0; phi < Math.PI; phi += 0.8) { // Dikurangi: 0.4 -> 0.8
            const xOffset = offsetRadius * Math.sin(phi) * Math.cos(theta);
            const yOffset = offsetRadius * Math.sin(phi) * Math.sin(theta);
            const zOffset = offsetRadius * Math.cos(phi);
            pts.push({ 
              x: x * scale + xOffset, 
              y: y * scale + yOffset,
              z: zOffset,
              phase: Math.random() * Math.PI * 2 
            });
          }
        }
      }
    }
    
    // Inner layers untuk mengisi heart
    for (let s = 0.3; s < 0.9; s += 0.2) { // Dikurangi layer: step 0.15 -> 0.2
      for (let t = 0; t < Math.PI * 2; t += 0.15) { // Dikurangi: 0.12 -> 0.15
        const x = 16 * Math.pow(Math.sin(t), 3);
        const y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
        pts.push({ x: x * scale * s, y: y * scale * s, z: 0, phase: Math.random() * Math.PI * 2 });
      }
    }
    return pts;
  }, []);
  
  const innerPositions = useMemo(() => {
    const pts = [];
    const scale = 0.12;
    for (let t = 0; t < Math.PI * 2; t += 0.05) {
      const x = 16 * Math.pow(Math.sin(t), 3);
      const y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
      pts.push({ x: x * scale, y: y * scale, z: 0, phase: Math.random() * Math.PI * 2 });
    }
    return pts;
  }, []);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    
    positions.forEach((p, i) => {
      dummy.position.set(p.x, 4.5 + p.y, p.z); // Gunakan z koordinat
      const s = 0.055 * (0.9 + Math.sin(t * 2.5 + p.phase) * 0.15);
      dummy.scale.setScalar(s);
      dummy.updateMatrix();
      mesh.current.setMatrixAt(i, dummy.matrix);
    });
    mesh.current.instanceMatrix.needsUpdate = true;
    
    innerPositions.forEach((p, i) => {
      dummy.position.set(p.x, 4.5 + p.y, p.z); // Gunakan z koordinat
      const s = 0.04 * (1 + Math.sin(t * 3 + p.phase) * 0.2);
      dummy.scale.setScalar(s);
      dummy.updateMatrix();
      innerHeart.current.setMatrixAt(i, dummy.matrix);
    });
    innerHeart.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <>
      <instancedMesh ref={mesh} args={[sphereGeo, outerMaterial, positions.length]} />
      <instancedMesh ref={innerHeart} args={[sphereGeo, innerMaterial, innerPositions.length]} />
      
      {/* Nama 3D di tengah heart - billboard (selalu menghadap kamera) */}
      <NameBillboard />
      
      <pointLight position={[0, 4.5, 2]} intensity={15} color="#ffffff" distance={4} />
      <spotLight position={[0, 6, 2]} intensity={20} color="#ffffff" angle={0.5} penumbra={0.5} target-position={[0, 4.5, 0]} />
      
      {/* Glow sphere di tengah seperti semula */}
      <mesh position={[0, 4.5, 0]}>
        <sphereGeometry args={[2.5, 32, 32]} />
        <meshBasicMaterial color="#FF61F8" transparent opacity={0.15} />
      </mesh>
      <pointLight position={[0, 4.5, 0]} intensity={15} color="#FF61F8" distance={8} />
    </>
  );
};

// Nama yang selalu menghadap kamera (billboard)
const NameBillboard = () => {
  const ref = useRef<THREE.Group>(null!);
  
  useFrame(({ camera }) => {
    if (ref.current) {
      // Buat text selalu menghadap ke kamera
      ref.current.lookAt(camera.position);
    }
  });
  
  return (
    <group ref={ref} position={[0, 4.5, 0]}>
      <Text 
        fontSize={0.7} 
        color="#ffffff" 
        anchorX="center"
        anchorY="middle"
        outlineWidth={0.04}
        outlineColor="#ff66cc"
        fontWeight="bold"
        letterSpacing={0.08}
      >
        Laura
      </Text>
    </group>
  );
};

// Text neon yang mengorbit
const OrbitText = ({ text, radius, speed, offset = 0, height = 2 }: { text: string; radius: number; speed: number; offset?: number; height?: number }) => {
  const ref = useRef<THREE.Group>(null!);
  useFrame(({ clock }) => {
    ref.current.rotation.y = clock.getElapsedTime() * speed + offset;
  });
  return (
    <group ref={ref} position={[0, height, 0]}>
      <Text 
        position={[radius, 0, 0]} 
        fontSize={0.3} 
        color="#ff0066" 
        anchorX="center"
        outlineWidth={0.015}
        outlineColor="#ff99cc"
      >
        {text}
      </Text>
      <pointLight position={[radius, 0, 0]} intensity={2} color="#ff0066" distance={1.5} />
    </group>
  );
};

// Text romantis di sekitar galaxy
const GalaxyText = ({ text, radius, speed, offset = 0, height = -0.5 }: { text: string; radius: number; speed: number; offset?: number; height?: number }) => {
  const ref = useRef<THREE.Group>(null!);
  useFrame(({ clock }) => {
    ref.current.rotation.y = clock.getElapsedTime() * speed + offset;
  });
  return (
    <group ref={ref} position={[0, height, 0]}>
      <Text 
        position={[radius, 0, 0]} 
        fontSize={0.35} 
        color="#ffffff" 
        anchorX="center"
        outlineWidth={0.03}
        outlineColor="#ff0066"
        fontWeight="bold"
      >
        {text}
      </Text>
      <pointLight position={[radius, 0, 0]} intensity={8} color="#ff66ff" distance={2.5} />
      <pointLight position={[radius, 0, 0]} intensity={4} color="#ffffff" distance={1.5} />
    </group>
  );
};

// Auto camera rotation - 5 detik pertama
const AutoCameraRotation = () => {
  const [isActive, setIsActive] = React.useState(true);
  
  useFrame(({ camera, clock }) => {
    if (!isActive) return;
    
    const elapsed = clock.getElapsedTime();
    
    // Hanya rotate 5 detik pertama
    if (elapsed > 5) {
      setIsActive(false);
      return;
    }
    
    // Progress dari 0 ke 1 dalam 5 detik
    const progress = elapsed / 5;
    
    // Rotate dari atas ke tengah piringan (vertical)
    const radius = 15;
    const verticalAngle = progress * (Math.PI / 2); // Dari 0 (atas) ke PI/2 (samping)
    
    // Rotate dari kiri ke kanan (horizontal) - 2 putaran penuh
    const horizontalAngle = progress * Math.PI * 4; // 4 = 2 putaran penuh
    
    camera.position.x = Math.sin(horizontalAngle) * Math.sin(verticalAngle) * radius;
    camera.position.y = Math.cos(verticalAngle) * radius + 3; // Dari atas turun ke level piringan
    camera.position.z = Math.cos(horizontalAngle) * Math.sin(verticalAngle) * radius;
    camera.lookAt(0, 0, 0); // Lihat ke tengah piringan galaxy
  });
  
  return null;
};

export default function HeartScene() {
  return (
    <div style={{ 
      width: '100vw', 
      height: '100vh', 
      position: 'fixed', 
      top: 0, 
      left: 0, 
      margin: 0, 
      padding: 0, 
      overflow: 'hidden',
      backgroundColor: '#000000'
    }}>
      <Canvas 
        camera={{ position: [0, 8, 15], fov: 60 }} 
        style={{ width: '100%', height: '100%', display: 'block' }}
      >
        <color attach="background" args={['#000000']} />
        <ambientLight intensity={0.5} />
        
        <Galaxy />
        
        <GalaxyText text="Forever Yours" radius={4.5} speed={0.15} offset={0} height={-0.5} />
        <GalaxyText text="My Universe" radius={5.5} speed={-0.12} offset={Math.PI / 2.5} height={-0.5} />
        <GalaxyText text="Endless Love" radius={6.5} speed={0.1} offset={Math.PI} height={-0.5} />
        <GalaxyText text="You & Me" radius={7.5} speed={-0.08} offset={Math.PI * 1.3} height={-0.5} />
        <GalaxyText text="Together Always" radius={8.5} speed={0.06} offset={Math.PI * 1.7} height={-0.5} />
        
        <HeartParticle />
        <PhotoRing />
        
        
        <OrbitText text="ALWAYS WITH YOU" radius={5} speed={0.12} offset={0} height={3.5} />
        <OrbitText text="ETERNAL LOVE" radius={6} speed={-0.1} offset={Math.PI / 2} height={3} />
        <OrbitText text="INFINITE ∞" radius={7} speed={0.08} offset={Math.PI} height={2.5} />
        <OrbitText text="MY HEART IS YOURS" radius={8} speed={-0.06} offset={Math.PI * 1.5} height={2} />
        
        <Stars radius={100} depth={80} count={5000} factor={4} saturation={0} fade speed={2} />
        <AutoCameraRotation />
        <OrbitControls enableZoom enablePan={false} minPolarAngle={0} maxPolarAngle={Math.PI} />
      </Canvas>
    </div>
  );
}