/**
 * ═══════════════════════════════════════════════════════════════
 * GAME CONFIGURATION — Edit this file to customize your game!
 * ═══════════════════════════════════════════════════════════════
 *
 * This is the ONLY file you need to change for basic customization.
 * Replace the asset paths to swap the character, background, pipes,
 * and sounds. Tweak the physics to change how the game feels.
 */

export const GAME_CONFIG = {
  // ─── Branding ────────────────────────────────────────────────
  /** Game title shown on the start & game-over screens */
  title: "Flappy Meme",
  /** URL to share (leave empty to auto-use current page URL) */
  shareUrl: "",

  // ─── Canvas ──────────────────────────────────────────────────
  canvasWidth: window.innerWidth,
  canvasHeight: window.innerHeight,

  // ─── Character (the "bird") ──────────────────────────────────
  /** Path to character sprite — transparent PNG, ideally ~50×50px */
  characterSrc: "/assets/character.png",
  /** Size of the character hitbox & sprite (width & height) */
  birdSize: 50,
  /** Fallback color if character image fails to load */
  fallbackBirdColor: "#FFD700",

  // ─── Background ──────────────────────────────────────────────
  /** Optional background image (leave empty for solid skyColor) */
  backgroundSrc: "/assets/background.png",
  /** Solid sky color used as fallback */
  skyColor: "#4EC5D4",

  // ─── Pipes ───────────────────────────────────────────────────
  /** Optional custom pipe images (leave empty for default green) */
  pipeTopSrc: "/assets/pipe-top.jpg",
  pipeBottomSrc: "/assets/pipe-bottom.jpg",
  pipeWidth: 100,
  /** Vertical gap between top and bottom pipes (pixels) */
  pipeGap: 200,
  /** Horizontal speed of pipe scrolling (pixels/frame) */
  pipeSpeed: 3,
  /** Frames between spawning new pipes */
  pipeSpawnInterval: 100,
  /** Fallback pipe color if images fail to load */
  fallbackPipeColor: "#2E8B57",

  // ─── Physics ─────────────────────────────────────────────────
  /** Downward acceleration per frame */
  gravity: 0.45,
  /** Upward velocity applied on jump (negative = up) */
  jumpVelocity: -7.5,

  // ─── Sounds ──────────────────────────────────────────────────
  /** Paths to short .mp3 sound effects in /public/assets/ */
  sounds: {
    flap: "/assets/flap.mp3",
    score: "/assets/score.mp3",
    hit: "/assets/hit.mp3",
    die: "/assets/die.mp3",
  },

  // ─── Features (toggle on/off) ────────────────────────────────
  /** Save & display high score using localStorage */
  enableHighScore: true,
  /** Show a "Share your score" button on game over */
  enableShareResult: true,
} as const;

/** Derived type for use in components */
export type GameConfig = typeof GAME_CONFIG;
