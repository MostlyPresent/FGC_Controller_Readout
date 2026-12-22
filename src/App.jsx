import { useEffect, useState, useRef, useId } from 'react'
import './App.css'

import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableRow from '@mui/material/TableRow';
import Paper from '@mui/material/Paper';

import SouthIcon from '@mui/icons-material/South';
import SouthEastIcon from '@mui/icons-material/SouthEast';
import SouthWestIcon from '@mui/icons-material/SouthWest';
import NorthIcon from '@mui/icons-material/North';
import NorthEastIcon from '@mui/icons-material/NorthEast';
import NorthWestIcon from '@mui/icons-material/NorthWest';
import EastIcon from '@mui/icons-material/East';
import WestIcon from '@mui/icons-material/West';
import StarIcon from '@mui/icons-material/Star';

import configData from './config.json';
import ButtonIcon from './ButtonIcon';
import TekkenButtons, { TEKKEN_GRID_BUTTONS } from './TekkenButtons';
import { backgroundColor, DEFAULT_BACKGROUND } from './backgrounds';
import { STYLE_SETTINGS, styleValue } from './displayStyle';

// On the display page (?page=display) the game and button layout come from the URL.
// The config page's live preview passes them in as props instead.
const queryParameters = new URLSearchParams(window.location.search)
const urlButtonsLayout = JSON.parse(queryParameters.get("buttons"))
const urlGame = queryParameters.get("game")
const urlBackground = queryParameters.get("bg") ?? DEFAULT_BACKGROUND
const urlTextSize = styleValue("textSize", queryParameters.get(STYLE_SETTINGS.textSize.param))
const urlOutlineSize = styleValue("outlineSize", queryParameters.get(STYLE_SETTINGS.outlineSize.param))
const urlDividerSize = styleValue("dividerSize", queryParameters.get(STYLE_SETTINGS.dividerSize.param))

// How far the analog stick must be pushed (0-1) before it counts as a direction
const STICK_DEADZONE = 0.5

const FRAME_MS = 1000 / 60   // length of one 60fps frame in milliseconds
const MAX_FRAMES = 99        // frame counter display cap
const MAX_ROWS = 20          // history rows kept
const NUM_BUTTONS = 16

// The boxes have no fill; instead the white number / arrow / star inside gets a black
// outline (see OutlineFilter), so it stays readable over any scene.
const BOX_OUTLINE_SX = {
  background: "transparent",
  boxShadow: "none",
}

// An SVG filter that draws a solid black outline `size` px thick around whatever it is
// applied to (text or picture), following its exact shape: it grows the shape's
// silhouette by `size`, fills that black, and puts the original back on top.
// The filter area is widened so the outline isn't clipped at the edges.
function OutlineFilter({ id, size }) {
  return (
    <svg width="0" height="0" style={{position: "absolute"}} aria-hidden="true">
      <filter id={id} x="-50%" y="-50%" width="200%" height="200%">
        <feMorphology in="SourceAlpha" operator="dilate" radius={size} result="grown" />
        <feFlood floodColor="#000000" />
        <feComposite in2="grown" operator="in" />
        <feMerge>
          <feMergeNode />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
    </svg>
  )
}

// Frame-count box: fixed size that fits the widest count (99, see MAX_FRAMES) at the
// chosen text size and outline, so 1 and 99 get the same box, with the number centred.
// Never smaller than the original 36x30 box.
function frameBoxSx(textSize, outlineSize, outline) {
  return {
    ...BOX_OUTLINE_SX,
    color: "#ffffff",
    fontSize: textSize,
    fontWeight: "bold",
    filter: outline,
    boxSizing: "border-box",
    width: Math.max(36, Math.ceil(textSize * 1.3 + outlineSize * 2 + 4)),
    height: Math.max(iconSizeFor(textSize), textSize + outlineSize * 2),
    padding: 0,
    marginLeft: "auto",   // stay against the right edge of the cell, as before
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    lineHeight: 1,
  }
}

function createData(
  frames,
  direction,
  buttons,
) {
  return { frames, direction, buttons }
}

// Icon size (arrows, star, button pictures) at the default text size; icons grow and
// shrink with the text size from here (30px at text size 20)
const BASE_ICON_SIZE = 30
const BASE_TEXT_SIZE = 20

// Every cell's content is exactly this tall, so all rows are the same height
// whatever they show (arrow, neutral star, buttons or nothing)
function iconSizeFor(textSize) {
  return Math.round(BASE_ICON_SIZE * textSize / BASE_TEXT_SIZE)
}

const DIRECTIONS = ["North", "South", "East", "West", "NorthEast", "NorthWest", "SouthEast", "SouthWest"]

// Fixed square box (icon size) the direction arrow / neutral star sits in
function directionBoxSx(size) {
  return {
    ...BOX_OUTLINE_SX,
    boxSizing: "border-box",
    width: size,
    height: size,
    padding: 0,
    margin: "0 auto",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  }
}

// `outline` is the CSS filter for the black outline ("none" when the outline size is 0)
function convertToIcon(direction, outline, size)
{
  let url = window.location.pathname.slice(0, -11)
  const boxSx = directionBoxSx(size)

  if (DIRECTIONS.includes(direction)) {
    return (
      <Paper sx={boxSx}>
        {/* brightness turns the grey arrow white, then the outline goes around it */}
        <img src={url + "/Directions/" + direction + ".svg"} width={size} height={size}
          style={{display: "block", filter: "brightness(200%) " + (outline === "none" ? "" : outline)}} />
      </Paper>
    )
  }

  // Neutral (no direction held): the star is 80% of the box, as before (24 in 30)
  return (
    <Paper sx={boxSx}><StarIcon sx={{color: "white", fontSize: Math.round(size * 0.8), display: "block", filter: outline}}/></Paper>
  )
}

// Direction name ("North", "SouthWest", "" for neutral) from the four held directions.
// Opposite directions held together cancel out (e.g. Up+Down on a leverless controller).
function directionName(up, down, left, right) {
  const vertical = up === down ? "" : (up ? "North" : "South")
  const horizontal = left === right ? "" : (left ? "West" : "East")
  return vertical + horizontal
}

function buttonMapping(button, game, buttonsLayout){
  let buttons = ""

  if (button < 12){
    // Only include the slots that have a game button picked (-1 means "-" / none)
    buttons += buttonsLayout[button]
      .filter((slot) => slot !== -1)
      .map((slot) => configData[game][slot])
      .join(":")
  } else {
    switch(button){
      case 12: 
        buttons = "North"
        break
      case 13: 
        buttons = "South"
        break
      case 14: 
        buttons = "West"
        break
      case 15: 
        buttons = "East"
        break
    }
  }
  return buttons
}

function convertToButtonIcon(buttonString, game, size){
  let url = window.location.pathname.slice(0, -11)
  if (process.env.NODE_ENV == 'development'){
    url = ""
  }

  // buttonString looks like " LP MK:HK" — split it into exact button names,
  // so e.g. "HS" doesn't also match "S" and "Dash" doesn't match "D"
  const pressed = new Set(buttonString.split(/[\s:]+/).filter(Boolean))
  let names = (configData[game] ?? []).filter((name) => name != null && pressed.has(name))

  // Tekken: show 1-4 together as one four-dot grid, other buttons (Heat, Rage Art) as icons
  let tekkenGrid = null
  if (game === "Tekken") {
    if (TEKKEN_GRID_BUTTONS.some((b) => pressed.has(b))) {
      tekkenGrid = <TekkenButtons key="tekken-grid" pressed={pressed} size={size} />
    }
    names = names.filter((name) => !TEKKEN_GRID_BUTTONS.includes(name))
  }

  // A fixed-height strip, so a row with buttons is the same height as one without.
  // Each icon fits inside a size x size square (object-fit keeps non-square pictures in
  // proportion); the gap between them scales too (5px at the default size).
  return (
    <div style={{display: "flex", alignItems: "center", gap: Math.round(size / 6), height: size}}>
      {tekkenGrid}
      {names.map((name) => {
        const src = url + "/" + game + "/" + name + ".png"
        return (
          <ButtonIcon key={src} src={src} label={name} size={size}
            style={{display: "block", height: size, objectFit: "contain"}} />
        )
      })}
    </div>
  )
}

// Read the current state of buttons 0-15 from the last connected controller.
// The left analog stick is folded into the D-pad buttons (12-15).
function readButtons() {
  const pressed = new Array(NUM_BUTTONS).fill(false)

  const controllers = navigator.getGamepads()
  let controller
  for (let i = 0; i < controllers.length; i++) {
    if (controllers[i] != null)
      controller = controllers[i]
  }
  if (!controller) return pressed

  for (let j = 0; j < NUM_BUTTONS; j++) {
    pressed[j] = controller.buttons[j]?.pressed ?? false
  }

  if (controller.axes.length >= 2) {
    const x = controller.axes[0]
    const y = controller.axes[1]
    pressed[12] ||= y < -STICK_DEADZONE  // North
    pressed[13] ||= y >  STICK_DEADZONE  // South
    pressed[14] ||= x < -STICK_DEADZONE  // West
    pressed[15] ||= x >  STICK_DEADZONE  // East
  }

  return pressed
}

// True if controller button i has at least one game button assigned to it on the config page
function isAssigned(i, buttonsLayout) {
  const pair = buttonsLayout?.[i]
  // Any number of slots (older URLs have 2, current ones 3); -1 means none picked
  return Array.isArray(pair) && pair.some((slot) => slot !== -1)
}

// Which buttons count for the readout: the D-pad / stick (12-15) always, and face
// buttons / bumpers / triggers (0-7) only when they're assigned a game button.
// Buttons 8-11 (select/start/L3/R3) are always ignored.
function isTracked(i, buttonsLayout) {
  if (i > 11) return true
  return i < 8 && isAssigned(i, buttonsLayout)
}

// `preview` is set when shown inside the config page, so the display only
// colours its own box there instead of the whole browser window
function App({
  game = urlGame,
  buttonsLayout = urlButtonsLayout,
  background = urlBackground,
  textSize = urlTextSize,
  outlineSize = urlOutlineSize,
  dividerSize = urlDividerSize,
  preview = false,
}) {
  const bgColor = backgroundColor(background)

  // Black outline around the numbers, arrows and star (no filter at all when the size is 0).
  // useId gives this display its own filter id; React's ids contain ":", which aren't safe in url(#...).
  const outlineId = "outline" + useId().replace(/:/g, "")
  const outline = outlineSize > 0 ? `url(#${outlineId})` : "none"
  const frameBox = frameBoxSx(textSize, outlineSize, outline)
  const iconSize = iconSizeFor(textSize)

  // White line under every row (and so along the bottom of the table)
  const divider = `${dividerSize}px solid #ffffff`
  const rowSx = { borderBottom: divider }
  const cellSx = { borderBottom: divider }
  // Direction cell: 9px on its right instead of MUI's 16px, so with the buttons
  // cell's 16px left padding the arrow -> first button gap is 25px (was 32px)
  const directionCellSx = { ...cellSx, paddingRight: "9px" }

  // On the display page, colour the whole window. Transparent leaves the page as it
  // was, so OBS's own transparent browser-source background still applies.
  useEffect(() => {
    if (preview || bgColor === "transparent") return
    const previous = document.body.style.backgroundColor
    document.body.style.backgroundColor = bgColor
    return () => { document.body.style.backgroundColor = previous }
  }, [bgColor, preview])

  // The polling loop below starts once and keeps running, so it reads game / layout
  // through this ref to always see the latest values (they change live on the config page)
  const settings = useRef({ game, buttonsLayout })
  settings.current = { game, buttonsLayout }

  const [firstRow, setFirstRow] = useState(createData(0, "N", "-"))
  const [rows, setRows] = useState([])

  // Loop state lives in a ref so the polling loop never sees stale values
  const loop = useRef({
    wasPressed: new Array(NUM_BUTTONS).fill(false),
    rowStart: performance.now(),
    current: createData(0, "N", "-"),
    rows: [],
  })

  useEffect(() => {
    let rafId

    const tick = () => {
      const s = loop.current
      const now = performance.now()
      const pressed = readButtons()
      const { game, buttonsLayout } = settings.current

      let buttonsString = ""
      // 12 up, 13 down, 14 left, 15 right
      const directionString = directionName(pressed[12], pressed[13], pressed[14], pressed[15])
      let changed = false

      for (let i = 0; i < NUM_BUTTONS; i++) {
        if (pressed[i] && i < 8 && isAssigned(i, buttonsLayout)) {
          buttonsString += " " + buttonMapping(i, game, buttonsLayout)
        }

        if (isTracked(i, buttonsLayout) && pressed[i] !== s.wasPressed[i]) {
          changed = true
          s.wasPressed[i] = pressed[i]
        }
      }

      if (changed) {
        // Close the current row with its measured duration and start a new one
        const heldFrames = Math.max(1, Math.round((now - s.rowStart) / FRAME_MS))
        const finished = { ...s.current, frames: Math.min(MAX_FRAMES, heldFrames) }
        s.rows = [finished, ...s.rows].slice(0, MAX_ROWS)
        s.rowStart = now
        setRows(s.rows)
      }

      // Frames elapsed since this input began, counting the frame in progress as 1
      const frames = Math.min(MAX_FRAMES, Math.floor((now - s.rowStart) / FRAME_MS) + 1)
      const next = createData(frames, directionString, buttonsString || " \n\n ")
      s.current = next

      // Only re-render when something visible has changed
      setFirstRow(prev =>
        prev.frames === next.frames &&
        prev.direction === next.direction &&
        prev.buttons === next.buttons ? prev : next
      )

      rafId = requestAnimationFrame(tick)
    }

    rafId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafId)
  }, [])

  return (
    <div style={{backgroundColor: bgColor, minHeight: "100%"}}>
      {outlineSize > 0 && <OutlineFilter id={outlineId} size={outlineSize} />}
      {/* Square, shadowless container: Paper's default rounded corners clip the dividers'
          ends into curves and its drop shadow draws a faint rounded edge round the table */}
      <TableContainer component={Paper} sx={{backgroundColor: "transparent", borderRadius: 0, boxShadow: "none"}}>
        <Table size="small" aria-label="a dense table" sx={{backgroundColor: "transparent", borderBottom: divider}} >
          <TableBody>
            <TableRow sx={rowSx}>
              <TableCell align="right"  sx={{...cellSx, minWidth: "25px", paddingRight: "0px"}}><Paper sx={frameBox}>{firstRow.frames}</Paper></TableCell>
              <TableCell align="center" sx={directionCellSx}>{convertToIcon(firstRow.direction, outline, iconSize)}</TableCell>
              <TableCell align="center" sx={{...cellSx, fontSize: 20, fontWeight: "bold"}}>{convertToButtonIcon(firstRow.buttons, game, iconSize)}</TableCell>
            </TableRow>
            {rows.map((row, i) => (
              <TableRow key={i} sx={rowSx}>
                <TableCell align="right" sx={{...cellSx, paddingRight: "0px"}}><Paper sx={frameBox}>{row.frames}</Paper></TableCell>
                <TableCell align="center" sx={directionCellSx}>{convertToIcon(row.direction, outline, iconSize)}</TableCell>
                <TableCell align="center" sx={{...cellSx, fontSize: 20, fontWeight: "bold"}}>{convertToButtonIcon(row.buttons, game, iconSize)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </div>
  )
}

export default App


  
