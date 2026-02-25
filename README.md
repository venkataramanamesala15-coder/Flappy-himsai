# 🐦 Flappy Meme

**A customizable Flappy Bird clone template.** Fork it, swap the character for any meme (Allu Arjun, Elon Musk, your cat...), and deploy your own version on Vercel in minutes. **No coding required for basic customizations!**

Built with **Next.js 16** (App Router) · **TypeScript** · **Tailwind CSS** · **HTML5 Canvas**

> 🎮 **[Live Demo →](https://your-project.vercel.app)** *(deploy your own to get this link!)*

---

## ✨ Features

- 🎮 Classic Flappy Bird gameplay (gravity, jump, pipes, score)
- 🖼️ **Swap the bird for any meme character** — just replace one PNG file
- 🎵 Custom sound effects support
- 📱 Works on desktop (Space/Click) and mobile (Tap)
- 🏆 High score saved in localStorage
- 📤 Share your score button (native share on mobile)
- ⚡ 60fps smooth game loop with requestAnimationFrame
- 🎨 Beautiful dark-themed UI with glassmorphism overlays
- 🚀 One-click deploy to Vercel

---

## 🚀 Deploy Your Own Version (5 Steps)

### 1. Fork this repo
Click the **Fork** button on GitHub.

### 2. Replace the assets
Swap files in `/public/assets/` with your own:

| File | Description | Recommended |
|------|-------------|-------------|
| `character.png` | Your meme character sprite | 50×50px transparent PNG |
| `background.png` | Game background | 400×600px |
| `pipe-top.jpg` | Top pipe image | 60px wide |
| `pipe-bottom.jpg` | Bottom pipe image | 60px wide |
| `flap.mp3` | Jump sound effect | Short .mp3 |
| `score.mp3` | Score sound effect | Short .mp3 |
| `hit.mp3` | Collision sound effect | Short .mp3 |
| `die.mp3` | Death sound effect | Short .mp3 |

> 💡 **Tip:** Sound files are optional. The game works silently without them.

### 3. (Optional) Edit the config
Open `src/config/gameConfig.ts` and tweak:

```ts
export const GAME_CONFIG = {
  title: "Flappy Aathu",       // ← Your game name
  gravity: 0.45,               // ← Higher = falls faster
  jumpVelocity: -7.5,          // ← More negative = jumps higher
  pipeGap: 150,                // ← Bigger = easier
  pipeSpeed: 2.5,              // ← Higher = harder
  // ... see file for all options
};
```

### 4. Commit & Push
```bash
git add .
git commit -m "My custom flappy meme!"
git push
```

### 5. Deploy to Vercel
Go to [vercel.com/new](https://vercel.com/new) → Import your repo → Deploy! 🎉

---

## 🛠️ Local Development

```bash
# Install dependencies
pnpm install

# Start dev server
pnpm dev

# Build for production
pnpm build
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 📁 Project Structure

```
flappy-bird/
├── public/assets/          ← 🎨 Replace these files!
│   ├── character.png
│   ├── background.png
│   ├── pipe-top.jpg
│   ├── pipe-bottom.jpg
│   └── *.mp3 (sound files)
├── src/
│   ├── app/
│   │   ├── page.tsx        ← Main game page
│   │   ├── layout.tsx      ← SEO metadata
│   │   └── globals.css     ← Styles
│   ├── components/
│   │   └── GameCanvas.tsx  ← Game rendering & UI
│   ├── config/
│   │   └── gameConfig.ts   ← ⚙️ Customize here!
│   ├── hooks/
│   │   ├── useAssetLoader.ts
│   │   └── useGameLoop.ts
│   └── lib/
│       └── gameEngine.ts   ← Pure game logic
└── package.json
```

---

## 🎮 Config Reference

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `title` | string | "Flappy Meme" | Game title on screens |
| `characterSrc` | string | "/assets/character.png" | Bird/character image |
| `backgroundSrc` | string | "/assets/background.png" | Background image |
| `birdSize` | number | 40 | Character size (px) |
| `gravity` | number | 0.45 | Fall acceleration |
| `jumpVelocity` | number | -7.5 | Jump strength |
| `pipeGap` | number | 150 | Gap between pipes |
| `pipeSpeed` | number | 2.5 | Pipe scroll speed |
| `pipeSpawnInterval` | number | 100 | Frames between pipes |
| `skyColor` | string | "#4EC5D4" | Fallback sky color |
| `enableHighScore` | boolean | true | localStorage high score |
| `enableShareResult` | boolean | true | Share button on game over |

---

## 🤝 Contributing

Found a bug or have an improvement? PRs welcome!

## 📄 License

MIT — do whatever you want with it! 🎉
