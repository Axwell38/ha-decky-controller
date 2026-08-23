# 🏠 HA Controller — Decky Loader Plugin

Control your **Home Assistant** switches and lights directly from your Steam Deck without leaving Gaming Mode.

![Plugin Preview](assets/preview.png)

---

## ✨ Features

- 💡 Toggle **switches** and **lights** on/off
- 🔆 **Brightness slider** for dimmable lights
- ⚙️ Choose which devices to display on the main screen
- 🔑 **OAuth login** — no token to copy manually
- 🔄 **Automatic token refresh** — stays connected permanently
- 💾 Persistent configuration across sessions

---

## 📋 Requirements

- Steam Deck with **[Decky Loader](https://decky.xyz)** installed
- Home Assistant instance accessible on your **local network**

---

## 🚀 Installation

### Manual install

1. Switch to **Desktop Mode** on your Steam Deck
2. Download the latest release ZIP from the [Releases page](https://github.com/Axwell38/ha-decky-controller/releases)
3. Extract the `ha-decky-controller` folder
4. Copy it to `~/homebrew/plugins/`
5. Restart Decky:
```bash
sudo systemctl restart plugin_loader
```

---

## 🔑 First Connection (OAuth)

No token to copy! Just:

1. Open the **Decky menu** (the `···` button on your Steam Deck)
2. Click **HA Controller → Parametres**
3. Click **"🔑 Se connecter à HA"**
4. Log in with your Home Assistant account in the browser
5. Done — the plugin stays connected automatically!

---

## ⚙️ Configuration

1. Go to **Parametres** in the plugin
2. Select which devices to display on the main screen
3. Click **Sauvegarder**

---

## ⌨️ Alternative Configuration (Terminal)

If OAuth doesn't work, configure manually in Desktop Mode:

```bash
mkdir -p ~/homebrew/settings/ha-controller
nano ~/homebrew/settings/ha-controller/settings.json
```

Paste this content with your values:

```json
{
  "ha_url": "http://192.168.1.XXX:8123",
  "ha_token": "YOUR_LONG_LIVED_TOKEN",
  "visible_entities": []
}
```

Save with **Ctrl+O** → Enter → **Ctrl+X**, then:

```bash
sudo systemctl restart plugin_loader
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
| "Parametres non configures" | Go to Settings and click "Se connecter à HA" |
| "Erreur HTTP 401" | Token expired — reconnect via OAuth |
| Connection timeout | Steam Deck and HA not on the same Wi-Fi |
| No devices shown | Check your entities are `switch.*` or `light.*` |
| OAuth browser doesn't open | Try the terminal configuration method |

---

## 🔄 Roadmap

- [ ] Auto-refresh entity states every X seconds
- [ ] HA Scenes/Scripts support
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

MIT License

---

## 🙏 Credits

- [Decky Loader](https://github.com/SteamDeckHomebrew/decky-loader) by SteamDeckHomebrew
- [Home Assistant](https://www.home-assistant.io/) REST API
- Inspired by the Decky plugin community

---

## ☕ Support

If you find this plugin useful, consider buying me a coffee!

[![ko-fi](https://ko-fi.com/img/githubbutton_sm.svg)](https://ko-fi.com/axwell38)
