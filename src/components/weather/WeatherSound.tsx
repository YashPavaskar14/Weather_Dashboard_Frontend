import { useEffect, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import type { AtmosphereState } from '@/lib/weatherTheme';

// Add the close-up sound for each scene to the quieter continuous wind or rain bed.
function sceneAccent(scene: AtmosphereState, rate: number) {
  const { condition, timeOfDay, seasonFeel } = scene;
  let filtered = 0, envelope = 0, phase = 0;
  const tau = Math.PI * 2;
  const tone = (hz: number) => Math.sin(phase += tau * hz / rate);
  const hush = (noise: number, cutoff: number) => (filtered += cutoff * (noise - filtered));
  switch (condition) {
    case 'drizzle':
      return (_t: number, noise: number) => {
        if (Math.random() < 9 / rate) envelope = 1;
        envelope *= 0.996;
        return 0.065 * envelope * tone(540 + 460 * envelope) + 0.012 * hush(noise, 0.13);
      };
    case 'rain':
      return (t: number, noise: number) => hush(noise, 0.19) * (0.07 + 0.035 * Math.sin(t * 1.8));
    case 'thunderstorm':
      return (t: number, noise: number) => hush(noise, 0.025) * (0.22 + 0.16 * Math.sin(t * 2.7));
    case 'snow':
      return (t: number, noise: number) => hush(noise, 0.013) * (0.18 + 0.14 * Math.cos(t * 1.4));
    case 'mist':
      return (t: number) => tone(365 + 48 * Math.sin(t * 6)) * 0.019 * Math.exp(-3 * (t % 3.5));
    case 'cloudy':
      return (t: number, noise: number) => hush(noise, 0.16) * (0.05 + 0.12 * Math.pow(0.5 + 0.5 * Math.sin(t * 1.8), 3));
    case 'partly-cloudy':
      if (timeOfDay !== 'dusk' && timeOfDay !== 'night') {
        return (t: number, noise: number) => 0.08 * hush(noise, 0.22) + 0.022 * tone(1600 + 450 * Math.sin(t * 18)) * Math.exp(-7 * (t % 2.3));
      }
  }
  if (timeOfDay === 'night' || timeOfDay === 'dusk' || seasonFeel === 'hot') {
    // Evening cricket phrases, slower night calls, and a continuous summer cicada trill.
    const hotDay = seasonFeel === 'hot' && timeOfDay === 'day';
    const pitch = hotDay ? 2600 : timeOfDay === 'night' ? 3200 : 2100;
    const period = hotDay ? 3.5 : timeOfDay === 'night' ? 1.4 : 0.875;
    return (t: number) => 0.045 * tone(pitch + 60 * Math.sin(t * 9))
      * Math.sin(t * (hotDay ? 150 : 88)) ** 2 * Math.exp(-(t % period) * (hotDay ? 0.55 : 5));
  }
  return (t: number) => {
    const beat = t % 3.5;
    const call = Math.max(0, 1 - Math.abs(beat - 0.21) / 0.16, 1 - Math.abs(beat - 0.52) / 0.12);
    return 0.045 * call ** 2 * tone(1750 + 700 * Math.sin(beat * 10));
  };
}

function playAmbience(ctx: AudioContext, scene: AtmosphereState, enhanced: boolean) {
  const { condition, timeOfDay, seasonFeel, windFactor, intensity } = scene;
  const wet = ['rain', 'drizzle', 'thunderstorm'].includes(condition);
  const open = condition === 'clear' || condition === 'partly-cloudy';
  const insects = open && (timeOfDay === 'night' || timeOfDay === 'dusk' || seasonFeel === 'hot');
  const birds = open && !insects && !scene.isDefault && seasonFeel !== 'freezing';
  const rate = 22050;
  const accent = enhanced ? sceneAccent(scene, rate) : null;
  const buffer = ctx.createBuffer(1, rate * 7, rate);
  const samples = buffer.getChannelData(0);
  let breeze = 0, tap = 0, phase = 0;
  const patter = { light: 80, moderate: 155, heavy: 245 }[intensity];
  const breezeLevel = condition === 'mist' ? 0.09 : condition === 'snow' ? 0.16 : 0.24;
  for (let i = 0; i < samples.length; i++) {
    const t = i / rate;
    const noise = Math.random() * 2 - 1;
    breeze += (noise - breeze) * 0.045;
    const gust = 0.7 + 0.3 * Math.sin(2 * Math.PI * t / 7);
    let value = breeze * breezeLevel * gust * (0.8 + windFactor * 0.35);
    if (wet) {
      tap *= 0.985;
      if (Math.random() < patter / rate) tap = 0.08 + Math.random() * 0.24;
      value += noise * (condition === 'drizzle' ? 0.028 : 0.07) + noise * tap * 0.34;
    }
    if (accent) value += accent(t, noise);
    else if (birds || insects) {
      const cycle = insects ? 0.7 : 3.5;
      const beat = t % cycle;
      const duration = insects ? 0.22 : 0.34;
      if (beat < duration) {
        const pitch = insects ? 3600 : 1750 + 950 * Math.sin(Math.PI * beat / duration);
        phase += 2 * Math.PI * pitch / rate;
        const pulse = insects ? Math.pow(Math.sin(2 * Math.PI * 20 * beat), 2) : 1;
        value += 0.032 * Math.sin(phase) * Math.sin(Math.PI * beat / duration) ** 2 * pulse;
      }
    }
    samples[i] = value * Math.min(1, i / 256, (samples.length - 1 - i) / 256);
  }
  const bed = ctx.createBufferSource();
  bed.buffer = buffer;
  bed.loop = true;
  const volume = ctx.createGain();
  volume.gain.setValueAtTime(0, ctx.currentTime);
  volume.gain.setTargetAtTime(wet ? 0.38 : 0.55, ctx.currentTime, 0.25);
  const rainFilter = ctx.createBiquadFilter();
  rainFilter.type = 'lowpass';
  rainFilter.frequency.value = condition === 'drizzle' ? 1800 : 2400;
  rainFilter.Q.value = 0.55;
  if (wet) bed.connect(rainFilter).connect(volume);
  else bed.connect(volume);
  volume.connect(ctx.destination);
  bed.start();

  // Filter the same rain signal into a short, delayed low-frequency roll.
  const low = ctx.createBiquadFilter();
  low.type = 'lowpass';
  low.frequency.value = 135;
  const rumble = ctx.createGain();
  rumble.gain.value = 0;
  function thunder() {
    const start = ctx.currentTime + 0.65 + Math.random() * 0.9;
    rumble.gain.setValueAtTime(0.001, start);
    rumble.gain.exponentialRampToValueAtTime(4, start + 0.32);
    rumble.gain.exponentialRampToValueAtTime(0.001, start + 3.3);
  }
  if (condition === 'thunderstorm') {
    bed.connect(low).connect(rumble).connect(ctx.destination);
    window.addEventListener('weather-thunder', thunder);
  }
  return () => {
    window.removeEventListener('weather-thunder', thunder);
    bed.stop();
    bed.disconnect();
    volume.disconnect();
    rainFilter.disconnect();
    low.disconnect();
    rumble.disconnect();
  };
}

export function useWeatherSound(atmosphere: AtmosphereState, enhanced = true) {
  const [context, setContext] = useState<AudioContext | null>(null);

  useEffect(() => {
    if (context) return playAmbience(context, atmosphere, enhanced);
  }, [context, atmosphere, enhanced]);

  useEffect(() => {
    if (!context) return;
    const visibility = () => {
      if (document.hidden) void context.suspend();
      else void context.resume();
    };
    document.addEventListener('visibilitychange', visibility);
    return () => {
      document.removeEventListener('visibilitychange', visibility);
      void context.close();
    };
  }, [context]);

  function toggleSound() {
    if (context) {
      setContext(null);
    } else {
      const audio = new AudioContext();
      void audio.resume().catch(() => setContext((current) => (current === audio ? null : current)));
      setContext(audio);
    }
  }

  return {
    soundOn: !!context,
    toggleSound,
    soundSupported: typeof AudioContext !== 'undefined',
  };
}

export function WeatherSound({ atmosphere, enhanced = true }: { atmosphere: AtmosphereState; enhanced?: boolean }) {
  const { soundOn, toggleSound, soundSupported } = useWeatherSound(atmosphere, enhanced);
  const Icon = soundOn ? Volume2 : VolumeX;
  return (
    <button
      type="button"
      onClick={toggleSound}
      aria-label="Weather sound"
      aria-pressed={soundOn}
      disabled={!soundSupported}
      className="inline-flex items-center gap-1.5 rounded-full bg-card hover:bg-secondary border border-white/10 px-3 py-2 text-xs font-medium shadow-lg"
    >
      <Icon className="h-3.5 w-3.5 text-primary" /> Sound {soundOn ? 'on' : 'off'}
    </button>
  );
}
