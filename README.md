# Windows 7 Simulator

An interactive web-based recreation of the Windows 7 desktop experience. This is a visual and behavioral simulator, not an operating system.

## Visual fidelity is a first-class requirement

The project prioritizes the original Windows 7 visual language rather than a generic modern desktop with a blue background:

- Aero Glass: translucent surfaces, wallpaper blur, subtle highlights, gradients and layered shadows.
- Desktop artwork: high-resolution 16:9 wallpapers, correct crop behavior and selectable themes.
- Iconography: consistent Windows 7-era proportions, silhouettes, glossy highlights and recognizable application symbols.
- Start orb, Superbar/taskbar, notification area, clock and show-desktop strip.
- Start menu layout, search field, pinned programs and right-side system links.
- Window chrome: title bars, caption buttons, borders, active/inactive states and content surfaces.
- Typography, spacing, hover/pressed/focus states and motion tuned to the period.

## Stack

- React + TypeScript
- Vite
- CSS (custom Aero visual system)
- Lucide React for initial interface primitives; important Windows-specific artwork will be replaced with project-owned SVG assets.

## Run locally

```bash
npm install
npm run dev
```

Build:

```bash
npm run build
```

## Deploy

The production site is configured for Cloudflare Pages.

- Production branch: `main`
- Build command: `npm run build`
- Build output directory: `dist`

Production URL: https://windows-7-simulator.pages.dev

## Roadmap

1. Desktop shell, wallpaper treatment, desktop icons, Aero taskbar, Start menu and context menu.
2. Window manager: drag, resize, minimize, maximize, focus, taskbar previews and Aero Snap.
3. Windows Explorer and realistic shell navigation.
4. Built-in apps: Notepad, Paint, Calculator, Control Panel and Media Player.
5. Personalization, themes, wallpaper picker, sounds and persistent settings.
6. Logon, lock, shutdown and startup sequences.

## Asset policy

Use original project-created assets or properly licensed assets. Do not copy proprietary Windows system files or redistribute Microsoft artwork without the necessary rights. The goal is a faithful recreation of the visual language through independently authored artwork and code.
