# Paper Glide: Canyon Run

A 3D paper plane flying game built with Three.js.

## Controls
- A/D or arrow keys to steer, or drag to glide
- Esc or P to pause

## Run locally
The game uses JavaScript modules, so opening `index.html` by double-clicking will not work. Start a local server in this folder:

    python -m http.server 8000

Then open http://localhost:8000

## Structure
    index.html       Page markup
    css/style.css    Styles
    js/main.js       Game logic
    js/audio.js      Music and sound effects
    js/textures.js   Procedural textures
    js/config.js     Skins and day/night settings
    js/dom.js        Page element references
