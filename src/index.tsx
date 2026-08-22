import React, { useState, useEffect, FC } from "react";
import {
  ButtonItem,
  PanelSection,
  PanelSectionRow,
  Field,
  Toggle,
  TextField,
  SliderField,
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
}

const getSettings = callable<[], Settings>("get_settings");
const saveSettings = callable<[{ ha_url: string; ha_token: string; visible_entities: string[] }], { success: boolean }>("save_settings");
const getEntities = callable<[], { entities?: Entity[]; error?: string }>("get_entities");
const toggleEntity = callable<[{ entity_id: string; current_state: string }], { success?: boolean; new_state?: string }>("toggle_entity");
const setBrightness = callable<[{ entity_id: string; brightness: number }], { success?: boolean; brightness?: number }>("set_brightness");

const Content: FC = () => {
  const [entities, setEntities] = useState<Entity[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState<"main" | "settings">("main");
  const [settings, setSettings] = useState<Settings>({ ha_url: "", ha_token: "", visible_entities: [] });
  const [togglingId, setTogglingId] = useState<string | null>(null);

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

  const handleSave = async () => {
    await saveSettings({ ha_url: settings.ha_url, ha_token: settings.ha_token, visible_entities: settings.visible_entities ?? [] } as any);
    setPage("main");
    fetchEntities();
  };

  const toggleVisible = (entity_id: string) => {
    const current = settings.visible_entities ?? [];
    const updated = current.includes(entity_id)
      ? current.filter((id) => id !== entity_id)
      : [...current, entity_id];
    setSettings({ ...settings, visible_entities: updated });
  };

  const isVisible = (entity_id: string) => {
    const visible = settings.visible_entities ?? [];
    return visible.length === 0 || visible.includes(entity_id);
  };

  if (page === "settings") {
    const switches = entities.filter((e) => e.domain === "switch");
    const lights = entities.filter((e) => e.domain === "light");

    return (
      <PanelSection title="Parametres">
        <PanelSectionRow>
          <Field label="URL Home Assistant">
            <TextField
              value={settings.ha_url}
              onChange={(e: any) => setSettings({ ...settings, ha_url: e.target.value })}
            />
          </Field>
        </PanelSectionRow>
        <PanelSectionRow>
          <Field label="Token">
            <TextField
              value={settings.ha_token}
              onChange={(e: any) => setSettings({ ...settings, ha_token: e.target.value })}
            />
          </Field>
        </PanelSectionRow>

        {switches.length > 0 && (
          <PanelSectionRow>
            <Field label="── Interrupteurs ──" />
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
            <Field label="── Lumieres ──" />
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
          <ButtonItem layout="below" onClick={handleSave}>Sauvegarder</ButtonItem>
        </PanelSectionRow>
        <PanelSectionRow>
          <ButtonItem layout="below" onClick={() => setPage("main")}>Retour</ButtonItem>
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
            {loading ? "Chargement..." : "Actualiser"}
          </ButtonItem>
        </PanelSectionRow>
        <PanelSectionRow>
          <ButtonItem layout="below" onClick={() => setPage("settings")}>Parametres</ButtonItem>
        </PanelSectionRow>
      </PanelSection>

      {error && (
        <PanelSection title="Erreur">
          <PanelSectionRow><Field label="">{error}</Field></PanelSectionRow>
        </PanelSection>
      )}

      {visibleSwitches.length > 0 && (
        <PanelSection title="Interrupteurs">
          {visibleSwitches.map((entity) => (
            <PanelSectionRow key={entity.entity_id}>
              <Field label={entity.name} description={entity.state === "on" ? "Allume" : "Eteint"}>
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
        <PanelSection title="Lumieres">
          {visibleLights.map((entity) => (
            <PanelSectionRow key={entity.entity_id}>
              <Field label={entity.name} description={entity.state === "on" ? "Allumee" : "Eteinte"}>
                <Toggle
                  value={entity.state === "on"}
                  onChange={() => handleToggle(entity)}
                  disabled={togglingId === entity.entity_id}
                />
              </Field>
              {entity.dimmable && entity.state === "on" && (
                <SliderField
                  label="Luminosite"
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

      {!loading && !error && visibleSwitches.length === 0 && visibleLights.length === 0 && (
        <PanelSection title="Info">
          <PanelSectionRow>
            <Field label="">Aucun appareil visible. Configurez dans Parametres.</Field>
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
