import React, { useState, useEffect, FC } from "react";
import {
  ButtonItem,
  PanelSection,
  PanelSectionRow,
  Field,
  Toggle,
  SliderField,
  DropdownItem,
  definePlugin,
} from "@decky/ui";
import { callable } from "@decky/api";
import { FaHome } from "react-icons/fa";
const en: Record<string, string> = {
  settings: "Settings", back: "Back", refresh: "Refresh",
  connect: "Connect to Home Assistant", connecting: "Waiting for login...",
  connected: "✅ Connected!", configured: "✅ Configured", not_configured: "❌ Not configured",
  connection: "Home Assistant Connection", switches: "Switches", lights: "Lights",
  on: "On", off: "Off", brightness: "Brightness", loading: "Loading...", error: "Error",
  setup_required: "Setup required", setup_message: "Go to Settings and click \"Connect to Home Assistant\"",
  no_devices: "Go to Settings to choose which devices to display here.",
  language: "Language", section_switches: "── Switches ──", section_lights: "── Lights ──"
};

const fr: Record<string, string> = {
  settings: "Paramètres", back: "Retour", refresh: "Actualiser",
  connect: "Se connecter à Home Assistant", connecting: "En attente de connexion...",
  connected: "✅ Connecté !", configured: "✅ Configuré", not_configured: "❌ Non configuré",
  connection: "Connexion Home Assistant", switches: "Interrupteurs", lights: "Lumières",
  on: "Allumé", off: "Éteint", brightness: "Luminosité", loading: "Chargement...", error: "Erreur",
  setup_required: "Configuration requise", setup_message: "Allez dans Paramètres et cliquez \"Se connecter à Home Assistant\"",
  no_devices: "Allez dans Paramètres pour choisir les appareils à afficher ici.",
  language: "Langue", section_switches: "── Interrupteurs ──", section_lights: "── Lumières ──"
};

const locales: Record<string, Record<string, string>> = { en, fr };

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

const getSettings = callable<[], Settings>("get_settings");
const saveSettings = callable<[{ ha_url: string; ha_token: string; visible_entities: string[]; language: string }], { success: boolean }>("save_settings");
const getEntities = callable<[], { entities?: Entity[]; error?: string }>("get_entities");
const toggleEntity = callable<[{ entity_id: string; current_state: string }], { success?: boolean; new_state?: string }>("toggle_entity");
const setBrightness = callable<[{ entity_id: string; brightness: number }], { success?: boolean }>("set_brightness");
const discoverHa = callable<[], { found: boolean; url?: string }>("discover_ha");
const startOauth = callable<[], { auth_url: string }>("start_oauth");
const checkOauthStatus = callable<[], { success: boolean }>("check_oauth_status");

const LANGUAGES = [
  { data: 0, label: "English" },
  { data: 1, label: "Français" },
];
const LANG_CODES = ["en", "fr"];

const Content: FC = () => {
  const [entities, setEntities] = useState<Entity[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState<"main" | "settings">("main");
  const [settings, setSettings] = useState<Settings>({ ha_url: "", ha_token: "", visible_entities: [], language: "en" });
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [oauthPending, setOauthPending] = useState(false);
  const [oauthSuccess, setOauthSuccess] = useState(false);

  const t = (key: string) => locales[settings.language ?? "en"]?.[key] ?? locales["en"][key] ?? key;

  const fetchEntities = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await getEntities();
      if (result.entities) {
        setEntities(result.entities);
      } else {
        setError(result.error ?? "Unknown error");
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
          await saveSettings({ ha_url: discovery.url, ha_token: s.ha_token ?? "", visible_entities: s.visible_entities ?? [], language: s.language ?? "en" } as any);
        }
      }
      const oauth = await startOauth();
      window.open(oauth.auth_url, "_blank");
    } catch (e) {
      setOauthPending(false);
      setError(String(e));
    }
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
    const newSettings = { ...settings, visible_entities: updated };
    setSettings(newSettings);
    const s = await getSettings();
    await saveSettings({ ha_url: s.ha_url, ha_token: s.ha_token, visible_entities: updated, language: s.language ?? "en" } as any);
  };

  const handleLanguageChange = async (langIndex: number) => {
    const langCode = LANG_CODES[langIndex];
    const newSettings = { ...settings, language: langCode };
    setSettings(newSettings);
    const s = await getSettings();
    await saveSettings({ ha_url: s.ha_url, ha_token: s.ha_token, visible_entities: s.visible_entities ?? [], language: langCode } as any);
  };

  const isVisible = (entity_id: string) => {
    const visible = settings.visible_entities ?? [];
    return visible.includes(entity_id);
  };

  const isConfigured = settings.ha_url && settings.ha_token;

  if (page === "settings") {
    const switches = entities.filter((e) => e.domain === "switch");
    const lights = entities.filter((e) => e.domain === "light");
    const currentLangIndex = LANG_CODES.indexOf(settings.language ?? "en");

    return (
      <PanelSection title={t("settings")}>
        {/* Langue */}
        <PanelSectionRow>
          <Field label={t("language")} />
        </PanelSectionRow>
        <PanelSectionRow>
          <ButtonItem
            layout="below"
            onClick={() => handleLanguageChange(0)}
            style={{ opacity: (settings.language ?? "en") === "en" ? 1 : 0.4 }}
          >
            🇬🇧 English {(settings.language ?? "en") === "en" ? "✓" : ""}
          </ButtonItem>
        </PanelSectionRow>
        <PanelSectionRow>
          <ButtonItem
            layout="below"
            onClick={() => handleLanguageChange(1)}
            style={{ opacity: (settings.language ?? "en") === "fr" ? 1 : 0.4 }}
          >
            🇫🇷 Français {(settings.language ?? "en") === "fr" ? "✓" : ""}
          </ButtonItem>
        </PanelSectionRow>

        {/* OAuth */}
        <PanelSectionRow>
          <Field label={t("connection")}>
            {oauthSuccess ? (
              <div style={{ color: "#4CAF50" }}>{t("connected")}</div>
            ) : oauthPending ? (
              <div style={{ color: "#FF9800" }}>{t("connecting")}</div>
            ) : (
              <div style={{ color: isConfigured ? "#4CAF50" : "#f44336" }}>
                {isConfigured ? t("configured") : t("not_configured")}
              </div>
            )}
          </Field>
        </PanelSectionRow>
        <PanelSectionRow>
          <ButtonItem layout="below" onClick={handleConnectOAuth} disabled={oauthPending}>
            {oauthPending ? t("connecting") : t("connect")}
          </ButtonItem>
        </PanelSectionRow>

        {/* Switches */}
        {switches.length > 0 && (
          <PanelSectionRow>
            <Field label={t("section_switches")} />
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

        {/* Lights */}
        {lights.length > 0 && (
          <PanelSectionRow>
            <Field label={t("section_lights")} />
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
  const noneSelected = visibleSwitches.length === 0 && visibleLights.length === 0;

  return (
    <>
      <PanelSection>
        <PanelSectionRow>
          <ButtonItem layout="below" onClick={fetchEntities} disabled={loading}>
            {loading ? t("loading") : t("refresh")}
          </ButtonItem>
        </PanelSectionRow>
        <PanelSectionRow>
          <ButtonItem layout="below" onClick={() => setPage("settings")}>{t("settings")}</ButtonItem>
        </PanelSectionRow>
      </PanelSection>

      {!isConfigured && (
        <PanelSection title={t("setup_required")}>
          <PanelSectionRow>
            <Field label="">{t("setup_message")}</Field>
          </PanelSectionRow>
        </PanelSection>
      )}

      {isConfigured && noneSelected && (
        <PanelSection>
          <PanelSectionRow>
            <Field label="">👆 {t("no_devices")}</Field>
          </PanelSectionRow>
        </PanelSection>
      )}

      {error && (
        <PanelSection title={t("error")}>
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
