# Board Tycoon - Monopoly Game

A lightweight, mobile-friendly Monopoly-style board game built as a single-file H5 application, with both local multiplayer and online multiplayer modes.

## Features

- 2-4 players, mobile-first H5 design
- 4 themed maps: Food Street, Space Station, Magic Academy, Pirate Island
- Fate & Chance cards with unique effects per theme
- Item shop: barriers, remote dice, price boost cards, shields, bombs
- Sound effects (Web Audio API, no external files) and animations
- Haptic feedback on supported devices
- Responsive layout with safe area support for notched phones
- Landscape orientation warning for mobile

## Project Structure

```
.
+-- monopoly.html            # Local multiplayer version (same-screen, single file)
+-- online/
|   +-- server.js            # WebSocket game server (Express + ws)
|   +-- package.json         # Server dependencies
|   +-- public/
|       +-- index.html       # Online multiplayer client
+-- README.md
```

## Local Multiplayer (monopoly.html)

Open `monopoly.html` directly in any browser. 2-4 players share the same screen.

No build step or server required -- it is a single self-contained HTML file.

## Online Multiplayer

### Requirements

- Node.js >= 18

### Setup

```bash
cd online
npm install
npm start
```

The server starts on port 5005 by default (configurable via `PORT` env variable).

### How to Play

1. Open the game URL in your browser
2. Enter a nickname and create a room (host) or join with a 4-character room code
3. The host selects a map theme and starts the game when 2-4 players have joined
4. Share the room code with friends to join from their devices

### Architecture

- **Server-authoritative**: all game logic runs on the server to prevent cheating
- **WebSocket real-time**: game state updates are pushed to all connected players instantly
- **Event-driven animations**: the server sends event logs alongside state updates so clients can play smooth animations (dice roll, token movement, card reveal, etc.)
- **Room management**: create, join, and leave rooms; handle disconnections gracefully
- **Systemd service**: designed for persistent deployment on Linux servers

## Deployment

The online version can be deployed as a systemd service:

```ini
[Unit]
Description=Board Tycoon Online
After=network.target

[Service]
Type=simple
User=ubuntu
WorkingDirectory=/path/to/online
ExecStart=/usr/bin/node server.js
Restart=always
RestartSec=5
Environment=PORT=5005

[Install]
WantedBy=multi-user.target
```

For WebSocket support behind Nginx, use:

```nginx
location / {
    proxy_pass http://127.0.0.1:5005;
    proxy_http_version 1.1;
    proxy_set_header Upgrade $http_upgrade;
    proxy_set_header Connection "upgrade";
    proxy_read_timeout 86400s;
}
```

## Tech Stack

- Frontend: vanilla HTML5, CSS3, JavaScript (no frameworks)
- Audio: Web Audio API (procedural sound generation)
- Backend: Node.js, Express, ws (WebSocket library)
- Mobile: viewport-fit cover, safe-area-inset, touch-action manipulation, Vibration API

## License

MIT
