"use client";

import dynamic from "next/dynamic";

// Dynamically import the game canvas (client-only, uses Canvas API)
const GameCanvas = dynamic(() => import("@/components/GameCanvas"), {
  ssr: false,
  loading: () => (
    <div className="game-wrapper">
      <div className="game-container" style={{ width: "100%", height: "100%" }}>
        <div className="game-overlay">
          <div className="loading-spinner" />
          <p className="loading-text">Loading game...</p>
        </div>
      </div>
    </div>
  ),
});

export default function Home() {
  return (
    <main className="page-main">
      <GameCanvas />
    </main>
  );
}
