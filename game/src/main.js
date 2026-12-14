// Terrace Wardens — input, abilities, screenshot staging, boot.
let battle = null;
const ui = { hover: null, hoverUnit: null, screen: "title" };
const app = document.getElementById("app");
function render() {
  app.innerHTML = ui.screen === "title" ? titleView() : gameView(battle, ui);
  if (battle) battle.floaters = [];
}
function selected() { return battle.units.find(u => u.id === battle.selected); }
function useAbility(b, unit, tx, ty) {
  const target = unitAt(b, tx, ty);
  if (unit.cls === "spear") {
    const dx = Math.sign(tx - unit.x), dy = Math.sign(ty - unit.y);
    if (dx && dy) return false;
    let x = unit.x + dx, y = unit.y + dy, hit = false;
    while (inBounds(x, y) && Math.abs(x - unit.x) + Math.abs(y - unit.y) <= 4) {
      const u = unitAt(b, x, y);
      if (u && u.side === "foe") { applyDamage(b, unit, u, 8 - unit.atk, "pierces"); hit = true; }
      x += dx; y += dy;
    }
    return hit;
  }
  if (unit.cls === "archer") {
    let hit = false;
    for (let y = ty - 1; y <= ty + 1; y++) for (let x = tx - 1; x <= tx + 1; x++) {
      const u = inBounds(x, y) && unitAt(b, x, y);
      if (u && u.side === "foe") { applyDamage(b, unit, u, 6 - unit.atk, "rains reeds on"); hit = true; }
    }
    return hit;
  }
  if (unit.cls === "monk") {
    if (!target || target.side !== "hero") return false;
    heal(b, target, 14); target.slow = 0;
    b.log.unshift(`🏮 Lantern Monk kindles ${CLASSES[target.cls].name} (+14 HP).`);
    return true;
  }
  if (unit.cls === "rider") {
    if (!target || target.side !== "foe") return false;
    applyDamage(b, unit, target, 6, "charges into");
    const dx = Math.sign(target.x - unit.x), dy = Math.sign(target.y - unit.y);
    const nx = target.x + dx, ny = target.y + dy;
    if (target.alive && inBounds(nx, ny) && !unitAt(b, nx, ny) && terrainAt(b, nx, ny) !== "#") {
      target.x = nx; target.y = ny;
      b.log.unshift(`🐃 ${CLASSES[target.cls].name} is knocked back!`);
    }
    return true;
  }
  return false;
}
function onTile(x, y) {
  if (!battle || battle.over || battle.phase !== "hero") return;
  const clicked = unitAt(battle, x, y);
  const sel = selected();
  if (sel && battle.mode === "move" && !sel.moved && reachable(battle, sel).has(x + "," + y)) {
    sel.x = x; sel.y = y; sel.moved = true; battle.mode = "attack";
    battle.log.unshift(`${CLASSES[sel.cls].name} moves to ${"ABCDEFGHIJ"[x]}${y + 1}.`);
    return render();
  }
  if (sel && battle.mode === "attack" && !sel.acted && clicked && clicked.side === "foe" &&
      dist(sel, clicked) >= 1 && dist(sel, clicked) <= sel.range) {
    applyDamage(battle, sel, clicked, 0, "attacks");
    sel.acted = true;
    return render();
  }
  if (sel && battle.mode === "ability" && !sel.acted && !sel.cooldown &&
      Math.abs(x - sel.x) + Math.abs(y - sel.y) <= Math.max(sel.range, 3)) {
    if (useAbility(battle, sel, x, y)) {
      sel.acted = true; sel.cooldown = 3;
      return render();
    }
  }
  if (clicked && clicked.side === "hero") {
    battle.selected = clicked.id;
    battle.mode = clicked.moved ? "attack" : "move";
  } else if (clicked) {
    ui.hoverUnit = clicked;
  }
  render();
}
document.addEventListener("click", (e) => {
  const btn = e.target.closest("[data-act]");
  if (btn) {
    const act = btn.dataset.act, sel = battle && selected();
    if (act === "start" || act === "restart") { battle = newBattle(0); ui.screen = "game"; }
    if (act === "next") { battle = newBattle(battle.mapIndex + 1); }
    if (act === "end" && battle && !battle.over) endHeroPhase(battle);
    if (sel && ["move", "attack", "ability"].includes(act)) battle.mode = act;
    if (sel && act === "guard" && !sel.acted) { sel.guard = true; sel.acted = true; battle.log.unshift(`🛡 ${CLASSES[sel.cls].name} guards (+4 DEF).`); }
    if (sel && act === "wait") { sel.acted = true; sel.moved = true; battle.selected = null; }
    return render();
  }
  const tile = e.target.closest(".tile");
  if (tile) onTile(Number(tile.dataset.x), Number(tile.dataset.y));
});
document.addEventListener("mousemove", (e) => {
  const tile = e.target.closest && e.target.closest(".tile");
  const key = tile ? tile.dataset.x + "," + tile.dataset.y : null;
  if (key !== ui.hover) {
    ui.hover = key;
    ui.hoverUnit = tile && battle ? unitAt(battle, Number(tile.dataset.x), Number(tile.dataset.y)) : null;
    if (ui.screen === "game") render();
  }
});
document.addEventListener("keydown", (e) => {
  if (!battle || ui.screen !== "game") return;
  if (e.key >= "1" && e.key <= "4") {
    const heroes = battle.units.filter(u => u.side === "hero");
    const h = heroes[Number(e.key) - 1];
    if (h && h.alive) { battle.selected = h.id; battle.mode = h.moved ? "attack" : "move"; render(); }
  }
  if (e.key === "e" || e.key === "E") { if (!battle.over) endHeroPhase(battle); render(); }
  if (e.key === "Escape") { battle.selected = null; render(); }
});
// Deterministic screenshot staging: ?shot=battle|boss|title
function stageShot(kind) {
  ui.screen = "game";
  battle = newBattle(kind === "boss" ? 2 : 1);
  battle.round = 3;
  const [spear, archer, monk, rider] = battle.units.filter(u => u.side === "hero");
  spear.x = 5; spear.y = 3; archer.x = 3; archer.y = 1; monk.x = 4; monk.y = 5; rider.x = 6; rider.y = 4;
  spear.hp = 27; rider.hp = 35;
  const foes = battle.units.filter(u => u.side === "foe");
  foes[0].hp = Math.round(foes[0].maxHp * 0.55);
  battle.selected = archer.id; battle.mode = "move";
  battle.floaters = [
    { x: foes[0].x, y: foes[0].y, text: "-14 FLANK!", cls: "dmg" },
    { x: rider.x, y: rider.y, text: "+9", cls: "heal" },
  ];
  battle.log = ["🏹 Reed Archer rains reeds on the foe line!",
    "🐃 Buffalo Rider charges — knockback!",
    "🏮 Lantern Monk kindles the Rider (+14 HP).",
    "— Round 3 —"];
  ui.hoverUnit = foes[0];
}
const params = new URLSearchParams(location.search);
if (params.get("shot") === "title") { ui.screen = "title"; }
else if (params.get("shot")) { stageShot(params.get("shot")); }
render();
