// Size settings for the display page, chosen on the config page and passed to the
// display in its URL (e.g. &text=20&outline=2&divider=3). All values are in pixels.
export const STYLE_SETTINGS = {
  textSize:    { label: "Text size",    param: "text",    default: 20, min: 10, max: 60 },
  outlineSize: { label: "Outline size", param: "outline", default: 2,  min: 0,  max: 6 },
  dividerSize: { label: "Divider size", param: "divider", default: 3,  min: 0,  max: 10 },
}

// A usable whole number for a setting: the default if missing or not a number,
// otherwise rounded and kept within the setting's min / max
export function styleValue(key, raw) {
  const setting = STYLE_SETTINGS[key]
  if (raw === null || raw === undefined || String(raw).trim() === "") return setting.default
  const n = Math.round(Number(raw))
  if (!Number.isFinite(n)) return setting.default
  return Math.min(setting.max, Math.max(setting.min, n))
}
