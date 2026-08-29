# 🏠 HA Controller — Decky Loader Plugin

**FR** | [EN](#english)

Contrôlez vos interrupteurs et lumières Home Assistant directement depuis votre Steam Deck sans quitter le mode Gaming.

![Plugin Preview](assets/preview.png)

---

## ✨ Fonctionnalités

- 💡 Toggle **interrupteurs** et **lumières** on/off
- 🔆 **Slider de luminosité** pour les ampoules dimmables
- ⚙️ Choisissez quels appareils afficher sur l'écran principal
- 💾 Configuration persistante entre les sessions
- 🌐 Ouverture de HA directement dans le navigateur Steam
- 🔑 Deux méthodes de connexion : OAuth ou Token Long-Lived
- 🌍 Interface en Français et English

---

## 📋 Prérequis

- Steam Deck avec **[Decky Loader](https://decky.xyz)** installé
- Home Assistant accessible sur votre **réseau local**

---

## 🚀 Installation

1. Passez en **Mode Bureau** sur votre Steam Deck
2. Téléchargez le ZIP depuis la [page Releases](https://github.com/Axwell38/ha-decky-controller/releases)
3. Extrayez le dossier et copiez-le dans ~/homebrew/plugins/
4. Redémarrez Decky :
```bash
sudo systemctl restart plugin_loader
```

---

## ⚙️ Configuration

### Méthode 1 — Token Long-Lived ⭐ (Recommandée)

Le token Long-Lived ne expire **jamais** (valable 10 ans).

1. Dans Decky → **HA Controller → Paramètres**
2. Cliquez **"🌐 Ouvrir HA dans le navigateur"**
3. Allez dans votre **Profil** → **"Jetons d'accès longue durée"**
4. Cliquez **"Créer un jeton"**, nommez-le `Steam Deck`
5. **Copiez le token**
6. Revenez dans Decky → appuyez **longuement** dans le champ → **Paste**
7. Cliquez **💾 Sauvegarder le token**

### Méthode 2 — OAuth

Connexion simplifiée sans token à copier (expire toutes les 30 min, renouvelé automatiquement).

1. Dans Decky → **HA Controller → Paramètres**
2. Cliquez **"🔑 Se connecter à HA (OAuth)"**
3. Connectez-vous avec votre compte HA dans le navigateur
4. Revenez dans Decky — la connexion est automatique

---

## 🛠️ Appareils supportés

| Type | Domaine | Variateur |
|------|---------|-----------|
| Interrupteurs | switch.* | ❌ |
| Lumières on/off | light.* | ❌ |
| Lumières dimmables | light.* avec brightness | ✅ |

---

## 🐛 Dépannage

| Problème | Solution |
|---------|----------|
| "Non configuré" | Configurez le token dans Paramètres |
| "Erreur HTTP 401" | Token invalide — créez-en un nouveau |
| Timeout | Steam Deck et HA pas sur le même Wi-Fi |
| Aucun appareil | Vérifiez que vos entités sont switch.* ou light.* |

---

## 🔄 Roadmap

- [ ] Rafraîchissement automatique
- [ ] Scènes et scripts HA
- [ ] Capteurs température, humidité
- [ ] Soumission au Decky Store

---

## 📄 Licence — MIT

---

## 🙏 Crédits

- [Decky Loader](https://github.com/SteamDeckHomebrew/decky-loader)
- [Home Assistant](https://www.home-assistant.io/) REST API

---

Support buymeacoffee.com/Shiroberto38
---

# English

<a name="english"></a>

Control your **Home Assistant** switches and lights directly from your Steam Deck without leaving Gaming Mode.

---

## ✨ Features

- 💡 Toggle **switches** and **lights** on/off
- 🔆 **Brightness slider** for dimmable lights
- ⚙️ Choose which devices to display
- 💾 Persistent configuration
- 🌐 Open HA directly in the Steam browser
- 🔑 Two connection methods: OAuth or Long-Lived Token
- 🌍 French and English interface

---

## 📋 Requirements

- Steam Deck with **[Decky Loader](https://decky.xyz)** installed
- Home Assistant on your **local network**

---

## 🚀 Installation

1. Switch to **Desktop Mode**
2. Download the ZIP from the [Releases page](https://github.com/Axwell38/ha-decky-controller/releases)
3. Extract and copy to ~/homebrew/plugins/
4. Restart Decky:
```bash
sudo systemctl restart plugin_loader
```

---

## ⚙️ Configuration

### Method 1 — Long-Lived Token ⭐ (Recommended)

A Long-Lived Token **never expires** (valid 10 years).

1. In Decky → **HA Controller → Settings**
2. Click **"🌐 Open HA in browser"**
3. Go to your **Profile** → **"Long-Lived Access Tokens"**
4. Click **"Create Token"**, name it `Steam Deck`
5. **Copy the token**
6. Back in Decky → **long press** the token field → **Paste**
7. Click **💾 Save token**

### Method 2 — OAuth

No token to copy (expires every 30 min, auto-renewed).

1. In Decky → **HA Controller → Settings**
2. Click **"🔑 Connect to HA (OAuth)"**
3. Log in with your HA account in the browser
4. Return to Decky — connection is automatic

---

## 🛠️ Supported Entities

| Type | Domain | Dimming |
|------|--------|---------|
| Switches | switch.* | ❌ |
| Lights on/off | light.* | ❌ |
| Dimmable lights | light.* with brightness | ✅ |

---

## 🐛 Troubleshooting

| Problem | Solution |
|---------|----------|
| "Not configured" | Set up token in Settings |
| "HTTP Error 401" | Invalid token — create a new one |
| Timeout | Steam Deck and HA not on same Wi-Fi |
| No devices | Check entities are switch.* or light.* |

---

## 🔄 Roadmap

- [ ] Auto-refresh
- [ ] HA Scenes and Scripts
- [ ] Temperature/humidity sensors
- [ ] Decky Store submission

---

## 📄 License — MIT

---

## 🙏 Credits

- [Decky Loader](https://github.com/SteamDeckHomebrew/decky-loader)
- [Home Assistant](https://www.home-assistant.io/) REST API

Support buymeacoffee.com/Shiroberto38
