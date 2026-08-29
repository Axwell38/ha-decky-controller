import React, { useState, useEffect, FC } from "react";
import {
  ButtonItem,
  PanelSection,
  PanelSectionRow,
  Field,
  Toggle,
  SliderField,
  TextField,
  definePlugin,
} from "@decky/ui";
import { callable } from "@decky/api";
import { FaHome } from "react-icons/fa";

interface Entity {
  entity_id: string;
  name: string;
  state: string;
  domain: "switch" | "light";
  dimmable: boolean;
  brightness: number;
}

interface Settings {
  ha_url: string;
  ha_token: string;
  visible_entities?: string[];
  language?: string;
}

const LANGUAGES: Record<string, Record<string, string>> = {
  fr: {
    connect: "Se connecter a HA (OAuth)",
    connecting: "En attente...",
    connected: "✅ Connecte",
    not_configured: "❌ Non configure",
    refresh: "Actualiser",
    settings: "Parametres",
    back: "Retour",
    switches: "Interrupteurs",
    lights: "Lumieres",
    brightness: "Luminosite",
    on: "Allume",
    off: "Eteint",
    no_devices: "Aucun appareil visible. Configurez dans Parametres.",
    config_required: "Allez dans Parametres pour vous connecter",
    language: "Langue",
    save_token: "Sauvegarder le token",
    manual_token: "Token Long-Lived (sans expiration)",
    open_ha: "🌐 Ouvrir HA dans le navigateur",
    token_hint: "Copiez le token depuis HA et collez-le ici",
  },
  en: {
    connect: "Connect to HA (OAuth)",
    connecting: "Waiting...",
    connected: "✅ Connected",
    not_configured: "❌ Not configured",
    refresh: "Refresh",
    settings: "Settings",
    back: "Back",
    switches: "Switches",
    lights: "Lights",
    brightness: "Brightness",
    on: "On",
    off: "Off",
    no_devices: "No devices visible. Configure in Settings.",
    config_required: "Go to Settings to connect",
    language: "Language",
    save_token: "Save token",
    manual_token: "Long-Lived Token (no expiration)",
    open_ha: "🌐 Open HA in browser",
    token_hint: "Copy token from HA and paste it here",
  },
};

const getSettings = callable<[], Settings>("get_settings");
const saveSettings = callable<[{ ha_url: string; ha_token: string; visible_entities: string[]; language: string }], { success: boolean }>("save_settings");
const getEntities = callable<[], { entities?: Entity[]; error?: string }>("get_entities");
const toggleEntity = callable<[{ entity_id: string; current_state: string }], { success?: boolean; new_state?: string }>("toggle_entity");
const setBrightness = callable<[{ entity_id: string; brightness: number }], { success?: boolean }>("set_brightness");
const discoverHa = callable<[], { found: boolean; url?: string }>("discover_ha");
const startOauth = callable<[], { auth_url: string }>("start_oauth");
const checkOauthStatus = callable<[], { success: boolean }>("check_oauth_status");

const Content: FC = () => {
  const [entities, setEntities] = useState<Entity[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState<"main" | "settings">("main");
  const [settings, setSettings] = useState<Settings>({ ha_url: "", ha_token: "", visible_entities: [], language: "fr" });
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [oauthPending, setOauthPending] = useState(false);
  const [oauthSuccess, setOauthSuccess] = useState(false);
  const [manualToken, setManualToken] = useState("");

  const t = (key: string) => {
    const l = settings.language ?? "fr";
    return LANGUAGES[l]?.[key] ?? LANGUAGES["fr"][key] ?? key;
  };

  const fetchEntities = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await getEntities();
      if (result.entities) {
        setEntities(result.entities);
      } else {
        setError(result.error ?? "Erreur inconnue");
      }
    } catch (e) {
      setError(String(e));
    }
    setLoading(false);
  };

  const loadSettings = async () => {
    try {
      const result = await getSettings();
      setSettings(result);
    } catch (e) {}
  };

  useEffect(() => {
    loadSettings();
    fetchEntities();
  }, []);

  useEffect(() => {
    if (!oauthPending) return;
    const interval = setInterval(async () => {
      const result = await checkOauthStatus();
      if (result.success) {
        setOauthPending(false);
        setOauthSuccess(true);
        clearInterval(interval);
        await loadSettings();
        await fetchEntities();
      }
    }, 2000);
    return () => clearInterval(interval);
  }, [oauthPending]);

  const handleConnectOAuth = async () => {
    setOauthPending(true);
    setOauthSuccess(false);
    try {
      const discovery = await discoverHa();
      if (discovery.found && discovery.url) {
        const s = await getSettings();
        if (!s.ha_url) {
          await saveSettings({ ha_url: discovery.url, ha_token: s.ha_token ?? "", visible_entities: s.visible_entities ?? [], language: s.language ?? "fr" } as any);
        }
      }
      const oauth = await startOauth();
      window.SteamClient.System.OpenInSystemBrowser(oauth.auth_url);
    } catch (e) {
      setOauthPending(false);
      setError(String(e));
    }
  };

  const handleOpenHA = async () => {
    const s = await getSettings();
    const url = s.ha_url || "http://homeassistant.local:8123";
    window.SteamClient.System.OpenInSystemBrowser(`${url}/profile`);
  };

  const handleSaveManualToken = async () => {
    const s = await getSettings();
    await saveSettings({ ha_url: s.ha_url || "http://homeassistant.local:8123", ha_token: manualToken.trim(), visible_entities: s.visible_entities ?? [], language: s.language ?? "fr" } as any);
    setManualToken("");
    setOauthSuccess(true);
    await loadSettings();
    await fetchEntities();
  };

  const handleToggle = async (entity: Entity) => {
    setTogglingId(entity.entity_id);
    try {
      const result = await toggleEntity({ entity_id: entity.entity_id, current_state: entity.state } as any);
      if (result.success) {
        setEntities((prev) =>
          prev.map((e) =>
            e.entity_id === entity.entity_id ? { ...e, state: result.new_state! } : e
          )
        );
      }
    } catch (e) {}
    setTogglingId(null);
  };

  const handleBrightness = async (entity: Entity, value: number) => {
    setEntities((prev) =>
      prev.map((e) =>
        e.entity_id === entity.entity_id ? { ...e, brightness: value } : e
      )
    );
    try {
      await setBrightness({ entity_id: entity.entity_id, brightness: value } as any);
    } catch (e) {}
  };

  const toggleVisible = async (entity_id: string) => {
    const current = settings.visible_entities ?? [];
    const updated = current.includes(entity_id)
      ? current.filter((id) => id !== entity_id)
      : [...current, entity_id];
    setSettings({ ...settings, visible_entities: updated });
    const s = await getSettings();
    await saveSettings({ ha_url: s.ha_url, ha_token: s.ha_token, visible_entities: updated, language: s.language ?? "fr" } as any);
  };

  const handleLanguageChange = async (lang: string) => {
    setSettings({ ...settings, language: lang });
    const s = await getSettings();
    await saveSettings({ ha_url: s.ha_url, ha_token: s.ha_token, visible_entities: s.visible_entities ?? [], language: lang } as any);
  };

  const isVisible = (entity_id: string) => {
    const visible = settings.visible_entities ?? [];
    return visible.length === 0 || visible.includes(entity_id);
  };

  const isConfigured = settings.ha_url && settings.ha_token;

  if (page === "settings") {
    const switches = entities.filter((e) => e.domain === "switch");
    const lights = entities.filter((e) => e.domain === "light");

    return (
      <PanelSection title={t("settings")}>

        <PanelSectionRow>
          <Field label={t("language")} />
        </PanelSectionRow>
        <PanelSectionRow>
          <ButtonItem layout="below" onClick={() => handleLanguageChange("fr")}>
            {settings.language === "fr" ? "✅ Français" : "Français"}
          </ButtonItem>
        </PanelSectionRow>
        <PanelSectionRow>
          <ButtonItem layout="below" onClick={() => handleLanguageChange("en")}>
            {settings.language === "en" ? "✅ English" : "English"}
          </ButtonItem>
        </PanelSectionRow>

        <PanelSectionRow>
          <Field label="── OAuth ──" />
        </PanelSectionRow>
        <PanelSectionRow>
          <Field label="Statut">
            <div style={{ color: isConfigured ? "#4CAF50" : "#f44336" }}>
              {isConfigured ? t("connected") : t("not_configured")}
            </div>
          </Field>
        </PanelSectionRow>
        <PanelSectionRow>
          <ButtonItem layout="below" onClick={handleConnectOAuth} disabled={oauthPending}>
            {oauthPending ? `⏳ ${t("connecting")}` : `🔑 ${t("connect")}`}
          </ButtonItem>
        </PanelSectionRow>

        <PanelSectionRow>
          <Field label={`── ${t("manual_token")} ──`} />
        </PanelSectionRow>
        <PanelSectionRow>
          <ButtonItem layout="below" onClick={handleOpenHA}>
            {t("open_ha")}
          </ButtonItem>
        </PanelSectionRow>
        <PanelSectionRow>
          <Field label={t("token_hint")}>
            <TextField
              value={manualToken}
              onChange={(e: any) => setManualToken(e.target.value)}
            />
          </Field>
        </PanelSectionRow>
        <PanelSectionRow>
          <ButtonItem layout="below" onClick={handleSaveManualToken} disabled={!manualToken}>
            💾 {t("save_token")}
          </ButtonItem>
        </PanelSectionRow>

        {switches.length > 0 && (
          <PanelSectionRow>
            <Field label={`── ${t("switches")} ──`} />
          </PanelSectionRow>
        )}
        {switches.map((entity) => (
          <PanelSectionRow key={entity.entity_id}>
            <Field label={entity.name}>
              <Toggle
                value={settings.visible_entities?.includes(entity.entity_id) ?? false}
                onChange={() => toggleVisible(entity.entity_id)}
              />
            </Field>
          </PanelSectionRow>
        ))}

        {lights.length > 0 && (
          <PanelSectionRow>
            <Field label={`── ${t("lights")} ──`} />
          </PanelSectionRow>
        )}
        {lights.map((entity) => (
          <PanelSectionRow key={entity.entity_id}>
            <Field label={entity.name}>
              <Toggle
                value={settings.visible_entities?.includes(entity.entity_id) ?? false}
                onChange={() => toggleVisible(entity.entity_id)}
              />
            </Field>
          </PanelSectionRow>
        ))}

        <PanelSectionRow>
          <ButtonItem layout="below" onClick={() => setPage("main")}>{t("back")}</ButtonItem>
        </PanelSectionRow>
      </PanelSection>
    );
  }

  const visibleSwitches = entities.filter((e) => e.domain === "switch" && isVisible(e.entity_id));
  const visibleLights = entities.filter((e) => e.domain === "light" && isVisible(e.entity_id));

  return (
    <>
      <PanelSection>
        <PanelSectionRow>
          <ButtonItem layout="below" onClick={fetchEntities} disabled={loading}>
            {loading ? "..." : t("refresh")}
          </ButtonItem>
        </PanelSectionRow>
        <PanelSectionRow>
          <ButtonItem layout="below" onClick={() => setPage("settings")}>{t("settings")}</ButtonItem>
        </PanelSectionRow>
      </PanelSection>

      {!isConfigured && (
        <PanelSection>
          <PanelSectionRow>
            <Field label="">{t("config_required")}</Field>
          </PanelSectionRow>
        </PanelSection>
      )}

      {error && (
        <PanelSection title="Erreur">
          <PanelSectionRow><Field label="">{error}</Field></PanelSectionRow>
        </PanelSection>
      )}

      {visibleSwitches.length > 0 && (
        <PanelSection title={t("switches")}>
          {visibleSwitches.map((entity) => (
            <PanelSectionRow key={entity.entity_id}>
              <Field label={entity.name} description={entity.state === "on" ? t("on") : t("off")}>
                <Toggle
                  value={entity.state === "on"}
                  onChange={() => handleToggle(entity)}
                  disabled={togglingId === entity.entity_id}
                />
              </Field>
            </PanelSectionRow>
          ))}
        </PanelSection>
      )}

      {visibleLights.length > 0 && (
        <PanelSection title={t("lights")}>
          {visibleLights.map((entity) => (
            <PanelSectionRow key={entity.entity_id}>
              <Field label={entity.name} description={entity.state === "on" ? t("on") : t("off")}>
                <Toggle
                  value={entity.state === "on"}
                  onChange={() => handleToggle(entity)}
                  disabled={togglingId === entity.entity_id}
                />
              </Field>
              {entity.dimmable && entity.state === "on" && (
                <SliderField
                  label={t("brightness")}
                  value={entity.brightness}
                  min={1}
                  max={100}
                  step={5}
                  onChange={(val: number) => handleBrightness(entity, val)}
                />
              )}
            </PanelSectionRow>
          ))}
        </PanelSection>
      )}

      {!loading && !error && isConfigured && visibleSwitches.length === 0 && visibleLights.length === 0 && (
        <PanelSection>
          <PanelSectionRow>
            <Field label="">{t("no_devices")}</Field>
          </PanelSectionRow>
        </PanelSection>
      )}
    </>
  );
};

export default definePlugin(() => ({
  name: "HA Controller",
  title: <div>HA Controller</div>,
  content: <Content />,
  icon: <FaHome />,
  onDismount() {},
}));
