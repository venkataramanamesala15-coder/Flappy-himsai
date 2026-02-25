"use client";

import { useRef, useState, useCallback, useEffect } from "react";
import { GAME_CONFIG } from "@/config/gameConfig";
import {
  GameState,
  createInitialState,
  jump,
  tick,
} from "@/lib/gameEngine";
import { useAssetLoader, playSound, GameAssets } from "@/hooks/useAssetLoader";
import { useGameLoop } from "@/hooks/useGameLoop";

// ─── High Score Helpers ──────────────────────────────────────

const HS_KEY = "flappy-meme-highscore";

function getHighScore(): number {
  if (!GAME_CONFIG.enableHighScore) return 0;
  try {
    return parseInt(localStorage.getItem(HS_KEY) || "0", 10);
  } catch {
    return 0;
  }
}

function setHighScore(score: number) {
  if (!GAME_CONFIG.enableHighScore) return;
  try {
    const current = getHighScore();
    if (score > current) {
      localStorage.setItem(HS_KEY, String(score));
    }
  } catch {
    /* localStorage unavailable */
  }
}

// ─── Canvas Renderer ─────────────────────────────────────────

function renderFrame(
  ctx: CanvasRenderingContext2D,
  state: GameState,
  assets: GameAssets
) {
  const { canvasWidth: W, canvasHeight: H } = GAME_CONFIG;

  // ── Background ──
  if (assets.backgroundImg) {
    ctx.drawImage(assets.backgroundImg, 0, 0, W, H);
  } else {
    ctx.fillStyle = GAME_CONFIG.skyColor;
    ctx.fillRect(0, 0, W, H);
  }

  // ── Pipes ──
  for (const pipe of state.pipes) {
    const topH = pipe.topHeight;
    const bottomY = topH + GAME_CONFIG.pipeGap;
    const bottomH = H - bottomY;

    if (assets.pipeTopImg) {
      ctx.drawImage(
        assets.pipeTopImg,
        pipe.x,
        0,
        GAME_CONFIG.pipeWidth,
        topH
      );
    } else {
      // Fallback green pipe
      ctx.fillStyle = GAME_CONFIG.fallbackPipeColor;
      ctx.fillRect(pipe.x, 0, GAME_CONFIG.pipeWidth, topH);
      // Pipe cap
      ctx.fillStyle = "#246B3A";
      ctx.fillRect(pipe.x - 3, topH - 20, GAME_CONFIG.pipeWidth + 6, 20);
    }

    if (assets.pipeBottomImg) {
      ctx.drawImage(
        assets.pipeBottomImg,
        pipe.x,
        bottomY,
        GAME_CONFIG.pipeWidth,
        bottomH
      );
    } else {
      ctx.fillStyle = GAME_CONFIG.fallbackPipeColor;
      ctx.fillRect(pipe.x, bottomY, GAME_CONFIG.pipeWidth, bottomH);
      // Pipe cap
      ctx.fillStyle = "#246B3A";
      ctx.fillRect(pipe.x - 3, bottomY, GAME_CONFIG.pipeWidth + 6, 20);
    }
  }

  // ── Bird ──
  const { bird } = state;
  ctx.save();
  ctx.translate(bird.x, bird.y);
  ctx.rotate(bird.rotation);

  const halfSize = GAME_CONFIG.birdSize / 2;

  if (assets.characterImg) {
    ctx.drawImage(
      assets.characterImg,
      -halfSize,
      -halfSize,
      GAME_CONFIG.birdSize,
      GAME_CONFIG.birdSize
    );
  } else {
    // Fallback: draw a colorful circle
    ctx.fillStyle = GAME_CONFIG.fallbackBirdColor;
    ctx.beginPath();
    ctx.arc(0, 0, halfSize, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#B8860B";
    ctx.lineWidth = 2;
    ctx.stroke();
    // Eye
    ctx.fillStyle = "#fff";
    ctx.beginPath();
    ctx.arc(halfSize * 0.35, -halfSize * 0.2, halfSize * 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#000";
    ctx.beginPath();
    ctx.arc(halfSize * 0.45, -halfSize * 0.2, halfSize * 0.15, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();

  // ── Score (while playing) ──
  if (state.phase === "playing") {
    ctx.save();
    ctx.font = "bold 48px 'Arial', sans-serif";
    ctx.textAlign = "center";
    ctx.fillStyle = "#fff";
    ctx.strokeStyle = "#000";
    ctx.lineWidth = 4;
    ctx.strokeText(String(state.score), W / 2, 70);
    ctx.fillText(String(state.score), W / 2, 70);
    ctx.restore();
  }
}

// ─── Component ───────────────────────────────────────────────

export default function GameCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stateRef = useRef<GameState>(createInitialState());
  const [phase, setPhase] = useState<GameState["phase"]>("idle");
  const [finalScore, setFinalScore] = useState(0);
  const [highScore, setHigh] = useState(0);
  const { assets, loaded } = useAssetLoader();

  // Load high score on mount
  useEffect(() => {
    setHigh(getHighScore());
  }, []);

  // ── Jump handler ──
  const handleJump = useCallback(() => {
    const current = stateRef.current;
    if (current.phase === "dead") return;

    stateRef.current = jump(current);
    setPhase(stateRef.current.phase);
    playSound(assets.sounds.flap);
  }, [assets]);

  // ── Input events ──
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.code === "Space" || e.code === "ArrowUp") {
        e.preventDefault();
        handleJump();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [handleJump]);

  // ── Track previous score for sound ──
  const prevScoreRef = useRef(0);

  // ── Game loop ──
  useGameLoop(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const oldState = stateRef.current;
    const newState = tick(oldState);
    stateRef.current = newState;

    // Score sound
    if (newState.score > prevScoreRef.current) {
      playSound(assets.sounds.score);
    }
    prevScoreRef.current = newState.score;

    // Death detection
    if (oldState.phase === "playing" && newState.phase === "dead") {
      playSound(assets.sounds.hit);
      setTimeout(() => playSound(assets.sounds.die), 300);
      setPhase("dead");
      setFinalScore(newState.score);
      setHighScore(newState.score);
      setHigh(Math.max(getHighScore(), newState.score));
    }

    renderFrame(ctx, newState, assets);
  }, loaded && phase !== "dead");

  // ── Render idle/dead frames when not looping ──
  useEffect(() => {
    if (!loaded) return;
    if (phase === "idle" || phase === "dead") {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      renderFrame(ctx, stateRef.current, assets);
    }
  }, [loaded, phase, assets]);

  // ── Restart ──
  const restart = useCallback(() => {
    stateRef.current = createInitialState();
    prevScoreRef.current = 0;
    setPhase("idle");
    setFinalScore(0);
  }, []);

  // ── Share ──
  const shareResult = useCallback(() => {
    const title = GAME_CONFIG.title;
    const url = GAME_CONFIG.shareUrl || window.location.href;
    const text = `I scored ${finalScore} in ${title}! Can you beat me? 🐦`;

    if (navigator.share) {
      navigator.share({ title, text, url }).catch(() => {
        /* User cancelled */
      });
    } else {
      navigator.clipboard
        .writeText(`${text}\n${url}`)
        .then(() => alert("Score copied to clipboard!"))
        .catch(() => {
          /* Clipboard unavailable */
        });
    }
  }, [finalScore]);

  const { canvasWidth: W, canvasHeight: H } = GAME_CONFIG;

  return (
    <div className="game-wrapper">
      <div className="game-container" style={{ width: W, height: H }}>
        <canvas
          ref={canvasRef}
          width={W}
          height={H}
          onClick={handleJump}
          onTouchStart={(e) => {
            e.preventDefault();
            handleJump();
          }}
          className="game-canvas"
        />

        {/* ── Loading overlay ── */}
        {!loaded && (
          <div className="game-overlay">
            <div className="loading-spinner" />
            <p className="loading-text">Loading assets...</p>
          </div>
        )}

        {/* ── Start overlay ── */}
        {loaded && phase === "idle" && (
          <div className="game-overlay" onClick={handleJump}>
            <h1 className="game-title">{GAME_CONFIG.title}</h1>
            <div className="start-prompt">
              <span className="tap-icon">👆</span>
              <p>Tap, Click, or Press Space</p>
              <p className="start-sub">to start</p>
            </div>
            {highScore > 0 && (
              <p className="best-score">Best: {highScore}</p>
            )}
          </div>
        )}

        {/* ── Game Over overlay ── */}
        {phase === "dead" && (
          <div className="game-overlay game-over-overlay" onClick={restart}>
            <h2 className="game-over-title">Game Over</h2>
            <div className="score-card">
              <div className="score-row">
                <span>Score</span>
                <span className="score-value">{finalScore}</span>
              </div>
              {GAME_CONFIG.enableHighScore && (
                <div className="score-row">
                  <span>Best</span>
                  <span className="score-value best">{highScore}</span>
                </div>
              )}
            </div>
            <div className="button-group">
              <button onClick={restart} className="game-btn restart-btn">
                ▶ Play Again
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
