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
    return {"ha_url": "", "ha_token": "", "ha_refresh_token": "", "visible_entities": [], "language": "en"}

def save_settings_file(settings):
    os.makedirs(os.path.dirname(SETTINGS_FILE), exist_ok=True)
    with open(SETTINGS_FILE, "w") as f:
        json.dump(settings, f)

class Plugin:
    _oauth_token = None
    _oauth_server = None

    async def _refresh_token_if_needed(self):
        """Rafraichit le token si possible"""
        settings = load_settings()
        refresh_token = settings.get("ha_refresh_token")
        ha_url = settings.get("ha_url")
        if not refresh_token or not ha_url:
            return False
        client_id = f"http://localhost:{CALLBACK_PORT}/"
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

    async def discover_ha(self):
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
            return web.Response(text="Error: no code", status=400)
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
                        self._oauth_token = data["access_token"]
                        settings["ha_token"] = data["access_token"]
                        settings["ha_refresh_token"] = data.get("refresh_token", "")
                        if not settings.get("ha_url"):
                            settings["ha_url"] = ha_url
                        save_settings_file(settings)
                        decky_plugin.logger.info("OAuth token saved!")
                        return web.Response(
                            text="<html><body><h2>✅ Connected!</h2><p>You can close this window and return to Decky.</p></body></html>",
                            content_type="text/html"
                        )
                    else:
                        return web.Response(text=f"Error: {data}", status=400)
        except Exception as e:
            return web.Response(text=f"Error: {e}", status=500)

    async def check_oauth_status(self):
        if self._oauth_token:
            return {"success": True}
        return {"success": False}

    async def get_settings(self):
        return load_settings()

    async def save_settings(self, config: dict):
        s = load_settings()
        s["ha_url"] = config.get("ha_url", s.get("ha_url", "")).rstrip("/")
        s["ha_token"] = config.get("ha_token", s.get("ha_token", ""))
        s["visible_entities"] = config.get("visible_entities", s.get("visible_entities", []))
        s["language"] = config.get("language", s.get("language", "en"))
        save_settings_file(s)
        return {"success": True}

    async def get_entities(self):
        settings = load_settings()
        url = settings.get("ha_url")
        token = settings.get("ha_token")
        if not url or not token:
            return {"error": "Not configured"}
        headers = {"Authorization": f"Bearer {token}", "Content-Type": "application/json"}
        try:
            async with aiohttp.ClientSession() as session:
                async with session.get(f"{url}/api/states", headers=headers, timeout=aiohttp.ClientTimeout(total=5)) as resp:
                    if resp.status == 401:
                        refreshed = await self._refresh_token_if_needed()
                        if refreshed:
                            settings = load_settings()
                            headers["Authorization"] = f"Bearer {settings['ha_token']}"
                            async with session.get(f"{url}/api/states", headers=headers, timeout=aiohttp.ClientTimeout(total=5)) as resp2:
                                if resp2.status != 200:
                                    return {"error": f"HTTP Error {resp2.status}"}
                                states = await resp2.json()
                        else:
                            return {"error": "Token expired - please reconnect"}
                    elif resp.status != 200:
                        return {"error": f"HTTP Error {resp.status}"}
                    else:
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
            return {"error": "Not configured"}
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
                    if resp.status == 401:
                        refreshed = await self._refresh_token_if_needed()
                        if refreshed:
                            settings = load_settings()
                            headers["Authorization"] = f"Bearer {settings['ha_token']}"
                            async with session.post(
                                f"{url}/api/services/{domain}/{service}",
                                headers=headers,
                                json={"entity_id": entity_id},
                                timeout=aiohttp.ClientTimeout(total=5)
                            ) as resp2:
                                if resp2.status in (200, 201):
                                    return {"success": True, "new_state": "off" if current_state == "on" else "on"}
                                return {"error": f"HTTP Error {resp2.status}"}
                        return {"error": "Token expired - please reconnect"}
                    if resp.status in (200, 201):
                        return {"success": True, "new_state": "off" if current_state == "on" else "on"}
                    return {"error": f"HTTP Error {resp.status}"}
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
            return {"error": "Not configured"}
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
                    return {"error": f"HTTP Error {resp.status}"}
        except Exception as e:
            return {"error": str(e)}

    async def _main(self):
        decky_plugin.logger.info("HA Controller plugin started")

    async def _unload(self):
        if self._oauth_server:
            await self._oauth_server.cleanup()
        decky_plugin.logger.info("HA Controller plugin stopped")
