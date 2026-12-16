# Dhanmondi Drive • Bus Edition

**[Play in your browser](https://nafis-tamim.github.io/dhanmondi-drive/)** · [Download the offline game](https://github.com/nafis-tamim/dhanmondi-drive/raw/refs/heads/main/docs/Dhanmondi-Drive.html) · [Made by Nafis Tamim](https://nafis-tamim.github.io/)

Start outside the gates of Dhaka City College. Choose a bus, follow the yellow line through Dhanmondi and bring your passengers back to campus. Switch to the driver's seat, take a walk by the lake or explore the city in monsoon rain.

## Choose your route

Select a bus at the top of the screen or use the number keys. Each bus keeps its own best time.

| Key | Bus | First stop | Second stop | Final stop |
| --- | --- | --- | --- | --- |
| 1 | ঢাকা সিটি কলেজ · City College | Dhanmondi Lake | New Market | Dhaka City College |
| 2 | রমজান · Romjan | Science Lab | North Plaza | Dhaka City College |
| 3 | মিডলাইন · Midline | Lakeview Café | Science Lab | Dhaka City College |

Stop inside each yellow marker for about two seconds. The door opens automatically and passengers board or get off. Open the map to start another route or choose free roam.

## Controls

| Action | Keys |
| --- | --- |
| Drive or walk | W A S D or arrow keys |
| Stop at a marker or jump on foot | Space |
| Change camera | C · press twice from the starting view for the driver's seat |
| Look around or behind | Drag the view or hold V |
| Open or close the door while stopped | O |
| Leave or rejoin the bus | F |
| Sprint on foot | Shift |
| Horn and sound | H to honk, B to toggle audio |
| Map and route options | M |
| Pause, graphics and weather | P or Esc |
| Recover the bus | R · adds five seconds on a timed route |

On a touch screen, turn the device sideways. Use the arrows to drive and hold the **P** pedal to stop.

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

The streets, liveries and routes are creative interpretations of Dhaka for this game.
