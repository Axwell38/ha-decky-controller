const manifest = {"name":"HA Controller"};
const API_VERSION = 2;
const internalAPIConnection = window.__DECKY_SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED_deckyLoaderAPIInit;
if (!internalAPIConnection) {
    throw new Error('[@decky/api]: Failed to connect to the loader as as the loader API was not initialized. This is likely a bug in Decky Loader.');
}
let api;
try {
    api = internalAPIConnection.connect(API_VERSION, manifest.name);
}
catch {
    api = internalAPIConnection.connect(1, manifest.name);
    console.warn(`[@decky/api] Requested API version ${API_VERSION} but the running loader only supports version 1. Some features may not work.`);
}
if (api._version != API_VERSION) {
    console.warn(`[@decky/api] Requested API version ${API_VERSION} but the running loader only supports version ${api._version}. Some features may not work.`);
}
const callable = api.callable;

var DefaultContext = {
  color: undefined,
  size: undefined,
  className: undefined,
  style: undefined,
  attr: undefined
};
var IconContext = SP_REACT.createContext && /*#__PURE__*/SP_REACT.createContext(DefaultContext);

var _excluded = ["attr", "size", "title"];
function _objectWithoutProperties(e, t) { if (null == e) return {}; var o, r, i = _objectWithoutPropertiesLoose(e, t); if (Object.getOwnPropertySymbols) { var n = Object.getOwnPropertySymbols(e); for (r = 0; r < n.length; r++) o = n[r], -1 === t.indexOf(o) && {}.propertyIsEnumerable.call(e, o) && (i[o] = e[o]); } return i; }
function _objectWithoutPropertiesLoose(r, e) { if (null == r) return {}; var t = {}; for (var n in r) if ({}.hasOwnProperty.call(r, n)) { if (-1 !== e.indexOf(n)) continue; t[n] = r[n]; } return t; }
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
function ownKeys(e, r) { var t = Object.keys(e); if (Object.getOwnPropertySymbols) { var o = Object.getOwnPropertySymbols(e); r && (o = o.filter(function (r) { return Object.getOwnPropertyDescriptor(e, r).enumerable; })), t.push.apply(t, o); } return t; }
function _objectSpread(e) { for (var r = 1; r < arguments.length; r++) { var t = null != arguments[r] ? arguments[r] : {}; r % 2 ? ownKeys(Object(t), true).forEach(function (r) { _defineProperty(e, r, t[r]); }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(t)) : ownKeys(Object(t)).forEach(function (r) { Object.defineProperty(e, r, Object.getOwnPropertyDescriptor(t, r)); }); } return e; }
function _defineProperty(e, r, t) { return (r = _toPropertyKey(r)) in e ? Object.defineProperty(e, r, { value: t, enumerable: true, configurable: true, writable: true }) : e[r] = t, e; }
function _toPropertyKey(t) { var i = _toPrimitive(t, "string"); return "symbol" == typeof i ? i : i + ""; }
function _toPrimitive(t, r) { if ("object" != typeof t || !t) return t; var e = t[Symbol.toPrimitive]; if (void 0 !== e) { var i = e.call(t, r); if ("object" != typeof i) return i; throw new TypeError("@@toPrimitive must return a primitive value."); } return ("string" === r ? String : Number)(t); }
function Tree2Element(tree) {
  return tree && tree.map((node, i) => /*#__PURE__*/SP_REACT.createElement(node.tag, _objectSpread({
    key: i
  }, node.attr), Tree2Element(node.child)));
}
function GenIcon(data) {
  return props => /*#__PURE__*/SP_REACT.createElement(IconBase, _extends({
    attr: _objectSpread({}, data.attr)
  }, props), Tree2Element(data.child));
}
function IconBase(props) {
  var elem = conf => {
    var attr = props.attr,
      size = props.size,
      title = props.title,
      svgProps = _objectWithoutProperties(props, _excluded);
    var computedSize = size || conf.size || "1em";
    var className;
    if (conf.className) className = conf.className;
    if (props.className) className = (className ? className + " " : "") + props.className;
    return /*#__PURE__*/SP_REACT.createElement("svg", _extends({
      stroke: "currentColor",
      fill: "currentColor",
      strokeWidth: "0"
    }, conf.attr, attr, svgProps, {
      className: className,
      style: _objectSpread(_objectSpread({
        color: props.color || conf.color
      }, conf.style), props.style),
      height: computedSize,
      width: computedSize,
      xmlns: "http://www.w3.org/2000/svg"
    }), title && /*#__PURE__*/SP_REACT.createElement("title", null, title), props.children);
  };
  return IconContext !== undefined ? /*#__PURE__*/SP_REACT.createElement(IconContext.Consumer, null, conf => elem(conf)) : elem(DefaultContext);
}

// THIS FILE IS AUTO GENERATED
function FaHome (props) {
  return GenIcon({"attr":{"viewBox":"0 0 576 512"},"child":[{"tag":"path","attr":{"d":"M280.37 148.26L96 300.11V464a16 16 0 0 0 16 16l112.06-.29a16 16 0 0 0 15.92-16V368a16 16 0 0 1 16-16h64a16 16 0 0 1 16 16v95.64a16 16 0 0 0 16 16.05L464 480a16 16 0 0 0 16-16V300L295.67 148.26a12.19 12.19 0 0 0-15.3 0zM571.6 251.47L488 182.56V44.05a12 12 0 0 0-12-12h-56a12 12 0 0 0-12 12v72.61L318.47 43a48 48 0 0 0-61 0L4.34 251.47a12 12 0 0 0-1.6 16.9l25.5 31A12 12 0 0 0 45.15 301l235.22-193.74a12.19 12.19 0 0 1 15.3 0L530.9 301a12 12 0 0 0 16.9-1.6l25.5-31a12 12 0 0 0-1.7-16.93z"},"child":[]}]})(props);
}

const LANGUAGES = {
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
const getSettings = callable("get_settings");
const saveSettings = callable("save_settings");
const getEntities = callable("get_entities");
const toggleEntity = callable("toggle_entity");
const setBrightness = callable("set_brightness");
const discoverHa = callable("discover_ha");
const startOauth = callable("start_oauth");
const checkOauthStatus = callable("check_oauth_status");
const Content = () => {
    const [entities, setEntities] = SP_REACT.useState([]);
    const [loading, setLoading] = SP_REACT.useState(false);
    const [error, setError] = SP_REACT.useState(null);
    const [page, setPage] = SP_REACT.useState("main");
    const [settings, setSettings] = SP_REACT.useState({ ha_url: "", ha_token: "", visible_entities: [], language: "fr" });
    const [togglingId, setTogglingId] = SP_REACT.useState(null);
    const [oauthPending, setOauthPending] = SP_REACT.useState(false);
    const [oauthSuccess, setOauthSuccess] = SP_REACT.useState(false);
    const [manualToken, setManualToken] = SP_REACT.useState("");
    const t = (key) => {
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
            }
            else {
                setError(result.error ?? "Erreur inconnue");
            }
        }
        catch (e) {
            setError(String(e));
        }
        setLoading(false);
    };
    const loadSettings = async () => {
        try {
            const result = await getSettings();
            setSettings(result);
        }
        catch (e) { }
    };
    SP_REACT.useEffect(() => {
        loadSettings();
        fetchEntities();
    }, []);
    SP_REACT.useEffect(() => {
        if (!oauthPending)
            return;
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
                    await saveSettings({ ha_url: discovery.url, ha_token: s.ha_token ?? "", visible_entities: s.visible_entities ?? [], language: s.language ?? "fr" });
                }
            }
            const oauth = await startOauth();
            window.SteamClient.System.OpenInSystemBrowser(oauth.auth_url);
        }
        catch (e) {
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
        await saveSettings({ ha_url: s.ha_url || "http://homeassistant.local:8123", ha_token: manualToken.trim(), visible_entities: s.visible_entities ?? [], language: s.language ?? "fr" });
        setManualToken("");
        setOauthSuccess(true);
        await loadSettings();
        await fetchEntities();
    };
    const handleToggle = async (entity) => {
        setTogglingId(entity.entity_id);
        try {
            const result = await toggleEntity({ entity_id: entity.entity_id, current_state: entity.state });
            if (result.success) {
                setEntities((prev) => prev.map((e) => e.entity_id === entity.entity_id ? { ...e, state: result.new_state } : e));
            }
        }
        catch (e) { }
        setTogglingId(null);
    };
    const handleBrightness = async (entity, value) => {
        setEntities((prev) => prev.map((e) => e.entity_id === entity.entity_id ? { ...e, brightness: value } : e));
        try {
            await setBrightness({ entity_id: entity.entity_id, brightness: value });
        }
        catch (e) { }
    };
    const toggleVisible = async (entity_id) => {
        const current = settings.visible_entities ?? [];
        const updated = current.includes(entity_id)
            ? current.filter((id) => id !== entity_id)
            : [...current, entity_id];
        setSettings({ ...settings, visible_entities: updated });
        const s = await getSettings();
        await saveSettings({ ha_url: s.ha_url, ha_token: s.ha_token, visible_entities: updated, language: s.language ?? "fr" });
    };
    const handleLanguageChange = async (lang) => {
        setSettings({ ...settings, language: lang });
        const s = await getSettings();
        await saveSettings({ ha_url: s.ha_url, ha_token: s.ha_token, visible_entities: s.visible_entities ?? [], language: lang });
    };
    const isVisible = (entity_id) => {
        const visible = settings.visible_entities ?? [];
        return visible.length === 0 || visible.includes(entity_id);
    };
    const isConfigured = settings.ha_url && settings.ha_token;
    if (page === "settings") {
        const switches = entities.filter((e) => e.domain === "switch");
        const lights = entities.filter((e) => e.domain === "light");
        return (SP_JSX.jsxs(DFL.PanelSection, { title: t("settings"), children: [SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsx(DFL.Field, { label: t("language") }) }), SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsx(DFL.ButtonItem, { layout: "below", onClick: () => handleLanguageChange("fr"), children: settings.language === "fr" ? "✅ Français" : "Français" }) }), SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsx(DFL.ButtonItem, { layout: "below", onClick: () => handleLanguageChange("en"), children: settings.language === "en" ? "✅ English" : "English" }) }), SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsx(DFL.Field, { label: "\u2500\u2500 OAuth \u2500\u2500" }) }), SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsx(DFL.Field, { label: "Statut", children: SP_JSX.jsx("div", { style: { color: isConfigured ? "#4CAF50" : "#f44336" }, children: isConfigured ? t("connected") : t("not_configured") }) }) }), SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsx(DFL.ButtonItem, { layout: "below", onClick: handleConnectOAuth, disabled: oauthPending, children: oauthPending ? `⏳ ${t("connecting")}` : `🔑 ${t("connect")}` }) }), SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsx(DFL.Field, { label: `── ${t("manual_token")} ──` }) }), SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsx(DFL.ButtonItem, { layout: "below", onClick: handleOpenHA, children: t("open_ha") }) }), SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsx(DFL.Field, { label: t("token_hint"), children: SP_JSX.jsx(DFL.TextField, { value: manualToken, onChange: (e) => setManualToken(e.target.value) }) }) }), SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsxs(DFL.ButtonItem, { layout: "below", onClick: handleSaveManualToken, disabled: !manualToken, children: ["\uD83D\uDCBE ", t("save_token")] }) }), switches.length > 0 && (SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsx(DFL.Field, { label: `── ${t("switches")} ──` }) })), switches.map((entity) => (SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsx(DFL.Field, { label: entity.name, children: SP_JSX.jsx(DFL.Toggle, { value: settings.visible_entities?.includes(entity.entity_id) ?? false, onChange: () => toggleVisible(entity.entity_id) }) }) }, entity.entity_id))), lights.length > 0 && (SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsx(DFL.Field, { label: `── ${t("lights")} ──` }) })), lights.map((entity) => (SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsx(DFL.Field, { label: entity.name, children: SP_JSX.jsx(DFL.Toggle, { value: settings.visible_entities?.includes(entity.entity_id) ?? false, onChange: () => toggleVisible(entity.entity_id) }) }) }, entity.entity_id))), SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsx(DFL.ButtonItem, { layout: "below", onClick: () => setPage("main"), children: t("back") }) })] }));
    }
    const visibleSwitches = entities.filter((e) => e.domain === "switch" && isVisible(e.entity_id));
    const visibleLights = entities.filter((e) => e.domain === "light" && isVisible(e.entity_id));
    return (SP_JSX.jsxs(SP_JSX.Fragment, { children: [SP_JSX.jsxs(DFL.PanelSection, { children: [SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsx(DFL.ButtonItem, { layout: "below", onClick: fetchEntities, disabled: loading, children: loading ? "..." : t("refresh") }) }), SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsx(DFL.ButtonItem, { layout: "below", onClick: () => setPage("settings"), children: t("settings") }) })] }), !isConfigured && (SP_JSX.jsx(DFL.PanelSection, { children: SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsx(DFL.Field, { label: "", children: t("config_required") }) }) })), error && (SP_JSX.jsx(DFL.PanelSection, { title: "Erreur", children: SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsx(DFL.Field, { label: "", children: error }) }) })), visibleSwitches.length > 0 && (SP_JSX.jsx(DFL.PanelSection, { title: t("switches"), children: visibleSwitches.map((entity) => (SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsx(DFL.Field, { label: entity.name, description: entity.state === "on" ? t("on") : t("off"), children: SP_JSX.jsx(DFL.Toggle, { value: entity.state === "on", onChange: () => handleToggle(entity), disabled: togglingId === entity.entity_id }) }) }, entity.entity_id))) })), visibleLights.length > 0 && (SP_JSX.jsx(DFL.PanelSection, { title: t("lights"), children: visibleLights.map((entity) => (SP_JSX.jsxs(DFL.PanelSectionRow, { children: [SP_JSX.jsx(DFL.Field, { label: entity.name, description: entity.state === "on" ? t("on") : t("off"), children: SP_JSX.jsx(DFL.Toggle, { value: entity.state === "on", onChange: () => handleToggle(entity), disabled: togglingId === entity.entity_id }) }), entity.dimmable && entity.state === "on" && (SP_JSX.jsx(DFL.SliderField, { label: t("brightness"), value: entity.brightness, min: 1, max: 100, step: 5, onChange: (val) => handleBrightness(entity, val) }))] }, entity.entity_id))) })), !loading && !error && isConfigured && visibleSwitches.length === 0 && visibleLights.length === 0 && (SP_JSX.jsx(DFL.PanelSection, { children: SP_JSX.jsx(DFL.PanelSectionRow, { children: SP_JSX.jsx(DFL.Field, { label: "", children: t("no_devices") }) }) }))] }));
};
var index = DFL.definePlugin(() => ({
    name: "HA Controller",
    title: SP_JSX.jsx("div", { children: "HA Controller" }),
    content: SP_JSX.jsx(Content, {}),
    icon: SP_JSX.jsx(FaHome, {}),
    onDismount() { },
}));

export { index as default };
//# sourceMappingURL=index.js.map
