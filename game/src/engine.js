// Terrace Wardens — battle engine: grid, movement ranges, damage, turns.
let uid = 1;
function makeUnit(cls, side, x, y) {
  const c = CLASSES[cls];
  return { id: uid++, cls, side, x, y, hp: c.hp, maxHp: c.hp, atk: c.atk, def: c.def,
           move: c.move, range: c.range, speed: c.speed, acted: false, moved: false,
           cooldown: 0, slow: 0, guard: false, alive: true };
}
function newBattle(mapIndex, seed) {
  const map = MAPS[mapIndex];
  const units = [];
  HERO_CLASSES.forEach((cls, i) => units.push(makeUnit(cls, "hero", HERO_STARTS[i][0], HERO_STARTS[i][1])));
  map.foes.forEach(([cls, x, y]) => units.push(makeUnit(cls, "foe", x, y)));
  return { mapIndex, map, units, round: 1, phase: "hero", selected: null, mode: "move",
           log: ["Round 1 — Wardens, hold the terraces!"], seed: seed || 7, over: null, floaters: [] };
}
const W = 10, H = 7;
const inBounds = (x, y) => x >= 0 && y >= 0 && x < W && y < H;
const terrainAt = (b, x, y) => b.map.rows[y][x];
const unitAt = (b, x, y) => b.units.find(u => u.alive && u.x === x && u.y === y);
const dist = (a, b2) => Math.abs(a.x - b2.x) + Math.abs(a.y - b2.y);
function moveCost(b, x, y) {
  const t = terrainAt(b, x, y);
  if (t === "#") return Infinity;
  if (t === "~") return 2;
  return 1;
}
// Dijkstra reachable tiles for a unit, with path costs.
function reachable(b, unit) {
  const budget = unit.move - (unit.slow > 0 ? 2 : 0);
  const best = new Map([[unit.x + "," + unit.y, 0]]);
  const queue = [[0, unit.x, unit.y]];
  while (queue.length) {
    queue.sort((a, c) => a[0] - c[0]);
    const [cost, x, y] = queue.shift();
    for (const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]]) {
      const nx = x + dx, ny = y + dy;
      if (!inBounds(nx, ny)) continue;
      const step = moveCost(b, nx, ny);
      if (!isFinite(step)) continue;
      const occ = unitAt(b, nx, ny);
      if (occ && occ.side !== unit.side) continue;
      const nc = cost + step;
      if (nc > budget) continue;
      const key = nx + "," + ny;
      if (best.has(key) && best.get(key) <= nc) continue;
      best.set(key, nc);
      queue.push([nc, nx, ny]);
    }
  }
  best.delete(unit.x + "," + unit.y);
  for (const key of [...best.keys()]) {
    const [x, y] = key.split(",").map(Number);
    if (unitAt(b, x, y)) best.delete(key);
  }
  return best;
}
function attackTiles(b, unit, fromX, fromY) {
  const tiles = [];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const d = Math.abs(x - fromX) + Math.abs(y - fromY);
    if (d >= 1 && d <= unit.range) tiles.push(x + "," + y);
  }
  return tiles;
}
function terrainMods(b, unit) {
  const t = terrainAt(b, unit.x, unit.y);
  return { atk: t === "^" ? 3 : 0, def: t === "^" ? 2 : t === "~" ? -2 : 0 };
}
// Deterministic damage preview: base + high ground - defence, flanking +3.
function damagePreview(b, attacker, defender, bonus) {
  const flank = b.units.some(u => u.alive && u.side === attacker.side && u.id !== attacker.id && dist(u, defender) === 1);
  const raw = attacker.atk + terrainMods(b, attacker).atk + (bonus || 0) + (flank ? 3 : 0);
  const def = Math.max(0, defender.def + terrainMods(b, defender).def + (defender.guard ? 4 : 0));
  return { dmg: Math.max(1, raw - def), flank, lethal: Math.max(1, raw - def) >= defender.hp };
}
function applyDamage(b, attacker, defender, bonus, label) {
  const { dmg, flank } = damagePreview(b, attacker, defender, bonus);
  defender.hp -= dmg;
  b.floaters.push({ x: defender.x, y: defender.y, text: "-" + dmg + (flank ? " FLANK!" : ""), cls: "dmg" });
  b.log.unshift(`${CLASSES[attacker.cls].name} ${label || "hits"} ${CLASSES[defender.cls].name} for ${dmg}${flank ? " (flanking!)" : ""}.`);
  if (defender.hp <= 0) {
    defender.hp = 0; defender.alive = false;
    b.floaters.push({ x: defender.x, y: defender.y, text: "KO!", cls: "ko" });
    b.log.unshift(`💀 ${CLASSES[defender.cls].name} is down!`);
  }
  checkEnd(b);
  return dmg;
}
function heal(b, target, amount) {
  const real = Math.min(amount, target.maxHp - target.hp);
  target.hp += real;
  b.floaters.push({ x: target.x, y: target.y, text: "+" + real, cls: "heal" });
  return real;
}
function checkEnd(b) {
  if (b.over) return;
  if (!b.units.some(u => u.alive && u.side === "foe")) b.over = "win";
  if (!b.units.some(u => u.alive && u.side === "hero")) b.over = "lose";
}
function turnOrder(b) {
  return b.units.filter(u => u.alive).slice().sort((a, c) => c.speed - a.speed || a.id - c.id);
}
function endHeroPhase(b) {
  b.phase = "foe";
  b.selected = null;
  runEnemyPhase(b);
  if (b.over) return;
  b.round++;
  b.phase = "hero";
  for (const u of b.units) {
    u.acted = false; u.moved = false; u.guard = false;
    if (u.cooldown > 0) u.cooldown--;
    if (u.slow > 0) u.slow--;
    if (u.alive && terrainAt(b, u.x, u.y) === "*") heal(b, u, 6);
  }
  b.log.unshift(`— Round ${b.round} —`);
}
