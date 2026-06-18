import { useCursor, useTexture } from '@react-three/drei';
import { Canvas, useFrame } from '@react-three/fiber';
import { Suspense, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';

function createNebulaTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  const gradient = ctx.createRadialGradient(256, 256, 20, 256, 256, 260);
  gradient.addColorStop(0, 'rgba(109, 252, 255, 0.62)');
  gradient.addColorStop(0.28, 'rgba(160, 99, 255, 0.45)');
  gradient.addColorStop(0.55, 'rgba(255, 91, 205, 0.24)');
  gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 60; i += 1) {
    ctx.globalAlpha = Math.random() * 0.24;
    ctx.fillStyle = i % 2 ? '#6dfcff' : '#ff7ce8';
    ctx.beginPath();
    ctx.ellipse(
      80 + Math.random() * 360,
      80 + Math.random() * 360,
      20 + Math.random() * 90,
      8 + Math.random() * 40,
      Math.random() * Math.PI,
      0,
      Math.PI * 2,
    );
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function StarField() {
  const pointsRef = useRef();
  const geometry = useMemo(() => {
    const positions = [];
    const colors = [];
    const colorChoices = [
      new THREE.Color('#8ff6ff'),
      new THREE.Color('#b38cff'),
      new THREE.Color('#ffffff'),
      new THREE.Color('#ffd07a'),
      new THREE.Color('#ff7cdf'),
    ];

    for (let i = 0; i < 3600; i += 1) {
      const radius = 14 + Math.random() * 30;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      positions.push(
        radius * Math.sin(phi) * Math.cos(theta),
        radius * Math.sin(phi) * Math.sin(theta) * 0.72,
        radius * Math.cos(phi) - 12,
      );
      const color = colorChoices[Math.floor(Math.random() * colorChoices.length)];
      colors.push(color.r, color.g, color.b);
    }

    const buffer = new THREE.BufferGeometry();
    buffer.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    buffer.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    return buffer;
  }, []);

  useFrame(({ clock }) => {
    if (!pointsRef.current) return;
    pointsRef.current.rotation.y = clock.elapsedTime * 0.018;
    pointsRef.current.rotation.x = Math.sin(clock.elapsedTime * 0.09) * 0.035;
  });

  return (
    <points ref={pointsRef} geometry={geometry}>
      <pointsMaterial
        size={0.048}
        vertexColors
        transparent
        opacity={0.88}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

function NebulaClouds() {
  const groupRef = useRef();
  const texture = useMemo(createNebulaTexture, []);

  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    groupRef.current.rotation.z = Math.sin(clock.elapsedTime * 0.07) * 0.05;
    groupRef.current.rotation.y = clock.elapsedTime * 0.01;
  });

  const clouds = [
    { position: [-5.8, 1.3, -7.5], scale: [8.4, 4.7, 1], rotation: [0, 0, 0.28] },
    { position: [5.5, -1.2, -8.4], scale: [7.6, 4.1, 1], rotation: [0, 0, -0.38] },
    { position: [0, -3.2, -6.8], scale: [9.5, 2.4, 1], rotation: [0, 0, 0.02] },
  ];

  return (
    <group ref={groupRef}>
      {clouds.map((cloud) => (
        <sprite
          key={`${cloud.position.join('-')}`}
          position={cloud.position}
          scale={cloud.scale}
          rotation={cloud.rotation}
        >
          <spriteMaterial
            map={texture}
            transparent
            opacity={0.68}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </sprite>
      ))}
    </group>
  );
}

function CosmicRing() {
  const ref = useRef();
  const points = useMemo(() => {
    const curvePoints = [];
    for (let i = 0; i < 220; i += 1) {
      const angle = (i / 220) * Math.PI * 2;
      const radius = 4.8 + Math.sin(angle * 3) * 0.18;
      curvePoints.push(new THREE.Vector3(Math.cos(angle) * radius, -2.15, Math.sin(angle) * 0.82 - 0.8));
    }
    return curvePoints;
  }, []);

  useFrame(({ clock }) => {
    if (!ref.current) return;
    ref.current.rotation.y = Math.sin(clock.elapsedTime * 0.14) * 0.08;
    ref.current.position.y = Math.sin(clock.elapsedTime * 0.75) * 0.03;
  });

  return (
    <group ref={ref} rotation={[0.08, 0, 0]}>
      <line>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[new Float32Array(points.flatMap((point) => point.toArray())), 3]}
          />
        </bufferGeometry>
        <lineBasicMaterial color="#8ff6ff" transparent opacity={0.32} />
      </line>
      <line scale={[1.11, 1, 1.14]}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[new Float32Array(points.flatMap((point) => point.toArray())), 3]}
          />
        </bufferGeometry>
        <lineBasicMaterial color="#ff7ce8" transparent opacity={0.24} />
      </line>
    </group>
  );
}

function GlowingFrame({ width, height, active }) {
  const shape = useMemo(() => {
    const radius = 0.13;
    const x = -width / 2;
    const y = -height / 2;
    const path = new THREE.Shape();
    path.moveTo(x + radius, y);
    path.lineTo(x + width - radius, y);
    path.quadraticCurveTo(x + width, y, x + width, y + radius);
    path.lineTo(x + width, y + height - radius);
    path.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
    path.lineTo(x + radius, y + height);
    path.quadraticCurveTo(x, y + height, x, y + height - radius);
    path.lineTo(x, y + radius);
    path.quadraticCurveTo(x, y, x + radius, y);
    return path;
  }, [height, width]);

  return (
    <line position={[0, 0, 0.035]}>
      <bufferGeometry attach="geometry" setFromPoints={shape.getPoints(80)} />
      <lineBasicMaterial color={active ? '#fff2b2' : '#9cf8ff'} transparent opacity={active ? 0.95 : 0.64} />
    </line>
  );
}

function PhotoCard({ photo, index, active, position, rotation, size, onSelect, main = false, zoom = 1 }) {
  const meshRef = useRef();
  const [hovered, setHovered] = useState(false);
  const texture = useTexture(photo.src);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  useCursor(hovered);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (meshRef.current) {
      meshRef.current.position.y = position[1] + Math.sin(t * 0.92 + index * 0.8) * (main ? 0.045 : 0.1);
      meshRef.current.rotation.z = rotation[2] + Math.sin(t * 0.5 + index) * (main ? 0.012 : 0.04);
      meshRef.current.scale.setScalar((hovered ? 1.05 : 1) * (main ? zoom : 1));
    }
  });

  return (
    <group
      ref={meshRef}
      position={position}
      rotation={rotation}
      onPointerOver={(event) => {
        event.stopPropagation();
        setHovered(true);
      }}
      onPointerOut={() => setHovered(false)}
      onClick={(event) => {
        event.stopPropagation();
        onSelect(index);
      }}
    >
      <mesh position={[0, 0, -0.04]} scale={[size[0] + 0.24, size[1] + 0.24, 1]}>
        <planeGeometry args={[1, 1, 1, 1]} />
        <meshBasicMaterial
          color={active ? '#7554ff' : '#203058'}
          transparent
          opacity={main ? 0.5 : 0.34}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
      <mesh position={[0, 0, -0.026]} scale={[size[0] + 0.1, size[1] + 0.1, 1]}>
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial color="#09101f" transparent opacity={0.76} />
      </mesh>
      <mesh scale={size}>
        <planeGeometry args={[1, 1, 20, 20]} />
        <meshBasicMaterial map={texture} toneMapped={false} side={THREE.DoubleSide} />
      </mesh>
      <GlowingFrame width={size[0] + 0.12} height={size[1] + 0.12} active={active || hovered} />
      {main && (
        <group position={[-size[0] / 2 + 0.28, -size[1] / 2 + 0.34, 0.08]}>
          <mesh scale={[size[0] - 0.34, 0.42, 1]} position={[size[0] / 2 - 0.13, -0.02, -0.02]}>
            <planeGeometry args={[1, 1]} />
            <meshBasicMaterial color="#050a18" transparent opacity={0.56} />
          </mesh>
        </group>
      )}
    </group>
  );
}

function SceneContent({ photos, activeIndex, onSelect, zoom }) {
  return (
    <>
      <color attach="background" args={['#020613']} />
      <ambientLight intensity={0.72} />
      <pointLight color="#80f7ff" position={[-4, 3.6, 2.2]} intensity={2.7} />
      <pointLight color="#ff73df" position={[4.2, -1.8, 2.6]} intensity={1.75} />
      <pointLight color="#f7c56a" position={[0.2, 2.8, 3]} intensity={0.8} />
      <StarField />
      <NebulaClouds />
      <CosmicRing />
    </>
  );
}

export default function UniverseScene({ photos, activeIndex, onSelect, zoom }) {
  return (
    <Canvas
      className="universe-canvas"
      camera={{ position: [0, 0.28, 7.2], fov: 46 }}
      dpr={[1, 1.7]}
      gl={{ antialias: true, alpha: false }}
    >
      <Suspense fallback={null}>
        <SceneContent photos={photos} activeIndex={activeIndex} onSelect={onSelect} zoom={zoom} />
      </Suspense>
    </Canvas>
  );
}
