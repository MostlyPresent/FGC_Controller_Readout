import { useEffect, useState, useRef } from 'react'
import './Conf.css'

import Paper from '@mui/material/Paper';
import MenuItem from '@mui/material/MenuItem';
import FormControl from '@mui/material/FormControl';
import Select from '@mui/material/Select';
import InputBase from '@mui/material/InputBase';
import Button from '@mui/material/Button';

import SouthIcon from '@mui/icons-material/South';
import NorthIcon from '@mui/icons-material/North';
import EastIcon from '@mui/icons-material/East';
import WestIcon from '@mui/icons-material/West';
import StarIcon from '@mui/icons-material/Star';

import configData from './config.json';
import ButtonIcon from './ButtonIcon';
import App from './App';
import { BACKGROUNDS, DEFAULT_BACKGROUND } from './backgrounds';
import { STYLE_SETTINGS, styleValue } from './displayStyle';
import TekkenButtons, { TEKKEN_GRID_BUTTONS } from './TekkenButtons';
import { Link } from '@mui/material';

function convertToIcon(direction)
{

  let background = "#000000"
  let color = "white"
  let padding = "5px 6px, 0px 6px"

  switch(direction){
    case 'North': 
      return(
        <Paper sx={{background: background, padding: "5px 6px 0px 6px"}} ><NorthIcon sx={{color: "white",}}/></Paper>
      )
    case 'South': 
      return(
        <Paper sx={{background: background, padding: "5px 6px 0px 6px"}} ><SouthIcon sx={{color: "white",}}/></Paper>
      )
    case 'East': 
      return(
        <Paper sx={{background: background, padding: "5px 6px 0px 6px"}} ><EastIcon sx={{color: "white",}}/></Paper>
      )
    case 'West': 
      return(
        <Paper sx={{background: background, padding: "5px 6px 0px 6px"}} ><WestIcon sx={{color: "white",}}/></Paper>
      )
    case 'SouthEast': 
      return(
        <Paper sx={{background: background, padding: "5px 6px 0px 6px"}} ><SouthEastIcon sx={{color: "white",}}/></Paper>
      )
    case 'NorthEast': 
      return(
        <Paper sx={{background: background, padding: "5px 6px 0px 6px"}} ><NorthEastIcon sx={{color: "white",}}/></Paper>
      )
    case 'SouthWest': 
      return(
        <Paper sx={{background: background, padding: "5px 6px 0px 6px"}} ><SouthWestIcon sx={{color: "white",}}/></Paper>
      )
    case 'NorthWest': 
      return(
        <Paper sx={{background: background, padding: "5px 6px 0px 6px"}} ><NorthWestIcon sx={{color: "white",}}/></Paper>
      )
    case '': 
      return(
        <Paper sx={{background: background, padding: "5px 6px 0px 6px"}} ><StarIcon sx={{color: "white",}}/></Paper>
      )
    default:
      return(
        direction
      )
  }
}

function buttonMapping(button){
  switch(button){
    case 0: 
      return(
        "LK"
      )
    case 1: 
      return(
        "MK"
      )
    case 2: 
      return(
        "LP"
      )
    case 3: 
      return(
         "MP"
      )
    case 4: 
      return(
         "HP+HK"
      )
    case 5: 
      return(
         "HP"
      )
    case 6: 
      return(
         "MP+MK"
      )
    case 7: 
      return(
         "HK"
      )
    case 12: 
      return(
         "North"
      )
    case 13: 
      return(
         "South"
      )
    case 14: 
      return(
         "West"
      )
    case 15: 
      return(
         "East"
      )

    default:
      return(
        button
      )
  }
}

const DIRECTION_ICONS = { North: NorthIcon, South: SouthIcon, East: EastIcon, West: WestIcon }

function buttonMappingImage(button, game){
  const DirectionIcon = DIRECTION_ICONS[button]
  if (DirectionIcon) {
    return <DirectionIcon sx={{color: "white",}}/>
  }

  // Tekken 1-4: show the four-dot grid with just this button lit
  if (game === "Tekken" && TEKKEN_GRID_BUTTONS.includes(button)) {
    return <TekkenButtons pressed={new Set([button])} size={30} />
  }

  let url = window.location.pathname.slice(0, -11)
  if (process.env.NODE_ENV == 'development'){
    url = ""
  }
  const src = url + "/" + game + "/" + button + ".png"
  return <ButtonIcon key={src} src={src} label={button} size={30} />
}

// Icon file for each button index, in W3C "standard" Gamepad order:
//  0 bottom face, 1 right face, 2 left face, 3 top face,
//  4 left bumper, 5 right bumper, 6 left trigger, 7 right trigger,
//  8 back/share, 9 start/options, 10 left stick click, 11 right stick click,
//  12 d-pad up, 13 d-pad down, 14 d-pad left, 15 d-pad right
// https://www.w3.org/TR/gamepad/#remapping
const CONTROLLER_ICONS = {
  "PS4": {
    folder: "Others/PS4",
    files: [
      "PS4_Cross", "PS4_Circle", "PS4_Square", "PS4_Triangle",
      "PS4_L1", "PS4_R1", "PS4_L2", "PS4_R2",
      "PS4_Share", "PS4_Options", "PS4_Left_Stick_Click", "PS4_Right_Stick_Click",
      "PS4_Dpad_Up", "PS4_Dpad_Down", "PS4_Dpad_Left", "PS4_Dpad_Right",
    ],
  },
  "PS5": {
    folder: "PS5",
    files: [
      "PS5_Cross", "PS5_Circle", "PS5_Square", "PS5_Triangle",
      "PS5_L1", "PS5_R1", "PS5_L2", "PS5_R2",
      "PS5_Share", "PS5_Options", "PS5_Left_Stick_Click", "PS5_Right_Stick_Click",
      "PS5_Dpad_Up", "PS5_Dpad_Down", "PS5_Dpad_Left", "PS5_Dpad_Right",
    ],
  },
  "Xbox 360": {
    folder: "Others/Xbox 360",
    files: [
      "360_A", "360_B", "360_X", "360_Y",
      "360_LB", "360_RB", "360_LT", "360_RT",
      "360_Back", "360_Start", "360_Left_Stick_Click", "360_Right_Stick_Click",
      "360_Dpad_Up", "360_Dpad_Down", "360_Dpad_Left", "360_Dpad_Right",
    ],
  },
  "Xbox One": {
    folder: "Others/Xbox One",
    files: [
      "XboxOne_A", "XboxOne_B", "XboxOne_X", "XboxOne_Y",
      "XboxOne_LB", "XboxOne_RB", "XboxOne_LT", "XboxOne_RT",
      "XboxOne_Windows", "XboxOne_Menu", "XboxOne_Left_Stick_Click", "XboxOne_Right_Stick_Click",
      "XboxOne_Dpad_Up", "XboxOne_Dpad_Down", "XboxOne_Dpad_Left", "XboxOne_Dpad_Right",
    ],
  },
  "Xbox Series": {
    folder: "Xbox Series",
    files: [
      "XboxSeriesX_A", "XboxSeriesX_B", "XboxSeriesX_X", "XboxSeriesX_Y",
      "XboxSeriesX_LB", "XboxSeriesX_RB", "XboxSeriesX_LT", "XboxSeriesX_RT",
      "XboxSeriesX_View", "XboxSeriesX_Menu", "XboxSeriesX_Left_Stick_Click", "XboxSeriesX_Right_Stick_Click",
      "XboxSeriesX_Dpad_Up", "XboxSeriesX_Dpad_Down", "XboxSeriesX_Dpad_Left", "XboxSeriesX_Dpad_Right",
    ],
  },
}

// Guess the controller type from the Gamepad API id string.
// Chromium: "DualSense Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 0ce6)"
// Firefox:  "54c-ce6-DualSense Wireless Controller"
// Returns a CONTROLLER_ICONS key, or null if it can't tell.
function detectControllerType(id, currentType) {
  const s = id.toLowerCase()

  let vendor = s.match(/vendor:\s*([0-9a-f]{1,4})/)?.[1]
  let product = s.match(/product:\s*([0-9a-f]{1,4})/)?.[1]
  if (!vendor) {
    const ff = s.match(/^([0-9a-f]{1,4})-([0-9a-f]{1,4})-/)
    if (ff) [, vendor, product] = ff
  }
  vendor = vendor?.padStart(4, "0")
  product = product?.padStart(4, "0")

  // Sony
  if (vendor === "054c") {
    if (["0ce6", "0df2"].includes(product)) return "PS5"   // DualSense, DualSense Edge
    return "PS4"
  }

  // Microsoft (vendor id visible, e.g. Firefox or non-Windows)
  if (vendor === "045e") {
    if (["028e", "0719"].includes(product)) return "Xbox 360"
    if (["0b12", "0b13"].includes(product)) return "Xbox Series"
    return "Xbox One"
  }

  // XInput on Windows hides the model, so any Xbox pad looks like a 360.
  // Keep the user's Xbox choice if they already picked one.
  if (s.includes("xinput") || s.includes("xbox")) {
    return currentType.startsWith("Xbox") ? currentType : "Xbox Series"
  }

  return null
}

function convertToControllerIcon(controllerType, index){
  let url = window.location.pathname.slice(0, -11)
  if (process.env.NODE_ENV == 'development'){
    url = ""
  }

  const icons = CONTROLLER_ICONS[controllerType] ?? CONTROLLER_ICONS["PS4"]
  const file = icons.files[index]
  if (!file) return null

  return (
    <img src={`${url}/ControllerPropts/${icons.folder}/${file}.png`} width="50" />
  )
}

// Dropdown styles live in Conf.css (.dropdown, .dropdown-icon-select, .dropdown-wide, .dropdown-menu).
// The open list is a separate popup, so it gets its class through MenuProps.
const DROPDOWN_MENU_PROPS = { PaperProps: { className: "dropdown-menu" } }

// How many game buttons can be assigned to one controller button
const SLOTS_PER_BUTTON = 3

function ButtonSelector(gameButtons, game, index, number, buttonPairs, setButtonPair){
  const [button, setButton] = useState("-");

  const handleButtonChange = (event) => {
    setButton(event.target.value);

    // Copy this button's slots too, rather than changing the old list in place
    const value = event.target.value == "-" ? -1 : event.target.value;
    const newPairList = buttonPairs.map((slots, i) =>
      i === index ? slots.map((slot, n) => n === number ? value : slot) : slots
    );
    setButtonPair(newPairList);
  };

  return (
    <FormControl key={number} style={{margin: "auto", padding: "5px"}}>
      <Select
        variant='standard'
        disableUnderline
        value={button}
        onChange={handleButtonChange}
        className="dropdown dropdown-icon-select"
        MenuProps={DROPDOWN_MENU_PROPS}
      >
        <MenuItem value={"-"}><span className="icon-slot">-</span></MenuItem>
        {gameButtons.map((button, index) => (
          <MenuItem key={button} value={index}>
            <span className="icon-slot">{buttonMappingImage(button, game)}</span>
          </MenuItem>
        ))}
      </Select>
    </FormControl>
  );
}

function Conf() {
  const [pressedButtons, setPressedButtons] = useState([false, false, false, false, false, false, false, false, false, false, false, false, false, false, false, false])

  let url = window.location.pathname.slice(0, -11)
  if (process.env.NODE_ENV == 'development'){
    url = ""
  }

  // This page's own address (e.g. file:///.../dist/index.html) without any ?query or #hash,
  // plus the display-page flag. Works for the built file and the dev server alike.
  const displayUrl = window.location.href.split(/[?#]/)[0] + "?page=display"
  // Whether the OBS setup steps are shown
  const [showObsHelp, setShowObsHelp] = useState(false);

  let controllerConnectedIcon = url + "/ControllerPropts/Others/Ouya/Ouya_O.png"
  let controllerDisconnectedIcon = url + "/ControllerPropts/Others/Controller_Disconnected.png"

  const [game, setGame] = useState(configData.Game);
  const [controllerType, setControllerType] = useState(configData["Controller"]);
  const [controller, setController] = useState(false);
  // Display page background (see backgrounds.js); defaults to transparent
  const [background, setBackground] = useState(configData.Background ?? DEFAULT_BACKGROUND);
  // Text / outline / divider sizes for the display, as typed (so a box can be cleared
  // while typing); styleValue turns them into whole numbers within each setting's limits
  const [styleInputs, setStyleInputs] = useState(() =>
    Object.fromEntries(Object.entries(STYLE_SETTINGS).map(([key, s]) => [key, String(s.default)]))
  );
  const styleSizes = Object.fromEntries(
    Object.keys(STYLE_SETTINGS).map((key) => [key, styleValue(key, styleInputs[key])])
  );
  // id of the controller we last auto-detected; only re-detect when a different one connects,
  // so a manual choice in the dropdown isn't overwritten
  const lastDetectedId = useRef(null);
  const [gameButtons, setGameButtons] = useState([
    "LP",
    "MP",
    "HP",
    "LK",
    "MK",
    "HK",
  ]);

  const [buttonPairs, setButtonPairs] = useState([
    // One entry per controller button (16), each with SLOTS_PER_BUTTON game-button slots; -1 = none
    ...Array.from({length: 16}, () => new Array(SLOTS_PER_BUTTON).fill(-1))
  ]);
  //in pressedButtons [i] pairs to the game buttons based on the buttonPairs list
  //i.e buttonPairs[0] = pressedButtons[0]
  //  [0, 1] = pressedButtons[0]
  // gameButtons[0], gameButtons[1] = pressedButtons[0] 
  // so when pressedButtons[0] is pressed LP and LK are to be shown on inputs display

  const handleGameChange = (event) => {

    setGame(event.target.value);
    setGameButtons(configData[event.target.value])

  };

  const handleControllerChange = (event) => {
    setControllerType(event.target.value);
  };

  // The full display-page URL for the current settings (what OBS needs)
  const fullDisplayUrl = displayUrl + "&game=" + game + "&buttons=" + JSON.stringify(buttonPairs) + "&bg=" + background
    + Object.entries(STYLE_SETTINGS).map(([key, s]) => "&" + s.param + "=" + styleSizes[key]).join("")
  // Brief "Copied!" / "Copy failed" feedback on the button
  const [copyStatus, setCopyStatus] = useState(null);

  const copyUrl = async () => {
    try {
      await navigator.clipboard.writeText(fullDisplayUrl);
      setCopyStatus("Copied!");
    } catch {
      // Fallback for browsers that block the Clipboard API (e.g. on some file:// pages)
      const textArea = document.createElement("textarea");
      textArea.value = fullDisplayUrl;
      document.body.appendChild(textArea);
      textArea.select();
      const ok = document.execCommand("copy");
      document.body.removeChild(textArea);
      setCopyStatus(ok ? "Copied!" : "Copy failed");
    }
    setTimeout(() => setCopyStatus(null), 2000);
  }

  useEffect(()=> {
    let interval = setInterval(() => {

      const controllers = navigator.getGamepads();
      
      let controller;

      for(let i = 0; i < controllers.length; i++){
        if(controllers[i] != null)
        controller = controllers[i];
      }
      if(controller){
        setController(true)
        if (controller.id !== lastDetectedId.current) {
          lastDetectedId.current = controller.id
          const id = controller.id
          setControllerType(prev => detectControllerType(id, prev) ?? prev)
        }
        let new_buttons = [...pressedButtons]
        for(let j = 0; j < new_buttons.length; j++){
          new_buttons[j] = controller.buttons[j].pressed
        }
        setPressedButtons(new_buttons)
      } else (
        setController(false)
      )
    }, 12)
    return () => clearInterval(interval) 
  })

  return (
    <div style={{width: "100%", height: "100%", margin: 0, padding: 0, color: "white", background:"#1c1f29"}}>
      <br/>
      <p style={{fontSize: "50px", margin: 0}} >Config Page {controller ? <img src={controllerConnectedIcon} width="50" style={{verticalAlign: "middle"}}/> : <img src={controllerDisconnectedIcon} width="50" style={{verticalAlign: "middle"}}/>}</p>
      <br/>
      <div style={{display: "flex", gap: "12px", justifyContent: "center"}}>
        <Button variant="contained" onClick={copyUrl}>{copyStatus ?? "Copy Url"}</Button>
        <Button
          variant="outlined"
          onClick={() => setShowObsHelp(!showObsHelp)}
        >
          {showObsHelp ? "Hide OBS Instructions" : "Show OBS Instructions"}
        </Button>
      </div>
      <br/>
      {showObsHelp && (
        <>
          <div className="obs-help">
            <h3>Adding it to OBS</h3>
            <ol>
              <li>Click <b>Copy Url</b> above.</li>
              <li>In OBS, click <b>+</b> under <b>Sources</b>, choose <b>Browser</b>, name it and click <b>OK</b>.</li>
              <li>Leave <b>Local file</b> unticked and paste the URL into the <b>URL</b> box.</li>
              <li>Set <b>Width</b> and <b>Height</b> to fit your layout, e.g. <b>400</b> × <b>1080</b> for a tall strip down the side.</li>
              <li>Tick <b>Use custom frame rate</b> and set it to <b>60</b>.</li>
              <li>Keep the default <b>Custom CSS</b> (<code>background-color: rgba(0, 0, 0, 0)</code>) if the background is <b>Transparent</b>, so your scene shows through.</li>
              <li>Untick <b>Shutdown source when not visible</b>, so it keeps reading your controller when you switch scenes.</li>
              <li>Click <b>OK</b>. If you change settings here later, copy the new URL and paste it into the source's properties again.</li>
            </ol>
          </div>
        </>
      )}
      <br/>
      <div className="config-layout">
        {/* Left-hand side: game / controller choice above the button assignments */}
        <div className="config-main">
          <div className="config-dropdowns">
            <FormControl className="config-dropdown-field">
              <label id="game-select-label" className="dropdown-label">Game</label>
              <Select
                labelId="game-select-label"
                id="game-select"
                value={game}
                onChange={handleGameChange}
                variant="standard"
                disableUnderline
                className="dropdown dropdown-wide"
                MenuProps={DROPDOWN_MENU_PROPS}
              >
                <MenuItem value={"SF6"}>SF6</MenuItem>
                <MenuItem value={"2XKO"}>2XKO</MenuItem>
                <MenuItem value={"COTW"}>COTW</MenuItem>
                <MenuItem value={"Tekken"}>Tekken 8</MenuItem>
                <MenuItem value={"Strive"}>Strive</MenuItem>
              </Select>
            </FormControl>
            <FormControl className="config-dropdown-field">
              <label id="controller-select-label" className="dropdown-label">Controller</label>
              <Select
                labelId="controller-select-label"
                id="controller-select"
                value={controllerType}
                onChange={handleControllerChange}
                variant="standard"
                disableUnderline
                className="dropdown dropdown-wide"
                MenuProps={DROPDOWN_MENU_PROPS}
              >
                <MenuItem value={"PS5"}>PS5</MenuItem>
                <MenuItem value={"PS4"}>PS4</MenuItem>
                <MenuItem value={"Xbox Series"}>Xbox Series X|S</MenuItem>
                <MenuItem value={"Xbox One"}>Xbox One</MenuItem>
                <MenuItem value={"Xbox 360"}>Xbox 360</MenuItem>
              </Select>
            </FormControl>
          </div>
          {/* Two columns of button cards: buttons 0-7 down the left, 8-15 down the right */}
          <div className="button-grid">
            {pressedButtons.map((pressed, index) => (
              <div key={index} className={pressed ? "button-card pressed" : "button-card"}>
                {convertToControllerIcon(controllerType, index)}
                {Array.from({length: SLOTS_PER_BUTTON}, (_, slot) =>
                  ButtonSelector(gameButtons, game, index, slot, buttonPairs, setButtonPairs)
                )}
              </div>
            ))}
          </div>
        </div>
        {/* Right-hand side: display background choice, with a live preview of the display below */}
        <div className="config-side">
          <div className="config-dropdowns">
            <FormControl className="config-dropdown-field">
              <label id="background-select-label" className="dropdown-label">Background</label>
              <Select
                labelId="background-select-label"
                id="background-select"
                value={background}
                onChange={(event) => setBackground(event.target.value)}
                variant="standard"
                disableUnderline
                className="dropdown dropdown-wide"
                MenuProps={DROPDOWN_MENU_PROPS}
              >
                {BACKGROUNDS.map((bg) => (
                  <MenuItem key={bg.key} value={bg.key}>
                    <span
                      className={bg.color === "transparent" ? "color-swatch transparent" : "color-swatch"}
                      style={{backgroundColor: bg.color}}
                    />
                    {bg.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </div>
          {/* Size settings for the display, side by side under the background choice */}
          <div className="config-dropdowns">
            {Object.entries(STYLE_SETTINGS).map(([key, s]) => (
              <FormControl key={key} className="config-dropdown-field">
                <label htmlFor={key + "-input"} className="dropdown-label">{s.label}</label>
                <InputBase
                  id={key + "-input"}
                  type="number"
                  value={styleInputs[key]}
                  onChange={(event) => setStyleInputs({...styleInputs, [key]: event.target.value})}
                  // Leaving the box tidies it up to the value actually used (e.g. empty -> default)
                  onBlur={() => setStyleInputs({...styleInputs, [key]: String(styleSizes[key])})}
                  inputProps={{min: s.min, max: s.max, step: 1}}
                  className="dropdown dropdown-wide number-input"
                />
              </FormControl>
            ))}
          </div>
          <div className="demo-panel">
            <div className="demo-title">Preview (Slower and more buggy then final output) </div>
            <div className="demo-view">
              <App game={game} buttonsLayout={buttonPairs} background={background} {...styleSizes} preview />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Conf


  
