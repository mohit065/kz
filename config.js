import { parseConfig } from "./parser.js";

export const ConfigManager = {

  async getRaw() {
    const { config } = await chrome.storage.local.get("config");
    return config || "";
  },

  async getParsed() {
    const text = await this.getRaw();
    return parseConfig(text);
  },

  async save(text) {
    parseConfig(text);
    await chrome.storage.local.set({ config: text });
  },

  async reset() {
    await chrome.storage.local.set({ config: "" });
  }

};