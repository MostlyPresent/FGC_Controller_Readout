import { useEffect, useState, useRef } from 'react'
import './Conf.css'

import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableRow from '@mui/material/TableRow';
import Paper from '@mui/material/Paper';
import InputLabel from '@mui/material/InputLabel';
import MenuItem from '@mui/material/MenuItem';
import FormControl from '@mui/material/FormControl';
import Select from '@mui/material/Select';
import Button from '@mui/material/Button';

import SouthIcon from '@mui/icons-material/South';
import NorthIcon from '@mui/icons-material/North';
import EastIcon from '@mui/icons-material/East';
import WestIcon from '@mui/icons-material/West';
import StarIcon from '@mui/icons-material/Star';

import saveAs from 'file-saver';
import configData from './config.json';
import ButtonIcon from './ButtonIcon';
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
    return <DirectionIcon sx={{color: "black",}}/>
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

function ButtonSelector(gameButtons, game, index, number, buttonPairs, setButtonPair){
  const [button, setButton] = useState("-");

  const handleButtonChange = (event) => {
    setButton(event.target.value);

    let newPairList = [...buttonPairs];
    if(event.target.value == "-")
      newPairList[index][number] = -1;
    else 
    newPairList[index][number] = event.target.value;
    console.log(newPairList);
    setButtonPair(newPairList);
  };

  return (
    <FormControl style={{margin: "auto", padding: "5px"}}>
      <Select
        variant='standard'
        value={button}
        onChange={handleButtonChange}
        sx={{
          color: "white",
          // Fixed size fitting a 30px icon, so the row doesn't resize when "-" becomes an icon
          width: "60px",
          "& .MuiSelect-select": {
            height: "30px",
            minHeight: "30px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "0 24px 0 0",
          },
          "& .MuiSelect-select img, & .MuiSelect-select svg": {
            display: "block",
          },
          "& .MuiOutlinedInput-notchedOutline": {
            borderColor: "white",
          },
          "& .MuiOutlinedInput-notchedOutline:hover": { //not working
            borderColor: "white",
          },
          "& .MuiOutlinedInput-notchedOutline:focus": { //not working
            borderColor: "white",
          },
        }}
      >
        <MenuItem value={"-"}>-</MenuItem>
        {gameButtons.map((button, index) => (
          <MenuItem value={index}>{buttonMappingImage(button, game)}</MenuItem>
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

  const[displayUrl, setDisplayUrl] = useState(window.location.href.slice(0, -12) + "?page=display")

  let controllerConnectedIcon = url + "/ControllerPropts/Others/Ouya/Ouya_O.png"
  let controllerDisconnectedIcon = url + "/ControllerPropts/Others/Controller_Disconnected.png"

  const [game, setGame] = useState(configData.Game);
  const [controllerType, setControllerType] = useState(configData["Controller"]);
  const [controller, setController] = useState(false);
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
    [-1, -1],[-1, -1],[-1, -1],[-1, -1],[-1, -1],[-1, -1],[-1, -1],[-1, -1],[-1, -1],[-1, -1]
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

  const saveConfig = (event) => {
    // Keep every game's button list from the current config, so none get dropped
    let json = JSON.stringify({...configData, "Controller": controllerType, "Game": game, "buttonsBindings": buttonPairs});
    var blob = new Blob([json], {type: "application/json;charset=utf-8"});
    saveAs(blob, "config.json");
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
      <p style={{fontSize: "50px", margin: 0}} >Config Page {controller ? <img src={controllerConnectedIcon} width="50" /> : <img src={controllerDisconnectedIcon} width="50" />}</p>
      <br/>
        <Button variant="contained" onClick={saveConfig}>Save Url</Button>
      <br/>
        <p>{displayUrl + "&game=" + game + "&buttons=" + JSON.stringify(buttonPairs)}</p>
      <br/>
      <FormControl style={{width: "25%", margin: "auto", padding: "5px"}}>
        <InputLabel id="demo-simple-select-label" sx={{ color: "white", margin: "auto", padding: "5px", paddingLeft: "7px"}}>Game</InputLabel>
        <Select
          labelId="demo-simple-select-label"
          id="demo-simple-select"
          value={game}
          label="Game"
          onChange={handleGameChange}
          sx={{
            color: "white",
            "& .MuiOutlinedInput-notchedOutline": {
              borderColor: "white",
            },
            "& .MuiOutlinedInput-notchedOutline:hover": { //not working
              borderColor: "white",
            },
            "& .MuiOutlinedInput-notchedOutline:focus": { //not working
              borderColor: "white",
            },
          }}
          variant="outlined"
        >
          <MenuItem value={"SF6"}>SF6</MenuItem>
          <MenuItem value={"2XKO"}>2XKO</MenuItem>
          <MenuItem value={"COTW"}>COTW</MenuItem>
          <MenuItem value={"Tekken"}>Tekken 8</MenuItem>
          <MenuItem value={"Strive"}>Strive</MenuItem>

        </Select>
      </FormControl>
      <FormControl style={{width: "25%", margin: "auto", padding: "5px"}}>
        <InputLabel id="demo-simple-select-label" sx={{ color: "white", margin: "auto", padding: "5px", paddingLeft: "7px"}}>Controller</InputLabel>
        <Select
          labelId="demo-simple-select-label"
          id="demo-simple-select"
          value={controllerType}
          label="Controller"
          onChange={handleControllerChange}
          sx={{
            color: "white",
            "& .MuiOutlinedInput-notchedOutline": {
              borderColor: "white",
            },
            "& .MuiOutlinedInput-notchedOutline:hover": { //not working
              borderColor: "white",
            },
            "& .MuiOutlinedInput-notchedOutline:focus": { //not working
              borderColor: "white",
            },
          }}
        >
          <MenuItem value={"PS5"}>PS5</MenuItem>
          <MenuItem value={"PS4"}>PS4</MenuItem>
          <MenuItem value={"Xbox Series"}>Xbox Series X|S</MenuItem>
          <MenuItem value={"Xbox One"}>Xbox One</MenuItem>
          <MenuItem value={"Xbox 360"}>Xbox 360</MenuItem>
        </Select>
      </FormControl>
      <TableContainer component={Paper} sx={{backgroundColor: "#1c1f29", width: "fit-content", maxWidth: "100%", margin: "auto"} }>
          <Table sx={{backgroundColor: "#1c1f29", margin: "auto", width: "auto", "& td:last-child": { width: "auto" }}} >
            <TableBody >
              {pressedButtons.filter((button, index) => {return index < 8}).map((button, index) => (
              <TableRow>
                <TableCell >{convertToControllerIcon(controllerType, index)}</TableCell>
                <TableCell >{button ? (<Paper sx={{background: "green", padding: "15px 4px", width: "25px"}}/>) : (<Paper sx={{background: "white", padding: "15px 4px", width: "25px"}}/>) }</TableCell>
                <TableCell >
                  {ButtonSelector(gameButtons, game, index, 0, buttonPairs, setButtonPairs)}
                </TableCell>
                <TableCell sx={{borderRight: "3px solid", borderColor: "#ffffff" }}>
                  {ButtonSelector(gameButtons, game, index, 1, buttonPairs, setButtonPairs)}
                </TableCell>

                <TableCell >{convertToControllerIcon(controllerType, index+8)}</TableCell>
                <TableCell >{pressedButtons[index+8] ? (<Paper sx={{background: "green", padding: "15px 4px", width: "25px"}}/>) : (<Paper sx={{background: "white", padding: "15px 4px", width: "25px"}}/>) }</TableCell>
                <TableCell >
                  {ButtonSelector(gameButtons, game, index+8, 0, buttonPairs, setButtonPairs)}
                </TableCell>
                <TableCell >
                  {ButtonSelector(gameButtons, game, index+8, 1, buttonPairs, setButtonPairs)}
                </TableCell>
              </TableRow>
              ))}
            </TableBody>
          </Table>
      </TableContainer>
    </div>
  )
}

export default Conf


  
