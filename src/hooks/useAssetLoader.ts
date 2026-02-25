"use client";

import { useEffect, useState, useRef } from "react";
import { GAME_CONFIG } from "@/config/gameConfig";

export interface GameAssets {
  characterImg: HTMLImageElement | null;
  backgroundImg: HTMLImageElement | null;
  pipeTopImg: HTMLImageElement | null;
  pipeBottomImg: HTMLImageElement | null;
  sounds: {
    flap: HTMLAudioElement | null;
    score: HTMLAudioElement | null;
    hit: HTMLAudioElement | null;
    die: HTMLAudioElement | null;
  };
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    if (!src) return reject(new Error("No src"));
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Failed to load: ${src}`));
    img.src = src;
  });
}

function loadAudio(src: string): HTMLAudioElement | null {
  if (!src) return null;
  try {
    const audio = new Audio(src);
    audio.preload = "auto";
    return audio;
  } catch {
    return null;
  }
}

/**
 * Preloads all game assets (images + audio) from GAME_CONFIG.
 * Returns { assets, loaded } — loaded is true once all attempts complete.
 * Missing assets gracefully resolve to null (fallback rendering).
 */
export function useAssetLoader() {
  const [loaded, setLoaded] = useState(false);
  const assetsRef = useRef<GameAssets>({
    characterImg: null,
    backgroundImg: null,
    pipeTopImg: null,
    pipeBottomImg: null,
    sounds: { flap: null, score: null, hit: null, die: null },
  });

  useEffect(() => {
    let cancelled = false;

    async function load() {
      const [charResult, bgResult, ptResult, pbResult] =
        await Promise.allSettled([
          loadImage(GAME_CONFIG.characterSrc),
          loadImage(GAME_CONFIG.backgroundSrc),
          loadImage(GAME_CONFIG.pipeTopSrc),
          loadImage(GAME_CONFIG.pipeBottomSrc),
        ]);

      if (cancelled) return;

      assetsRef.current = {
        characterImg:
          charResult.status === "fulfilled" ? charResult.value : null,
        backgroundImg:
          bgResult.status === "fulfilled" ? bgResult.value : null,
        pipeTopImg:
          ptResult.status === "fulfilled" ? ptResult.value : null,
        pipeBottomImg:
          pbResult.status === "fulfilled" ? pbResult.value : null,
        sounds: {
          flap: loadAudio(GAME_CONFIG.sounds.flap),
          score: loadAudio(GAME_CONFIG.sounds.score),
          hit: loadAudio(GAME_CONFIG.sounds.hit),
          die: loadAudio(GAME_CONFIG.sounds.die),
        },
      };

      setLoaded(true);
    }

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  return { assets: assetsRef.current, loaded };
}

/** Play a sound effect safely (resets to start, handles errors) */
export function playSound(audio: HTMLAudioElement | null) {
  if (!audio) return;
  try {
    audio.currentTime = 0;
    audio.play().catch(() => {
      /* Autoplay blocked — silent fallback */
    });
  } catch {
    /* Silent fallback */
  }
}
