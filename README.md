# 📦 HA Controller — Guide d'installation

Plugin Decky Loader pour contrôler vos interrupteurs et lumières Home Assistant depuis le Steam Deck.

---

## 🔧 Pré-requis

- Steam Deck avec **Decky Loader** installé (https://decky.xyz)
- Home Assistant accessible en réseau local
- Un **Long-Lived Access Token** Home Assistant

---

## 🔑 Créer un token Home Assistant

1. Connecte-toi à Home Assistant dans un navigateur
2. Clique sur ton **profil** (en bas à gauche)
3. Descends jusqu'à **"Jetons d'accès longue durée"**
4. Clique **"Créer un jeton"**, donne-lui un nom (ex: `steam-deck`)
5. **Copie le token** — il ne sera affiché qu'une seule fois !

---

## 📁 Structure des fichiers

```
ha-controller/
├── main.py            ← Backend Python (logique HA)
├── plugin.json        ← Métadonnées du plugin
├── requirements.txt   ← Dépendance Python (aiohttp)
├── package.json       ← Config npm (frontend)
└── src/
    └── index.tsx      ← Interface React (UI du plugin)
```

---

## 🚀 Installation sur le Steam Deck

### Option A — Installation manuelle (recommandée pour débuter)

1. **Passe en mode Bureau** sur le Steam Deck (bouton Power → Mode Bureau)

2. **Ouvre un terminal** (Konsole)

3. **Copie le dossier du plugin** dans le répertoire Decky :
   ```bash
   cp -r ha-controller/ ~/homebrew/plugins/
   ```

4. **Installe la dépendance Python** :
   ```bash
   ~/homebrew/plugins/ha-controller/backend/pyenv/bin/pip install aiohttp
   ```

5. **Redémarre le service Decky** :
   ```bash
   sudo systemctl restart plugin_loader
   ```

6. Retourne en **mode Gaming** — le plugin apparaît dans le menu Decky (icône 🔌)

---

### Option B — Build depuis les sources (si tu veux modifier le code)

Tu as besoin de Node.js et pnpm installés :

```bash
# Depuis le dossier du plugin
pnpm install
pnpm build
```

Le dossier `dist/` généré contient le frontend compilé.

---

## ⚙️ Configuration dans le plugin

1. Ouvre le **menu Decky** (bouton `···` sur le Steam Deck)
2. Clique sur **HA Controller**
3. Clique sur **⚙️ Paramètres**
4. Renseigne :
   - **URL** : `http://192.168.1.XXX:8123` (IP locale de ton HA)
   - **Token** : colle le token copié précédemment
5. Clique **💾 Sauvegarder**
6. Retourne à l'écran principal → clique **🔄 Actualiser**

---

## 🐛 Dépannage

| Problème | Solution |
|---|---|
| "Paramètres non configurés" | Va dans ⚙️ Paramètres et sauvegarde URL + token |
| "Erreur HTTP 401" | Token invalide ou expiré — recrée-en un |
| "Erreur HTTP 404" | URL incorrecte — vérifie l'IP et le port |
| Timeout / connexion refusée | Steam Deck et HA pas sur le même réseau Wi-Fi |
| Aucun appareil affiché | Vérifie que tes entités sont de type `switch.*` ou `light.*` |

---

## 💡 Fonctionnalités

- ✅ Affichage séparé des interrupteurs et lumières
- ✅ Toggle on/off en un clic
- ✅ Actualisation manuelle
- ✅ Indicateur visuel de l'état (allumé/éteint)
- ✅ Configuration sauvegardée entre les sessions

---

## 🔄 Améliorations futures possibles

- Contrôle de la luminosité pour les lumières dimmables
- Rafraîchissement automatique toutes les X secondes
- Favoris / entités épinglées
- Groupes/pièces
