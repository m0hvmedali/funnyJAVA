import { useEffect, useRef } from 'react';
import { useGameStore } from '../../store/useGameStore';

const BGM_SRC = '/arpmedia-retro-arcade-game-music-577821.mp3';
const BGM_VOLUME = 0.22;

export default function BackgroundMusic() {
  const soundEnabled = useGameStore((state) => state.soundEnabled);
  const mentorSpeaking = useGameStore((state) => state.mentorSpeaking);
  const isLevel1FinaleOpen = useGameStore((state) => state.isLevel1FinaleOpen);

  const audioRef = useRef(null);
  const shouldPlayRef = useRef(soundEnabled && !mentorSpeaking && !isLevel1FinaleOpen);

  useEffect(() => {
    shouldPlayRef.current = soundEnabled && !mentorSpeaking && !isLevel1FinaleOpen;
  }, [soundEnabled, mentorSpeaking, isLevel1FinaleOpen]);

  useEffect(() => {
    const audio = new Audio(BGM_SRC);
    audio.loop = true;
    audio.volume = BGM_VOLUME;
    audio.preload = 'auto';
    audioRef.current = audio;

    const unlockPlayback = () => {
      if (!shouldPlayRef.current || !audioRef.current) return;
      audioRef.current
        .play()
        .then(() => {
          window.removeEventListener('pointerdown', unlockPlayback);
          window.removeEventListener('keydown', unlockPlayback);
        })
        .catch(() => {});
    };

    window.addEventListener('pointerdown', unlockPlayback, { passive: true });
    window.addEventListener('keydown', unlockPlayback, { passive: true });

    if (shouldPlayRef.current) {
      audio.play().catch(() => {});
    }

    return () => {
      window.removeEventListener('pointerdown', unlockPlayback);
      window.removeEventListener('keydown', unlockPlayback);
      audio.pause();
      audio.src = '';
      audioRef.current = null;
    };
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    if (soundEnabled && !mentorSpeaking && !isLevel1FinaleOpen) {
      audio.play().catch(() => {});
    } else {
      audio.pause();
    }
  }, [soundEnabled, mentorSpeaking, isLevel1FinaleOpen]);

  return null;
}
