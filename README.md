# Dhanmondi Drive • Campus Edition

**[Play in your browser](https://nafis-tamim.github.io/dhanmondi-drive/)** · [Download the offline game](https://github.com/nafis-tamim/dhanmondi-drive/raw/refs/heads/main/docs/Dhanmondi-Drive.html) · [Made by Nafis Tamim](https://nafis-tamim.github.io/)

Start on Mirpur Road in a white Dhaka City College uniform with an ID card and a black Udvash backpack. Hold **W** to walk through the gate, across the courtyard and into Physics Room 101. Press **C** for a first-person view of the board.

Walk up to any bus, sedan, CNG or cycle rickshaw and press **F**. The vehicle stays where you leave it. Use **Space** to stop and **F** to get out. You can take over moving traffic when it comes within reach.

## Explore Dhaka

Open **M** and pick **Set GPS** to see the route or **Visit now** to arrive on foot. Choose one of 13 places or click a street. Use **Zoom in** for a closer view. The blue P marks your last vehicle.

- Cross the road from the City College gate to find the glass frontage of Popular Medical.
- Follow Mirpur Road north to Happy Arcade and look for the red উদ্ভাস sign.
- Head south past Science Lab to Dhaka College, New Market and Nilkhet.
- Take Road No. 2 towards Dhanmondi Lake or drive along New Elephant Road towards Katabon and Shahbag.

## Choose your route

Select a bus at the top of the screen or use the number keys. Each bus keeps its own best time.

| Key | Bus | First stop | Second stop | Final stop |
| --- | --- | --- | --- | --- |
| 1 | ঢাকা সিটি কলেজ · City College | Happy Arcade | Dhanmondi Lake | Dhaka City College |
| 2 | রমজান · Romjan | Science Lab | Dhaka College | Dhaka City College |
| 3 | মিডলাইন · Midline | Science Lab | Katabon | Dhaka City College |

Stop inside each yellow marker for about two seconds. The door opens automatically and passengers board or get off. Open the map to start another route or choose free roam.

## Controls

| Action | Keys |
| --- | --- |
| Drive or walk | W A S D or arrow keys |
| Stop at a marker or jump on foot | Space |
| Change camera | C · press twice from the starting view for the driver's seat |
| Look around or behind | Drag the view or hold V |
| Open or close the door while stopped | O |
| Enter or leave a nearby vehicle | F |
| Sprint on foot | Shift |
| Horn and sound | H to honk, B to toggle audio |
| Map and route options | M |
| Pause, graphics and weather | P or Esc |
| Return to the gate on foot or recover a vehicle | R · adds five seconds on a timed route |

On a touch screen, drag to look around and tap the vehicle prompt to get in. Landscape gives a wider view. Use the arrows to drive and hold the **P** pedal to stop.

## Run locally

For offline play, download [Dhanmondi-Drive.html](docs/Dhanmondi-Drive.html) using GitHub’s **Download raw file** button and open it in a browser. All artwork, fonts and game code are embedded.

To work on the source, use Node.js 20 or later and npm. Run the following commands from the repository root.

```sh
npm ci
npm test
npm run build
```

Open the generated `docs/Dhanmondi-Drive.html` directly, or serve the web build with `python -m http.server 8080 --directory docs` and visit [localhost](http://localhost:8080/).

## Project layout

- `src/` contains the world, bus models, simulation, controls, rendering and audio.
- `docs/a/` holds the original game textures, fonts and [third-party notices](docs/a/licenses.txt). Keep this directory when rebuilding.
- `check.mjs` checks the bus models, geometry, traffic and routing.
- `build.mjs` bundles the browser and offline editions with esbuild.

GitHub Pages serves `/docs` on `main`. Commit the rebuilt files with source changes to update the playable version.

## Map and artwork

The game uses a hand-built street network of roughly 17 km. Major roads and landmarks follow the local geography. Minor roads, distances, campus interiors, bus routes and liveries are adapted for gameplay. This is a playable section of Dhaka with original 3D models and painted signs. All game assets are bundled locally.

Some landmark positions were checked using © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) via Mapcarta, including [Happy Arcade](https://mapcarta.com/W161571246) and [Dhaka College](https://mapcarta.com/W380529177).
