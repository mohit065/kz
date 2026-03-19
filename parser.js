export function parseConfig(text) {

  const mappings = {};
  const groups = {};

  if (!text) return { mappings, groups };

  let currentGroup = null;
  const lines = text.split("\n");

  for (let i = 0; i < lines.length; i++) {

    const line = lines[i].trim();
    const lineNumber = i + 1;

    if (!line || line.startsWith("#")) continue;

    const groupMatch = line.match(/^\[(.+)\]$/);

    if (groupMatch) {
      currentGroup = groupMatch[1].trim();
      if (!currentGroup) throw { message: "Group name cannot be empty", line: lineNumber };
      groups[currentGroup] ??= {};
      continue;
    }

    if (!currentGroup) {
      throw { message: "Mapping must be inside a group", line: lineNumber };
    }

    const idx = line.indexOf("=");

    if (idx === -1) {
      throw { message: "Mapping must follow format: key = url", line: lineNumber };
    }

    const key = line.slice(0, idx).trim();
    const url = line.slice(idx + 1).trim();

    if (!key) throw { message: "Key cannot be empty", line: lineNumber };

    if (mappings[key]) {
      throw { message: `Duplicate key '${key}'`, line: lineNumber };
    }

    try {
      new URL(url);
    } catch {
      throw { message: `Invalid URL '${url}'`, line: lineNumber };
    }

    mappings[key] = url;
    groups[currentGroup][key] = url;
  }

  return { mappings, groups };
}