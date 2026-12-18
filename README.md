# AfterDLifex.github.io

> Personal developer portfolio and extension hub.

**Live site:** [afterdlifex.github.io](https://AfterDLifex.github.io)

## What's Here

This repo powers my portfolio site — a single-page showcase of my work:

- 🎨 **[Cosmic Dark Themes](https://github.com/AfterDLifex/cosmic-dark-themes)** — 25 VS Code themes on Open VSX
- 📦 **Afterbox** — Tauri v2 + Angular desktop workspace manager
- 🧘 **Zen Portfolio** — Futuristic calm portfolio app
- ⏱️ **TruTimer** — Time tracking with Rust watchdog sidecar

## Tech

- Angular (standalone components, signals)
- TypeScript / SCSS
- Three.js cosmic background
- Canvas particle system
- Glassmorphism UI
- Custom cursor & scroll animations
- Fully responsive

## Development

```bash
npm install
npm start        # ng serve → http://localhost:4200
npm run build    # production build → dist/afterdlifex/browser
```

## Deployment

Pushing to `main` triggers `.github/workflows/deploy.yml`, which builds the
app and deploys `dist/afterdlifex/browser` to GitHub Pages automatically.

## License

MIT — feel free to fork the structure, swap in your own content.
