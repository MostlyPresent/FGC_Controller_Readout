// Tekken-style button display: four dots in a clover, laid out like the controller
//   1 2     (left punch, right punch)
//   3 4     (left kick,  right kick)
// The right column sits slightly higher, matching Tekken's own button icon.
// Pressed buttons are lit in their Tekken colour; the rest are dark grey.

export const TEKKEN_GRID_BUTTONS = ["1", "2", "3", "4"]

// Positions on a 128x128 canvas, colours sampled from Tekken's button icon
const DOTS = {
  "1": { cx: 37, cy: 41, color: "#18a3c3" },  // blue
  "2": { cx: 91, cy: 34, color: "#d9bf2c" },  // yellow
  "3": { cx: 37, cy: 95, color: "#60a94f" },  // green
  "4": { cx: 91, cy: 88, color: "#bb2f4f" },  // red
}

const DOT_RADIUS = 24.5
const OUTLINE_RADIUS = 32.5   // 8px outline around each dot
const OUTLINE_COLOR = "#101616"
const UNLIT_COLOR = "#424d4c"

export default function TekkenButtons({ pressed, size = 30, style }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 128 128"
      style={{ display: "block", ...style }}
      aria-label={"Tekken " + TEKKEN_GRID_BUTTONS.filter((b) => pressed.has(b)).join("+")}
    >
      {/* Outline first, so the dots' outlines merge into one clover shape */}
      {TEKKEN_GRID_BUTTONS.map((b) => (
        <circle key={"o" + b} cx={DOTS[b].cx} cy={DOTS[b].cy} r={OUTLINE_RADIUS} fill={OUTLINE_COLOR} />
      ))}
      {TEKKEN_GRID_BUTTONS.map((b) => (
        <circle
          key={b}
          cx={DOTS[b].cx}
          cy={DOTS[b].cy}
          r={DOT_RADIUS}
          fill={pressed.has(b) ? DOTS[b].color : UNLIT_COLOR}
        />
      ))}
    </svg>
  )
}
