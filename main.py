import decky_plugin
import aiohttp
import asyncio
import json
import os
from aiohttp import web

SETTINGS_FILE = os.path.expanduser("~/homebrew/settings/ha-controller/settings.json")
HA_MDNS = "http://homeassistant.local:8123"
CALLBACK_PORT = 39172

def load_settings():
    if os.path.exists(SETTINGS_FILE):
        with open(SETTINGS_FILE, "r") as f:
            return json.load(f)
    return {"ha_url": "", "ha_token": "", "visible_entities": []}

def save_settings_file(settings):
    os.makedirs(os.path.dirname(SETTINGS_FILE), exist_ok=True)
    with open(SETTINGS_FILE, "w") as f:
        json.dump(settings, f)

class Plugin:
    _oauth_token = None
    _oauth_server = None

    async def discover_ha(self):
        """Tente de découvrir HA via mDNS"""
        try:
            async with aiohttp.ClientSession() as session:
                async with session.get(f"{HA_MDNS}/api/", timeout=aiohttp.ClientTimeout(total=3)) as resp:
                    if resp.status in (200, 401):
                        return {"found": True, "url": HA_MDNS}
        except:
            pass
        return {"found": False}

    async def start_oauth(self):
        """Démarre le serveur OAuth et retourne l'URL d'auth HA"""
        self._oauth_token = None
        callback_url = f"http://localhost:{CALLBACK_PORT}/callback"
        client_id = f"http://localhost:{CALLBACK_PORT}/"

        # Démarre le serveur de callback
        if self._oauth_server is None:
            app = web.Application()
            app.router.add_get("/callback", self._oauth_callback)
            app.router.add_get("/", self._oauth_index)
            runner = web.AppRunner(app)
            await runner.setup()
            site = web.TCPSite(runner, "localhost", CALLBACK_PORT)
            await site.start()
            self._oauth_server = runner
            decky_plugin.logger.info(f"OAuth server started on port {CALLBACK_PORT}")

        # Construit l'URL d'auth HA
        settings = load_settings()
        ha_url = settings.get("ha_url") or HA_MDNS
        auth_url = (
            f"{ha_url}/auth/authorize"
            f"?client_id={client_id}"
            f"&redirect_uri={callback_url}"
            f"&response_type=code"
        )
        decky_plugin.logger.info(f"OAuth URL: {auth_url}")
        return {"auth_url": auth_url, "callback_url": callback_url}

    async def _oauth_index(self, request):
        return web.Response(text="HA Controller OAuth - En attente...", content_type="text/html")

    async def _oauth_callback(self, request):
        code = request.query.get("code")
        if not code:
            return web.Response(text="Erreur: pas de code", status=400)

        settings = load_settings()
        ha_url = settings.get("ha_url") or HA_MDNS
        client_id = f"http://localhost:{CALLBACK_PORT}/"
        callback_url = f"http://localhost:{CALLBACK_PORT}/callback"

        # Échange le code contre un token
        try:
            async with aiohttp.ClientSession() as session:
                async with session.post(
                    f"{ha_url}/auth/token",
                    data={
                        "grant_type": "authorization_code",
                        "code": code,
                        "client_id": client_id,
                        "redirect_uri": callback_url,
                    }
                ) as resp:
                    data = await resp.json()
                    if "access_token" in data:
                        token = data["access_token"]
                        self._oauth_token = token
                        # Sauvegarde
                        s = load_settings()
                        s["ha_token"] = token
                        if not s.get("ha_url"):
                            s["ha_url"] = ha_url
                        save_settings_file(s)
                        decky_plugin.logger.info("OAuth token saved!")
                        return web.Response(
                            text="<html><body><h2>✅ Connecté avec succès !</h2><p>Vous pouvez fermer cette fenêtre et retourner dans Decky.</p></body></html>",
                            content_type="text/html"
                        )
                    else:
                        decky_plugin.logger.error(f"OAuth error: {data}")
                        return web.Response(text=f"Erreur: {data}", status=400)
        except Exception as e:
            decky_plugin.logger.error(f"OAuth exception: {e}")
            return web.Response(text=f"Erreur: {e}", status=500)

    async def check_oauth_status(self):
        """Vérifie si le token OAuth a été reçu"""
        if self._oauth_token:
            return {"success": True}
        return {"success": False}

    async def get_settings(self):
        return load_settings()

    async def save_settings(self, config: dict):
        ha_url = config.get("ha_url", "").rstrip("/")
        ha_token = config.get("ha_token", "")
        visible_entities = config.get("visible_entities", [])
        save_settings_file({"ha_url": ha_url, "ha_token": ha_token, "visible_entities": visible_entities})
        return {"success": True}

    async def get_entities(self):
        settings = load_settings()
        url = settings.get("ha_url")
        token = settings.get("ha_token")
        if not url or not token:
            return {"error": "Parametres non configures"}
        headers = {"Authorization": f"Bearer {token}", "Content-Type": "application/json"}
        try:
            async with aiohttp.ClientSession() as session:
                async with session.get(f"{url}/api/states", headers=headers, timeout=aiohttp.ClientTimeout(total=5)) as resp:
                    if resp.status != 200:
                        return {"error": f"Erreur HTTP {resp.status}"}
                    states = await resp.json()
            entities = []
            for state in states:
                entity_id = state.get("entity_id", "")
                domain = entity_id.split(".")[0]
                if domain in ("switch", "light"):
                    attrs = state.get("attributes", {})
                    brightness_raw = attrs.get("brightness")
                    dimmable = "brightness" in attrs.get("supported_color_modes", [])
                    brightness_pct = round((brightness_raw / 255) * 100) if brightness_raw is not None else 0
                    entities.append({
                        "entity_id": entity_id,
                        "name": attrs.get("friendly_name", entity_id),
                        "state": state.get("state", "unknown"),
                        "domain": domain,
                        "dimmable": dimmable,
                        "brightness": brightness_pct
                    })
            entities.sort(key=lambda e: (e["domain"], e["name"].lower()))
            return {"entities": entities}
        except Exception as e:
            return {"error": str(e)}

    async def toggle_entity(self, config: dict):
        entity_id = config.get("entity_id", "")
        current_state = config.get("current_state", "")
        settings = load_settings()
        url = settings.get("ha_url")
        token = settings.get("ha_token")
        if not url or not token:
            return {"error": "Parametres non configures"}
        domain = entity_id.split(".")[0]
        service = "turn_off" if current_state == "on" else "turn_on"
        headers = {"Authorization": f"Bearer {token}", "Content-Type": "application/json"}
        try:
            async with aiohttp.ClientSession() as session:
                async with session.post(
                    f"{url}/api/services/{domain}/{service}",
                    headers=headers,
                    json={"entity_id": entity_id},
                    timeout=aiohttp.ClientTimeout(total=5)
                ) as resp:
                    if resp.status in (200, 201):
                        return {"success": True, "new_state": "off" if current_state == "on" else "on"}
                    else:
                        return {"error": f"Erreur HTTP {resp.status}"}
        except Exception as e:
            return {"error": str(e)}

    async def set_brightness(self, config: dict):
        entity_id = config.get("entity_id", "")
        brightness_pct = config.get("brightness", 100)
        brightness_raw = round((brightness_pct / 100) * 255)
        settings = load_settings()
        url = settings.get("ha_url")
        token = settings.get("ha_token")
        if not url or not token:
            return {"error": "Parametres non configures"}
        headers = {"Authorization": f"Bearer {token}", "Content-Type": "application/json"}
        try:
            async with aiohttp.ClientSession() as session:
                async with session.post(
                    f"{url}/api/services/light/turn_on",
                    headers=headers,
                    json={"entity_id": entity_id, "brightness": brightness_raw},
                    timeout=aiohttp.ClientTimeout(total=5)
                ) as resp:
                    if resp.status in (200, 201):
                        return {"success": True, "brightness": brightness_pct}
                    else:
                        return {"error": f"Erreur HTTP {resp.status}"}
        except Exception as e:
            return {"error": str(e)}

    async def _main(self):
        decky_plugin.logger.info("HA Controller plugin demarre")

    async def _unload(self):
        if self._oauth_server:
            await self._oauth_server.cleanup()
        decky_plugin.logger.info("HA Controller plugin arrete")
