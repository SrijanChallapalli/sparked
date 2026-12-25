# Sparked

An arcade chase game in chunky 3D pixel art. You got fired, you got electrocuted, and now you're very fast. Run down ten rivals, beat them in combo fights, and take back your Spark.

![Sparked title screen](docs/preview.png)

## How to play

| Keys | What they do |
|---|---|
| `←` `→` | Switch lanes, and dodge swings in fights |
| `W` `A` `S` `D` | Type the combo when time slows (more keys join later) |
| `P` or `Esc` | Pause |
| `M` | Mute |

- Clean combos vault obstacles and make you faster.
- Catch your rival to start a fight. Fill the bar to win.
- You have 3 hearts. Rival attacks and repeated crashes cost them.
- Coins buy suits.

It is built for a keyboard, with basic touch buttons on phones.

## Run it on your computer

There is no build step, but the game has to be served, not opened as a file:

```
npm start
```

Then open the address it prints. You can use any other static server too.

The game loads Three.js from jsDelivr and its fonts from Google Fonts, so it needs an internet connection.

## Put it online

It is a plain static site, so any static host works. Serve the repository root.

## Files

| File | What's in it |
|---|---|
| `index.html` | Page, menus, HUD, controls and saved data |
| `sim.js` | Game rules. All difficulty settings are in `TUNE` at the top |
| `view.js` | 3D scene, characters, animations and cameras |
| `sound.js` | Music and sound effects, generated in code |
| `loader.js` | Loading screen |
| `story.js` | The animated origin comic |
| `tools/balance.mjs` | Simulated players for testing difficulty: `npm run balance` |

To change the title or Brent's name, edit `NAMES` in `index.html`. Rival designs and suits are near the top of `view.js`.

High scores, coins and suits are saved in each player's own browser.
