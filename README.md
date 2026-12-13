# THE BELOW — Demo 2 Multiplayer-First Build

## Run locally
- Install Node.js 18+
- `npm install`
- `npm start`
- Open `http://localhost:10000`

## Deploy
Use a Node web service. Build command: `npm install`; start command: `npm start`.
The server serves the WebXR client and Socket.IO multiplayer endpoint on the same HTTPS origin.

## Included in this demo build
- WebXR entry point and desktop fallback; medium graphics default.
- Multiplayer host/join with four-character room codes, 4-player cap, player identity, synchronized positions, shared pickup state, host-controlled weather/time/friendly-fire setting, disconnect cleanup.
- Optional WebRTC mesh proximity voice signaling (microphone permission and HTTPS required; real-world network/NAT behavior must be tested).
- Forest environment, water feature, road, cabins/outposts, points of interest, Site 09 exterior and simple interior room layout.
- Survival HUD, hunger/thirst/temperature, pickups/inventory counters, basic creature pursuit for Wanderer/Screecher/Brute/Watcher.
- Weather presets, day/night, supply-drop event, survivor discovery placeholder, local save/load.
- Physical phone UI/apps, flashlight, sandbox, Dev Mode gate `0911`, feature toggles.
- Medium graphics default and selectable presets.

## Important honest limitations for this prototype
This is a broad systems prototype, not a finished or release-ready game. Voice chat is experimental and requires headset/browser permission plus two-device testing. WebXR controller locomotion/grab interactions and full-body IK are not yet implemented. NPC trust/recruitment/betrayal and actual survivor resource runs are only represented by a discovery placeholder. Several phone apps are UI stubs; camera feeds require a real generator/power system. Story Mode is intentionally marked coming soon. Wildlife, crafting/repair progression, persistent multiplayer save authority, full bunker rooms, detailed map reveal, and full ending/chapter logic remain on the verification/implementation checklist. Graphics presets change render resolution only; they are not separately optimized quality tiers yet.
