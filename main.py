import decky_plugin
import aiohttp
import asyncio
import json
import os
import base64
import time
from aiohttp import web

SETTINGS_FILE = os.path.expanduser("~/homebrew/settings/ha-controller/settings.json")
HA_MDNS = "http://homeassistant.local:8123"
CALLBACK_PORT = 39172

def load_settings():
    if os.path.exists(SETTINGS_FILE):
        with open(SETTINGS_FILE, "r") as f:
            return json.load(f)
    return {"ha_url": "", "ha_token": "", "ha_refresh_token": "", "visible_entities": [], "language": "fr"}

def save_settings_file(settings):
    os.makedirs(os.path.dirname(SETTINGS_FILE), exist_ok=True)
    with open(SETTINGS_FILE, "w") as f:
        json.dump(settings, f)

class Plugin:
    _oauth_token = None
    _oauth_server = None

    async def _do_refresh(self):
        settings = load_settings()
        refresh_token = settings.get("ha_refresh_token")
        ha_url = settings.get("ha_url", HA_MDNS)
        client_id = f"http://localhost:{CALLBACK_PORT}/"
        if not refresh_token:
            return False
        try:
            async with aiohttp.ClientSession() as session:
                async with session.post(
                    f"{ha_url}/auth/token",
                    data={
                        "grant_type": "refresh_token",
                        "refresh_token": refresh_token,
                        "client_id": client_id,
                    }
                ) as resp:
                    data = await resp.json()
                    if "access_token" in data:
                        settings["ha_token"] = data["access_token"]
                        save_settings_file(settings)
                        decky_plugin.logger.info("Token refreshed successfully")
                        return True
        except Exception as e:
            decky_plugin.logger.error(f"Token refresh failed: {e}")
        return False

    async def _refresh_token_if_needed(self, status_code: int) -> bool:
        if status_code != 401:
            return False
        return await self._do_refresh()

    async def discover_ha(self):
        settings = load_settings()
        if settings.get("ha_url") and settings.get("ha_token"):
            return {"found": True, "url": settings["ha_url"]}
        try:
            async with aiohttp.ClientSession() as session:
                async with session.get(f"{HA_MDNS}/api/", timeout=aiohttp.ClientTimeout(total=3)) as resp:
                    if resp.status in (200, 401):
                        return {"found": True, "url": HA_MDNS}
        except:
            pass
        return {"found": False}

    async def start_oauth(self):
        self._oauth_token = None
        callback_url = f"http://localhost:{CALLBACK_PORT}/callback"
        client_id = f"http://localhost:{CALLBACK_PORT}/"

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

        settings = load_settings()
        ha_url = settings.get("ha_url") or HA_MDNS
        auth_url = (
            f"{ha_url}/auth/authorize"
            f"?client_id={client_id}"
            f"&redirect_uri={callback_url}"
            f"&response_type=code"
        )
        return {"auth_url": auth_url}

    async def _oauth_index(self, request):
        return web.Response(text="HA Controller OAuth", content_type="text/html")

    async def _oauth_callback(self, request):
        code = request.query.get("code")
        if not code:
            return web.Response(text="Erreur: pas de code", status=400)

        settings = load_settings()
        ha_url = settings.get("ha_url") or HA_MDNS
        client_id = f"http://localhost:{CALLBACK_PORT}/"
        callback_url = f"http://localhost:{CALLBACK_PORT}/callback"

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
                        settings["ha_token"] = data["access_token"]
                        settings["ha_refresh_token"] = data.get("refresh_token", "")
                        if not settings.get("ha_url"):
                            settings["ha_url"] = ha_url
                        save_settings_file(settings)
                        self._oauth_token = data["access_token"]
                        decky_plugin.logger.info("OAuth token saved!")

                        # Crée un Long-Lived Token qui n'expire pas
                        try:
                            async with aiohttp.ClientSession() as session2:
                                async with session2.post(
                                    f"{ha_url}/api/services/auth/create_long_lived_access_token",
                                    headers={"Authorization": f"Bearer {data['access_token']}", "Content-Type": "application/json"},
                                    json={"client_name": "HA Controller Steam Deck", "lifespan": 3650}
                                ) as llt_resp:
                                    llt_data = await llt_resp.json()
                                    if "token" in llt_data:
                                        settings["ha_token"] = llt_data["token"]
                                        settings["ha_refresh_token"] = ""
                                        save_settings_file(settings)
                                        self._oauth_token = llt_data["token"]
                                        decky_plugin.logger.info("Long-Lived Token created!")
                        except Exception as e:
                            decky_plugin.logger.error(f"LLT creation failed: {e}")

                        return web.Response(
                            text="<html><body style='font-family:sans-serif;text-align:center;padding:50px'><h2>✅ Connecte !</h2><p>Fermez cette fenetre et retournez dans Decky.</p></body></html>",
                            content_type="text/html"
                        )
                    else:
                        return web.Response(text=f"Erreur: {data}", status=400)
        except Exception as e:
            return web.Response(text=f"Erreur: {e}", status=500)

    async def check_oauth_status(self):
        if self._oauth_token:
            return {"success": True}
        return {"success": False}

    async def get_settings(self):
        return load_settings()

    async def save_settings(self, config: dict):
        s = load_settings()
        s["ha_url"] = config.get("ha_url", "").rstrip("/")
        s["ha_token"] = config.get("ha_token", "")
        s["visible_entities"] = config.get("visible_entities", [])
        s["language"] = config.get("language", "fr")
        save_settings_file(s)
        return {"success": True}

    async def get_entities(self):
        for attempt in range(2):
            settings = load_settings()
            url = settings.get("ha_url")
            token = settings.get("ha_token")
            if not url or not token:
                return {"error": "Parametres non configures"}
            headers = {"Authorization": f"Bearer {token}", "Content-Type": "application/json"}
            try:
                async with aiohttp.ClientSession() as session:
                    async with session.get(f"{url}/api/states", headers=headers, timeout=aiohttp.ClientTimeout(total=5)) as resp:
                        if resp.status == 401 and attempt == 0:
                            if await self._do_refresh():
                                continue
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
        return {"error": "Echec apres refresh"}

    async def toggle_entity(self, config: dict):
        entity_id = config.get("entity_id", "")
        current_state = config.get("current_state", "")
        for attempt in range(2):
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
                        if resp.status == 401 and attempt == 0:
                            if await self._do_refresh():
                                continue
                        if resp.status in (200, 201):
                            return {"success": True, "new_state": "off" if current_state == "on" else "on"}
                        else:
                            return {"error": f"Erreur HTTP {resp.status}"}
            except Exception as e:
                return {"error": str(e)}
        return {"error": "Echec apres refresh"}

    async def set_brightness(self, config: dict):
        entity_id = config.get("entity_id", "")
        brightness_pct = config.get("brightness", 100)
        brightness_raw = round((brightness_pct / 100) * 255)
        for attempt in range(2):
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
                        if resp.status == 401 and attempt == 0:
                            if await self._do_refresh():
                                continue
                        if resp.status in (200, 201):
                            return {"success": True, "brightness": brightness_pct}
                        else:
                            return {"error": f"Erreur HTTP {resp.status}"}
            except Exception as e:
                return {"error": str(e)}
        return {"error": "Echec apres refresh"}

    async def _main(self):
        decky_plugin.logger.info("HA Controller plugin demarre")
        while True:
            await asyncio.sleep(60)
            try:
                settings = load_settings()
                token = settings.get("ha_token", "")
                if not token:
                    continue
                parts = token.split(".")
                if len(parts) < 2:
                    continue
                payload = parts[1] + "=" * (4 - len(parts[1]) % 4)
                decoded = json.loads(base64.b64decode(payload))
                exp = decoded.get("exp", 0)
                remaining = exp - time.time()
                decky_plugin.logger.info(f"Token expire dans {int(remaining/60)} minutes")
                if remaining < 300:
                    decky_plugin.logger.info("Rafraichissement preventif du token...")
                    await self._do_refresh()
            except Exception as e:
                decky_plugin.logger.error(f"Token check error: {e}")

    async def _unload(self):
        if self._oauth_server:
            await self._oauth_server.cleanup()
        decky_plugin.logger.info("HA Controller plugin arrete")
