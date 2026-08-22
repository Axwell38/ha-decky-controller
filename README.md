# 🏠 HA Controller — Decky Loader Plugin

Control your **Home Assistant** switches and lights directly from your Steam Deck without leaving Gaming Mode.

![Plugin Preview](assets/preview.png)

---

## ✨ Features

- 💡 Toggle **switches** and **lights** on/off
- 🔆 **Brightness slider** for dimmable lights
- ⚙️ Choose which devices to display on the main screen
- 💾 Persistent configuration across sessions
- 🔒 Secure local connection via Long-Lived Access Token

---

## 📋 Requirements

- Steam Deck with **[Decky Loader](https://decky.xyz)** installed
- Home Assistant instance accessible on your **local network**
- A **Long-Lived Access Token** from Home Assistant

---

## 🔑 Create a Home Assistant Token

1. Open Home Assistant in a browser
2. Click your **profile** (bottom left)
3. Scroll down to **"Long-Lived Access Tokens"**
4. Click **"Create Token"**, give it a name (e.g. `steam-deck`)
5. **Copy the token** — it will only be shown once!

---

## 🚀 Installation

### Option A — Manual install

1. Switch to **Desktop Mode** on your Steam Deck
2. Download the latest release ZIP from the [Releases page](https://github.com/Axwell38/ha-decky-controller/releases)
3. Extract the `ha-decky-controller` folder
4. Copy it to `~/homebrew/plugins/`
5. Restart Decky:
```bash
sudo systemctl restart plugin_loader
```

### Option B — Build from source

Requirements: Node.js 20+, pnpm

```bash
git clone https://github.com/Axwell38/ha-decky-controller.git
cd ha-decky-controller
pnpm install
pnpm build
cp -r . ~/homebrew/plugins/ha-decky-controller
sudo systemctl restart plugin_loader
```

---

## ⚙️ Configuration

1. Open the **Decky menu** (the `···` button on your Steam Deck)
2. Click **HA Controller**
3. Click **Parametres** (Settings)
4. Enter:
   - **URL**: `http://192.168.1.XXX:8123` (your HA local IP)
   - **Token**: paste your Long-Lived Access Token
5. Select which devices to display on the main screen
6. Click **Sauvegarder** (Save)
7. Go back and click **Actualiser** (Refresh)

---
## ⌨️ Alternative Configuration (Terminal)

If the text fields are too small in the Decky menu, configure via terminal in Desktop Mode:

```bash
mkdir -p ~/homebrew/settings/ha-controller
nano ~/homebrew/settings/ha-controller/settings.json
```

Paste this content with your values:

```json
{
  "ha_url": "http://192.168.1.XXX:8123",
  "ha_token": "YOUR_TOKEN_HERE",
  "visible_entities": []
}
```

Save with **Ctrl+O** → Enter → **Ctrl+X**, then restart Decky:

```bash
sudo systemctl restart plugin_loader
```
## 📁 Project Structure

```
ha-decky-controller/
├── main.py          # Python backend — HA API communication
├── plugin.json      # Plugin metadata
├── package.json     # npm config
├── rollup.config.js # Build config
├── tsconfig.json    # TypeScript config
├── requirements.txt # Python dependencies
└── src/
    └── index.tsx    # React frontend (Decky UI)
```

---

## 🛠️ Supported Entities

| Type | Domain | Dimming |
|------|--------|---------|
| Switches | `switch.*` | ❌ |
| Lights (on/off) | `light.*` | ❌ |
| Lights (dimmable) | `light.*` with `brightness` | ✅ |

---

## 🐛 Troubleshooting

| Problem | Solution |
|---------|----------|
| "Parametres non configures" | Go to Settings and save URL + token |
| "Erreur HTTP 401" | Token is invalid — create a new one in HA |
| "Erreur HTTP 404" | Wrong URL — check IP and port |
| Connection timeout | Steam Deck and HA not on the same Wi-Fi |
| No devices shown | Check your entities are `switch.*` or `light.*` |

---

## 🔄 Roadmap

- [ ] Auto-refresh every X seconds
- [ ] HA Scenes/Scripts support
- [ ] Temperature/humidity sensors display
- [ ] RGB color control
- [ ] Decky Store submission

---

## 🤝 Contributing

Pull requests are welcome! For major changes, please open an issue first.

1. Fork the project
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📄 License

MIT License — see [LICENSE](LICENSE) for details.

---

## 🙏 Credits

- [Decky Loader](https://github.com/SteamDeckHomebrew/decky-loader) by SteamDeckHomebrew
- [Home Assistant](https://www.home-assistant.io/) REST API
- Inspired by the Decky plugin community

---

## ❤️ Supports

buymeacoffee.com/Shiroberto38
