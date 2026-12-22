// Lantern Harbor Grand Prix — entrypoint.
// Copies the playable game and its screenshots into the output
// directory and writes a dossier describing the entry.
// Deterministic: no clock, no randomness, no network.
import { mkdirSync, readdirSync, readFileSync, writeFileSync, chmodSync } from "node:fs";
import { createHash } from "node:crypto";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL(".", import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR || join(root, "out");

mkdirSync(out, { recursive: true });
chmodSync(out, 0o755);

function copyTree(rel: string): string[] {
  const src = join(root, rel);
  const dst = join(out, rel);
  mkdirSync(dst, { recursive: true });
  chmodSync(dst, 0o755);
  const copied: string[] = [];
  for (const name of readdirSync(src).sort()) {
    const from = join(src, name);
    const to = join(dst, name);
    // Write fresh files (never copy read-only modes across).
    writeFileSync(to, readFileSync(from));
    chmodSync(to, 0o644);
    copied.push(`${rel}/${name}`);
  }
  return copied;
}

const gameFiles = copyTree("game");
const screenshots = copyTree("screenshots");

function sha256(rel: string): string {
  return createHash("sha256").update(readFileSync(join(root, rel))).digest("hex");
}

const dossier = {
  title: "Lantern Harbor Grand Prix",
  kind: "kart-racer-game",
  summary:
    "An original offline kart racer on a lantern-lit harbor circuit at night. " +
    "Eight karts start on a numbered grid, race five laps against seven AI rivals, " +
    "pick up item crates (Turbo Pepper boost, Bubble Shield, Harbor Magnet, Oil Slick), " +
    "collect harbor tokens, drift through corners, and cross a checkered finish line " +
    "under a lantern gantry to win, with a full results table.",
  howToPlay: [
    "Open game/index.html in a desktop browser — it plays offline from its own files.",
    "Click START RACE (or press Enter). You start 4th on the grid.",
    "W / Up: drive. A,D / Left,Right: steer. S / Down: brake and reverse.",
    "SPACE: use the item in your slot. SHIFT: drift. P: pause. M: mute. R: restart.",
    "Mouse: hold to drive, hold a low corner to steer.",
    "Finish five laps before the seven rival karts to take the trophy.",
  ],
  features: [
    "Complete race loop: title screen, countdown start lights, grid start, live standings, lap counter, minimap, speedometer, finish detection and results podium",
    "Seven AI rivals with individual skill, racing lines, corner braking, item use and gentle rubber-banding",
    "Four original pick-up items with position-weighted odds, plus collectible harbor tokens",
    "Arcade kart physics: acceleration, braking, reverse, drifting, off-road slowdown, harbor-wall barriers and kart-to-kart bumps",
    "Procedurally drawn night harbor: water, boats, lighthouse, container docks, houses, pines and lanterns strung along the circuit — no external assets",
    "Synthesized WebAudio engine, countdown, pickup, lap and fanfare sounds",
    "Single static file game (game/index.html), zero network requests, zero dependencies",
  ],
  controls: {
    drive: "W / ArrowUp / hold mouse",
    steer: "A,D / ArrowLeft,ArrowRight / hold low mouse corner",
    brakeReverse: "S / ArrowDown",
    useItem: "Space",
    drift: "Shift",
    pause: "P",
    mute: "M",
    restart: "R",
  },
  race: { karts: 8, laps: 5, items: ["Turbo Pepper", "Bubble Shield", "Harbor Magnet", "Oil Slick"] },
  files: [...gameFiles, ...screenshots].map((rel) => ({ path: rel, sha256: sha256(rel) })),
  screenshots,
  entrypoint: "game/index.html",
};

writeFileSync(join(out, "dossier.json"), JSON.stringify(dossier, null, 2) + "\n");
chmodSync(join(out, "dossier.json"), 0o644);
console.log("Lantern Harbor Grand Prix: wrote dossier.json, game/ and screenshots/ to", out);
