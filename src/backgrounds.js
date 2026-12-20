// Background colours the display page can use, picked on the config page.
// The key goes in the display URL as &bg=<key> (no "#", which would break the URL).
export const BACKGROUNDS = [
  { key: "transparent", label: "Transparent", color: "transparent" },
  { key: "green", label: "Green screen", color: "#00ff00" },
  { key: "blue", label: "Blue screen", color: "#0000ff" },
  { key: "magenta", label: "Magenta", color: "#ff00ff" },
  { key: "black", label: "Black", color: "#000000" },
  { key: "dark", label: "Dark grey", color: "#1c1f29" },
]

export const DEFAULT_BACKGROUND = "transparent"

// Colour for a background key; unknown or missing keys fall back to transparent
export function backgroundColor(key) {
  return (BACKGROUNDS.find((b) => b.key === key) ?? BACKGROUNDS[0]).color
}
