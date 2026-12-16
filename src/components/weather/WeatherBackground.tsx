import { useEffect, useRef, useState, type CSSProperties } from 'react';
import type { AtmosphereState, WeatherCondition } from '@/lib/weatherTheme';
import './weather-atmosphere.css';

const coverage: Record<WeatherCondition, number> = {
  clear: 0.17, 'partly-cloudy': 0.58, cloudy: 0.92, mist: 0.72,
  drizzle: 0.77, rain: 0.9, thunderstorm: 0.96, snow: 0.84,
};

function buildSnowflakeSprite(): HTMLCanvasElement {
  const size = 32;
  const sprite = document.createElement('canvas');
  sprite.width = size;
  sprite.height = size;
  const g = sprite.getContext('2d');
  if (!g) return sprite;
  const half = size / 2;
  const grad = g.createRadialGradient(half, half, 0, half, half, half);
  grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
  grad.addColorStop(0.28, 'rgba(244, 249, 255, 0.85)');
  grad.addColorStop(0.64, 'rgba(226, 240, 252, 0.28)');
  grad.addColorStop(1, 'rgba(226, 240, 252, 0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, size, size);
  return sprite;
}

function buildMistSprite(): HTMLCanvasElement {
  const size = 96;
  const sprite = document.createElement('canvas');
  sprite.width = size;
  sprite.height = size;
  const g = sprite.getContext('2d');
  if (!g) return sprite;
  const half = size / 2;
  const grad = g.createRadialGradient(half, half, 0, half, half, half);
  grad.addColorStop(0, 'rgba(226, 236, 245, 0.22)');
  grad.addColorStop(0.5, 'rgba(203, 218, 230, 0.1)');
  grad.addColorStop(1, 'rgba(203, 218, 230, 0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, size, size);
  return sprite;
}

function Precipitation({ condition, intensity, windFactor }: AtmosphereState) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const snow = condition === 'snow';
    const mist = condition === 'mist';
    const drizzle = condition === 'drizzle';
    const density = { light: 0.86, moderate: 1.35, heavy: 2.05 }[intensity];
    const snowSprite = snow ? buildSnowflakeSprite() : null;
    const mistSprite = mist ? buildMistSprite() : null;

    let width = 1, height = 1, time = 0, previous = 0, frame = 0;
    const layers = Array.from({ length: 3 }, (_, layer) => ({
      depth: 0.4 + layer * 0.35,
      particles: [] as { x: number; y: number; speed: number; phase: number; size: number; alpha: number }[],
    }));

    function resize() {
      width = window.innerWidth;
      height = window.innerHeight;
      const scale = Math.min(window.devicePixelRatio || 1, 1.25, Math.sqrt(1400000 / (width * height)));
      canvas!.width = Math.round(width * scale);
      canvas!.height = Math.round(height * scale);
      ctx!.setTransform(canvas!.width / width, 0, 0, canvas!.height / height, 0, 0);
      const gentle = motion.matches;
      for (const layer of layers) {
        const baseCount = mist ? 14 : Math.min(85, Math.max(17, width * height / 12500));
        const count = Math.ceil(baseCount * (mist ? 1 : density) * (gentle ? 0.3 : 1) / (0.55 + layer.depth));
        layer.particles = Array.from({ length: count }, () => ({
          x: Math.random() * width,
          y: mist ? height * (0.28 + Math.random() * 0.72) : Math.random() * (height + 32) - 32,
          speed: mist
            ? (10 + Math.random() * 14) * layer.depth * (gentle ? 0.35 : 1)
            : (snow ? 42 : drizzle ? 440 : 760) * layer.depth * (0.78 + Math.random() * 0.44) * (gentle ? 0.45 : 1),
          size: mist
            ? (95 + Math.random() * 130) * layer.depth
            : snow
            ? (2.2 + Math.random() * 3.8) * (0.7 + layer.depth * 0.85)
            : 1,
          phase: Math.random() * Math.PI * 2,
          alpha: mist
            ? 0.14 + layer.depth * 0.12
            : snow
            ? Math.min(0.92, (0.34 + Math.random() * 0.38) * (0.6 + layer.depth * 0.45))
            : 1,
        }));
      }
      restart();
    }

    function paint(dt: number) {
      time += dt;
      ctx!.clearRect(0, 0, width, height);
      ctx!.globalAlpha = 1;
      const gust = windFactor * (1 + 0.24 * Math.sin(time * 0.74) + 0.12 * Math.sin(time * 1.9));

      for (const { depth, particles } of layers) {
        if (mist && mistSprite) {
          for (const p of particles) {
            p.x += (p.speed + gust * 14 * depth) * dt;
            p.y += Math.sin(time * 0.45 + p.phase) * 4 * dt;
            if (p.x - p.size > width + 40) {
              p.x = -p.size - 40;
              p.y = height * (0.28 + Math.random() * 0.72);
            }
            ctx!.globalAlpha = p.alpha;
            ctx!.drawImage(mistSprite, p.x - p.size, p.y - p.size * 0.45, p.size * 2, p.size * 0.9);
          }
          continue;
        }

        if (snow && snowSprite) {
          for (const p of particles) {
            const swirl = Math.sin(time * (0.65 + p.size * 0.08) + p.phase) * (16 + depth * 14);
            const vx = depth * gust * 22 + swirl;
            p.x += vx * dt;
            p.y += p.speed * dt;
            if (p.y > height + 18) {
              p.y = -14 - Math.random() * 24;
              p.x = Math.random() * width;
            }
            if (p.x > width + 18) p.x -= width + 36;
            if (p.x < -18) p.x += width + 36;

            const r = p.size * (depth > 0.95 ? 1.55 : 1);
            ctx!.globalAlpha = depth > 0.95 ? p.alpha * 0.58 : p.alpha;
            ctx!.drawImage(snowSprite, p.x - r, p.y - r, r * 2, r * 2);
          }
          continue;
        }

        ctx!.beginPath();
        ctx!.lineWidth = (drizzle ? 0.6 : 0.85) * depth + 0.3;
        ctx!.strokeStyle = `rgba(226,237,245,${0.27 * depth + 0.12})`;
        for (const p of particles) {
          const vx = p.speed * gust * 0.16;
          p.x += vx * dt;
          p.y += p.speed * dt;
          if (p.y > height + 16) {
            p.y = -4 - Math.random() * 24;
            p.x = Math.random() * width;
          }
          if (p.x > width + 8) p.x -= width + 16;
          if (p.x < -8) p.x += width + 16;
          ctx!.moveTo(p.x, p.y);
          ctx!.lineTo(p.x - vx * 0.02, p.y - p.speed * 0.02);
        }
        ctx!.stroke();
      }
      ctx!.globalAlpha = 1;
    }

    function tick(now: number) {
      const interval = 1000 / 60;
      const elapsed = now - previous;
      if (elapsed >= interval - 0.5) {
        paint(Math.min(now - lastPaint, 80) / 1000);
        lastPaint = now;
        previous = now - (Math.max(0, elapsed - interval) % interval);
      }
      frame = requestAnimationFrame(tick);
    }

    function restart() {
      cancelAnimationFrame(frame);
      if (document.hidden) return;
      paint(0);
      previous = lastPaint = performance.now();
      frame = requestAnimationFrame(tick);
    }

    let lastPaint = 0;
    resize();
    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', restart);
    motion.addEventListener('change', resize);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', restart);
      motion.removeEventListener('change', resize);
    };
  }, [condition, intensity, windFactor]);
  return <canvas ref={ref} aria-hidden="true" className="absolute inset-0 h-full w-full pointer-events-none" />;
}

function StormLightning() {
  const [strike, setStrike] = useState<{ x: number; path: string } | null>(null);
  useEffect(() => {
    let timer: number;
    const flash = () => {
      if (!document.hidden) {
        let x = 50;
        let path = 'M50 0';
        let branch = '';
        for (let y = 8; y <= 80; y += 8) {
          x += Math.random() * 14 - 7;
          path += ` L${x} ${y}`;
          if (y === 24 || y === 48) {
            const reach = (y === 24 ? -1 : 1) * (6 + Math.random() * 8);
            branch += ` M${x} ${y} l${reach} 7 -2 4 ${reach * 0.65} 7`;
          }
        }
        setStrike({ x: Math.random() < 0.5 ? 8 + Math.random() * 14 : 78 + Math.random() * 14, path: path + branch });
        window.dispatchEvent(new Event('weather-thunder'));
      }
      timer = window.setTimeout(flash, 4200 + Math.random() * 4600);
    };
    timer = window.setTimeout(flash, 350);
    return () => window.clearTimeout(timer);
  }, []);
  if (!strike) return null;
  return (
    <div key={strike.path} className="weather-lightning" style={{ '--strike-x': `${strike.x}%` } as CSSProperties}>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute top-0 h-[64%] w-[24%]" style={{ left: `calc(${strike.x}% - 12%)` }}>
        <path d={strike.path} fill="none" stroke="#91b4ff" strokeOpacity=".28" strokeWidth="7" vectorEffect="non-scaling-stroke" />
        <path d={strike.path} fill="none" stroke="#eaf1ff" strokeWidth="2.3" vectorEffect="non-scaling-stroke" />
      </svg>
    </div>
  );
}

export function WeatherBackground({ atmosphere, enhanced = true }: { atmosphere: AtmosphereState; enhanced?: boolean }) {
  const { condition, timeOfDay, seasonFeel, windFactor, isDefault } = atmosphere;
  const night = timeOfDay === 'night';
  const openSky = condition === 'clear' || condition === 'partly-cloudy';
  const hasParticles = ['rain', 'drizzle', 'snow', 'thunderstorm', 'mist'].includes(condition);
  const style = {
    background: atmosphere.skyGradient,
    '--coverage': isDefault ? 0.22 : coverage[condition],
    '--drift': `${44 / (0.55 + windFactor)}s`,
    '--sun-x': timeOfDay === 'dawn' ? '17%' : '79%',
    '--sun-y': timeOfDay === 'day' || night ? '18%' : '73%',
  } as CSSProperties;
  return (
    <div
      aria-hidden="true"
      className="weather-sky fixed inset-0 z-0 overflow-hidden pointer-events-none"
      style={style}
      data-enhanced={enhanced}
      data-condition={condition}
      data-time={timeOfDay}
      data-night={night}
      data-hot={seasonFeel === 'hot'}
    >
      <div className="absolute inset-0" style={{ background: atmosphere.horizonGlow }} />
      {night && openSky && <div className="weather-stars" />}
      {openSky && !isDefault && <div className="weather-light" />}
      <div className="weather-cloud weather-cloud-far" />
      <div className="weather-cloud weather-cloud-near" />
      {condition === 'mist' && (
        <>
          <div className="weather-cloud weather-cloud-mist" />
          <div className="weather-mist-haze" />
        </>
      )}
      {condition === 'snow' && <div className="weather-winter-haze" />}
      {condition === 'thunderstorm' && <StormLightning />}
      <div className="absolute inset-0 bg-slate-950" style={{ opacity: atmosphere.scrimOpacity }} />
      {hasParticles && <Precipitation {...atmosphere} />}
    </div>
  );
}
