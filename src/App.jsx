import { useEffect, useState, useRef } from 'react'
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

// On the display page (?page=display) the game and button layout come from the URL.
// The config page's live preview passes them in as props instead.
const queryParameters = new URLSearchParams(window.location.search)
const urlButtonsLayout = JSON.parse(queryParameters.get("buttons"))
const urlGame = queryParameters.get("game")
const urlBackground = queryParameters.get("bg") ?? DEFAULT_BACKGROUND

// How far the analog stick must be pushed (0-1) before it counts as a direction
const STICK_DEADZONE = 0.5

const FRAME_MS = 1000 / 60   // length of one 60fps frame in milliseconds
const MAX_FRAMES = 99        // frame counter display cap
const MAX_ROWS = 20          // history rows kept
const NUM_BUTTONS = 16

// Frame-count box: fixed size that fits the widest count (99, see MAX_FRAMES),
// so 1 and 99 get the same box, with the number centred both ways
const FRAME_BOX_SX = {
  background: "#000000",
  color: "#ffffff",
  boxSizing: "border-box",
  width: "36px",
  height: "30px",
  padding: 0,
  marginLeft: "auto",   // stay against the right edge of the cell, as before
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  lineHeight: 1,
}

function createData(
  frames,
  direction,
  buttons,
) {
  return { frames, direction, buttons }
}

// Every cell's content is exactly this tall, so all rows are the same height
// whatever they show (arrow, neutral star, buttons or nothing)
const ROW_CONTENT_HEIGHT = 30

const DIRECTIONS = ["North", "South", "East", "West", "NorthEast", "NorthWest", "SouthEast", "SouthWest"]

// Fixed 30x30 black box the direction arrow / neutral star sits in
const DIRECTION_BOX_SX = {
  background: "#000000",
  boxSizing: "border-box",
  width: ROW_CONTENT_HEIGHT,
  height: ROW_CONTENT_HEIGHT,
  padding: 0,
  margin: "0 auto",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
}

function convertToIcon(direction)
{
  let url = window.location.pathname.slice(0, -11)

  if (DIRECTIONS.includes(direction)) {
    return (
      <Paper sx={DIRECTION_BOX_SX}>
        <img src={url + "/Directions/" + direction + ".svg"} width={ROW_CONTENT_HEIGHT} height={ROW_CONTENT_HEIGHT} className="direction-icon" style={{display: "block"}} />
      </Paper>
    )
  }

  // Neutral (no direction held)
  return (
    <Paper sx={DIRECTION_BOX_SX}><StarIcon sx={{color: "white", fontSize: 24, display: "block"}}/></Paper>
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

function convertToButtonIcon(buttonString, game){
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
      tekkenGrid = <TekkenButtons key="tekken-grid" pressed={pressed} size={ROW_CONTENT_HEIGHT} />
    }
    names = names.filter((name) => !TEKKEN_GRID_BUTTONS.includes(name))
  }

  // A fixed-height strip, so a row with buttons is the same height as one without.
  // Each icon fits inside 30x30 (object-fit keeps non-square pictures in proportion).
  return (
    <div style={{display: "flex", alignItems: "center", gap: "5px", height: ROW_CONTENT_HEIGHT}}>
      {tekkenGrid}
      {names.map((name) => {
        const src = url + "/" + game + "/" + name + ".png"
        return (
          <ButtonIcon key={src} src={src} label={name} size={ROW_CONTENT_HEIGHT}
            style={{display: "block", height: ROW_CONTENT_HEIGHT, objectFit: "contain"}} />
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
function App({ game = urlGame, buttonsLayout = urlButtonsLayout, background = urlBackground, preview = false }) {
  const bgColor = backgroundColor(background)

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
      <TableContainer component={Paper} sx={{backgroundColor: "transparent"}}>
        <Table size="small" aria-label="a dense table" sx={{backgroundColor: "transparent"}} >
          <TableBody>
            <TableRow >
              <TableCell align="right"  sx={{fontSize: 20, fontWeight: "bold", minWidth: "25px", paddingRight: "0px"}}><Paper sx={FRAME_BOX_SX}>{firstRow.frames}</Paper></TableCell>
              <TableCell align="center" >{convertToIcon(firstRow.direction)}</TableCell>
              <TableCell align="center" sx={{fontSize: 20, fontWeight: "bold"}}>{convertToButtonIcon(firstRow.buttons, game)}</TableCell>
            </TableRow>
            {rows.map((row, i) => (
              <TableRow key={i}>
                <TableCell align="right" sx={{fontSize: 20, fontWeight: "bold",  paddingRight: "0px"}}><Paper sx={FRAME_BOX_SX}>{row.frames}</Paper></TableCell>
                <TableCell align="center">{convertToIcon(row.direction)}</TableCell>
                <TableCell align="center" sx={{fontSize: 20, fontWeight: "bold"}}>{convertToButtonIcon(row.buttons, game)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </div>
  )
}

export default App


  
