/**
 * ═══════════════════════════════════════════════════════════════
 * GAME ENGINE — Pure functions for Flappy Bird game logic
 * ═══════════════════════════════════════════════════════════════
 *
 * Zero React dependency. Every function takes state in, returns
 * new state out. This makes the logic easy to test and reason about.
 */

import { GAME_CONFIG } from "@/config/gameConfig";

// ─── Types ───────────────────────────────────────────────────

export type GamePhase = "idle" | "playing" | "dead";

export interface Pipe {
  /** X position of the pipe's left edge */
  x: number;
  /** Height of the top pipe (gap starts below this) */
  topHeight: number;
  /** Whether the player has already passed this pipe (for scoring) */
  scored: boolean;
}

export interface Bird {
  x: number;
  y: number;
  velocity: number;
  /** Rotation in radians, derived from velocity */
  rotation: number;
}

export interface GameState {
  bird: Bird;
  pipes: Pipe[];
  score: number;
  phase: GamePhase;
  /** Frame counter — used for pipe spawn timing */
  frameCount: number;
}

// ─── Constants (derived from config) ─────────────────────────

const {
  canvasWidth,
  canvasHeight,
  birdSize,
  gravity,
  jumpVelocity,
  pipeGap,
  pipeSpeed,
  pipeWidth,
  pipeSpawnInterval,
} = GAME_CONFIG;

const BIRD_X = canvasWidth * 0.25; // Bird stays at 25% from left

// ─── State Factory ───────────────────────────────────────────

export function createInitialState(): GameState {
  return {
    bird: {
      x: BIRD_X,
      y: canvasHeight / 2,
      velocity: 0,
      rotation: 0,
    },
    pipes: [],
    score: 0,
    phase: "idle",
    frameCount: 0,
  };
}

// ─── State Transitions ──────────────────────────────────────

/** Apply a jump impulse to the bird */
export function jump(state: GameState): GameState {
  if (state.phase === "dead") return state;

  // If idle, start the game
  const phase: GamePhase = state.phase === "idle" ? "playing" : state.phase;

  return {
    ...state,
    phase,
    bird: {
      ...state.bird,
      velocity: jumpVelocity,
    },
  };
}

/** Advance the game by one frame */
export function tick(state: GameState): GameState {
  if (state.phase !== "playing") return state;

  const frameCount = state.frameCount + 1;

  // ── Bird physics ──
  const newVelocity = state.bird.velocity + gravity;
  const newY = state.bird.y + newVelocity;
  // Clamp rotation between -30° and 90°
  const targetRotation = Math.min(Math.max(newVelocity * 0.06, -0.5), 1.5);
  const newRotation =
    state.bird.rotation + (targetRotation - state.bird.rotation) * 0.15;

  const bird: Bird = {
    ...state.bird,
    y: newY,
    velocity: newVelocity,
    rotation: newRotation,
  };

  // ── Move pipes left & remove off-screen ones ──
  let pipes = state.pipes
    .map((p) => ({ ...p, x: p.x - pipeSpeed }))
    .filter((p) => p.x + pipeWidth > -10);

  // ── Spawn new pipe ──
  if (frameCount % pipeSpawnInterval === 0) {
    pipes = [...pipes, createPipe()];
  }

  // ── Score ──
  let score = state.score;
  pipes = pipes.map((p) => {
    if (!p.scored && p.x + pipeWidth < bird.x) {
      score++;
      return { ...p, scored: true };
    }
    return p;
  });

  // ── Collision ──
  const newState: GameState = { bird, pipes, score, phase: "playing", frameCount };

  if (checkCollision(newState)) {
    return { ...newState, phase: "dead" };
  }

  return newState;
}

// ─── Helpers ─────────────────────────────────────────────────

function createPipe(): Pipe {
  const minTop = 60;
  const maxTop = canvasHeight - pipeGap - 60;
  const topHeight = Math.floor(Math.random() * (maxTop - minTop)) + minTop;

  return {
    x: canvasWidth + 10,
    topHeight,
    scored: false,
  };
}

function checkCollision(state: GameState): boolean {
  const { bird, pipes } = state;
  const halfSize = birdSize / 2;

  // Bird hitbox (slightly smaller than visual for fairness)
  const bLeft = bird.x - halfSize + 4;
  const bRight = bird.x + halfSize - 4;
  const bTop = bird.y - halfSize + 4;
  const bBottom = bird.y + halfSize - 4;

  // Floor / ceiling
  if (bTop <= 0 || bBottom >= canvasHeight) {
    return true;
  }

  // Pipes
  for (const pipe of pipes) {
    const pLeft = pipe.x;
    const pRight = pipe.x + pipeWidth;

    // Top pipe rect
    const topBottom = pipe.topHeight;
    // Bottom pipe rect
    const bottomTop = pipe.topHeight + pipeGap;

    // Check overlap with top pipe
    if (bRight > pLeft && bLeft < pRight && bTop < topBottom) {
      return true;
    }
    // Check overlap with bottom pipe
    if (bRight > pLeft && bLeft < pRight && bBottom > bottomTop) {
      return true;
    }
  }

  return false;
}
