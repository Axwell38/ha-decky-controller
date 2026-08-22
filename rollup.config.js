import deckyPlugin from "@decky/rollup";

export default deckyPlugin({
  manifest: {
    name: "HA Controller",
    author: "Yohann",
    flags: [],
    api_version: 1,
    publish: {
      tags: ["home assistant", "smart home", "domotique"],
      description: "Controllez vos interrupteurs et lumieres Home Assistant depuis votre Steam Deck."
    }
  }
});
