# FGC_Controller_Readout
A Web Application designed to replicate the input reader in many fighting games

# Setting up config

Note: Not all controllers will work, I've only tested a PS5 controller and a Haute leverless

1. Open `index.html` in your browser, set up your game and buttons, then click **Show Url**.
2. Set **Game** to desired game.
3. Connect your controller or press a button on your controller to auto set Controller type.
4. You can tell if your controller is detected if the icon next to the title is a green circle.
5. If your controller is working you should see the corresponding button light up green.
6. Set Buttons matching your in-game setup.

# Adding to OBS as browser source

1. Copy the URL shown on the config page.
2. In OBS, click **+** under **Sources**, choose **Browser**, name it and click **OK**.
3. Leave **Local file** unticked and paste the URL into the **URL** box.
4. Set **Width** and **Height** to fit your layout, e.g. **400** × **1080** for a tall strip down the side.
5. Tick **Use custom frame rate** and set it to **60**.
6. Keep the default **Custom CSS** (`background-color: rgba(0, 0, 0, 0)`) if the background is **Transparent**, so your scene shows through.
7. Untick **Shutdown source when not visible**, so it keeps reading your controller when you switch scenes.
8. Click **OK**. If you change settings on the config page later, copy the new URL and paste it into the source's properties again.
