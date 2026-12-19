import { useState } from 'react'

// Shows a button's icon image. If the image can't be loaded (e.g. no icon file yet),
// falls back to a round text badge with the button's name.
// Give it key={src} so the fallback resets when the image changes.
export default function ButtonIcon({ src, label, size = 30, style }) {
  const [failed, setFailed] = useState(false)

  if (failed) {
    return (
      <span
        style={{
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          boxSizing: "border-box",
          minWidth: size,
          height: size,
          padding: "0 3px",
          borderRadius: size / 2,
          background: "#333",
          border: "2px solid #777",
          color: "white",
          fontSize: Math.round(size * 0.37),
          fontWeight: "bold",
          lineHeight: 1,
          ...style,
        }}
      >
        {label}
      </span>
    )
  }

  return <img src={src} width={size} style={style} alt={label} onError={() => setFailed(true)} />
}
