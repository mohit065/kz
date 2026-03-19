import { ConfigManager } from "./config.js";

async function loadConfig() {
  const { mappings, groups } = await ConfigManager.getParsed();
  return { mappings, groups };
}

chrome.omnibox.onInputChanged.addListener(async (text, suggest) => {

  const { mappings, groups } = await loadConfig();

  const input = text.trim();
  if (!input) return;

  const [first, group] = input.split(/\s+/);
  const suggestions = [];

  if (first === "get") {

    chrome.omnibox.setDefaultSuggestion({
      description: "List groups or group mappings"
    });

    if (!group) {
      for (const g in groups) {
        suggestions.push({
          content: `get ${g}`,
          description: `${g} → ${Object.keys(groups[g]).length} mappings`
        });
      }
    } else if (groups[group]) {
      for (const k in groups[group]) {
        suggestions.push({
          content: k,
          description: `${k} → ${groups[group][k]}`
        });
      }
    }

    suggest(suggestions);
    return;
  }

  const query = first.toLowerCase();
  let exact = null;

  for (const k in mappings) {

    const url = mappings[k];

    if (k === query) exact = url;

    if (k.startsWith(query)) {
      suggestions.push({
        content: k,
        description: `${k} → ${url}`
      });
    }
  }

  chrome.omnibox.setDefaultSuggestion({
    description: exact
      ? `Open ${exact}`
      : `Search "${input}"`
  });

  suggest(suggestions);
});

chrome.omnibox.onInputEntered.addListener(async text => {

  const { mappings } = await loadConfig();
  const key = text.trim().split(/\s+/)[0];

  if (mappings[key]) {
    chrome.tabs.update({ url: mappings[key] });
  }
  else {
    chrome.search.query({ text, disposition: "CURRENT_TAB" });
  }

});