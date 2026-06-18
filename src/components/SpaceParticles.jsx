import { useMemo } from 'react';

function random01(seed) {
  const value = Math.sin(seed * 997.31) * 10000;
  return value - Math.floor(value);
}

export default function SpaceParticles() {
  const particles = useMemo(
    () =>
      Array.from({ length: 230 }, (_, index) => ({
        id: index,
        x: random01(index + 7) * 100,
        y: random01(index + 29) * 100,
        size: 1.2 + random01(index + 53) * 3.8,
        delay: -random01(index + 79) * 4.8,
        duration: 2.2 + random01(index + 103) * 3.4,
        color: index % 9 === 0 ? '#ffd47a' : index % 6 === 0 ? '#ff75dd' : '#8ff6ff',
      })),
    [],
  );

  return (
    <div className="space-particles" aria-hidden="true">
      {particles.map((particle) => (
        <span
          key={particle.id}
          style={{
            '--x': `${particle.x}%`,
            '--y': `${particle.y}%`,
            '--size': `${particle.size}px`,
            '--delay': `${particle.delay}s`,
            '--duration': `${particle.duration}s`,
            '--particle-color': particle.color,
          }}
        />
      ))}
    </div>
  );
}
