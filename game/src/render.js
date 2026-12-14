// Terrace Wardens — rendering: board, overlays, turn order, panels.
function hpBar(u) {
  const pct = Math.max(0, Math.round(100 * u.hp / u.maxHp));
  return `<div class="hpbar"><i style="width:${pct}%"></i><span>${u.hp}/${u.maxHp}</span></div>`;
}
function tileClass(t) {
  return { ".": "paddy", "~": "water", "^": "high", "#": "wall", "*": "shrine" }[t];
}
function boardView(b, ui) {
  const sel = b.units.find(u => u.id === b.selected);
  const reach = sel && !sel.moved && b.mode === "move" ? reachable(b, sel) : new Map();
  const atk = sel && !sel.acted && (b.mode === "attack" || b.mode === "ability")
    ? new Set(attackTiles(b, sel, sel.x, sel.y)) : new Set();
  let cells = "";
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const t = terrainAt(b, x, y), u = unitAt(b, x, y), key = x + "," + y;
    const cls = ["tile", tileClass(t),
      reach.has(key) ? "reach" : "", atk.has(key) ? "atk-range" : "",
      ui.hover === key ? "hover" : ""].join(" ");
    const deco = { "~": "≈", "^": "▲", "#": "▦", "*": "✦", ".": "" }[t];
    cells += `<div class="${cls}" data-x="${x}" data-y="${y}">
      <span class="deco">${deco}</span>
      ${reach.has(key) ? `<span class="cost">${reach.get(key)}</span>` : ""}
      ${u ? `<div class="unit ${u.side} ${u.id === b.selected ? "selected" : ""} ${u.acted && u.side === "hero" ? "done" : ""}" data-unit="${u.id}">
        ${unitArt(u.cls)}
        <div class="unit-name">${CLASSES[u.cls].icon} ${CLASSES[u.cls].name.split(" ").pop()}</div>
        ${hpBar(u)}
        ${u.guard ? '<span class="badge guard">🛡</span>' : ""}${u.slow ? '<span class="badge slow">🐌</span>' : ""}
      </div>` : ""}
      ${b.floaters.filter(f => f.x === x && f.y === y).map(f => `<span class="floater ${f.cls}">${f.text}</span>`).join("")}
    </div>`;
  }
  return `<div class="board">${cells}</div>`;
}
function turnOrderView(b) {
  return `<div class="turnorder"><span class="to-label">TURN ORDER</span>${turnOrder(b).map(u =>
    `<span class="to-chip ${u.side} ${u.id === b.selected ? "active" : ""}" title="${CLASSES[u.cls].name}">${unitArt(u.cls)}<b>${u.hp}</b></span>`).join('<span class="to-arrow">›</span>')}</div>`;
}
function sidePanel(b, ui) {
  const sel = b.units.find(u => u.id === b.selected);
  const hoverUnit = ui.hoverUnit;
  const focus = hoverUnit || sel;
  let preview = "";
  if (sel && hoverUnit && hoverUnit.side === "foe" && dist(sel, hoverUnit) <= sel.range && dist(sel, hoverUnit) >= 1) {
    const p = damagePreview(b, sel, hoverUnit);
    preview = `<div class="preview ${p.lethal ? "lethal" : ""}">${p.lethal ? "☠ LETHAL! " : ""}Deal <b>${p.dmg}</b> damage${p.flank ? " (flanking +3)" : ""} → foe at ${Math.max(0, hoverUnit.hp - p.dmg)} HP</div>`;
  }
  return `<aside class="panel">
    <div class="map-name">${b.map.name}</div>
    <div class="round">ROUND ${b.round} · ${b.phase === "hero" ? "🟢 Wardens act" : "🔴 Foes act"}</div>
    ${focus ? `<div class="card">
      <div class="card-art">${unitArt(focus.cls)}</div>
      <div class="card-name">${CLASSES[focus.cls].icon} ${CLASSES[focus.cls].name}</div>
      ${hpBar(focus)}
      <div class="stats"><span>⚔ ${focus.atk}</span><span>🛡 ${focus.def}</span><span>👣 ${focus.move}</span><span>🎯 ${focus.range}</span><span>⚡ ${focus.speed}</span></div>
      ${CLASSES[focus.cls].ability ? `<div class="ability"><b>${CLASSES[focus.cls].ability}</b> — ${CLASSES[focus.cls].abilityText}${focus.cooldown ? ` <i>(cooldown ${focus.cooldown})</i>` : ""}</div>` : ""}
    </div>` : `<div class="card hint">Select a Warden to move.<br>Blue = move · Red = attack range<br>▲ high ground +3 ATK · ≈ water slows<br>✦ shrine heals · flank for +3</div>`}
    ${preview}
    ${sel && sel.side === "hero" && !b.over ? `<div class="actions">
      <button data-act="move" class="${b.mode === "move" ? "on" : ""}" ${sel.moved ? "disabled" : ""}>👣 Move</button>
      <button data-act="attack" class="${b.mode === "attack" ? "on" : ""}" ${sel.acted ? "disabled" : ""}>⚔ Attack</button>
      <button data-act="ability" class="${b.mode === "ability" ? "on" : ""}" ${sel.acted || sel.cooldown ? "disabled" : ""}>✨ ${CLASSES[sel.cls].ability}</button>
      <button data-act="guard" ${sel.acted ? "disabled" : ""}>🛡 Guard</button>
      <button data-act="wait">⏭ Done</button>
    </div>` : ""}
    <button class="endturn" data-act="end" ${b.over ? "disabled" : ""}>END TURN ⏭</button>
    <div class="log">${b.log.slice(0, 6).map(l => `<div>${l}</div>`).join("")}</div>
  </aside>`;
}
function gameView(b, ui) {
  return `<header class="topbar">
      <div class="logo">🌾 TERRACE WARDENS</div>
      <div class="tag">turn-based tactics · hold the rice terraces</div>
      <div class="foes-left">Foes left: <b>${b.units.filter(u => u.alive && u.side === "foe").length}</b></div>
    </header>
    ${turnOrderView(b)}
    <main class="layout">${boardView(b, ui)}${sidePanel(b, ui)}</main>
    ${b.over ? `<div class="overlay"><div class="overlay-card">
      <h1>${b.over === "win" ? "🏆 TERRACE HELD!" : "🌊 THE FLOOD WINS"}</h1>
      <p>${b.over === "win" ? `Cleared in ${b.round} rounds with ${b.units.filter(u => u.alive && u.side === "hero").length} Wardens standing.` : "The Wardens fall… regroup and try again."}</p>
      ${b.over === "win" && b.mapIndex < 2 ? `<button data-act="next">Next terrace ▶</button>` : `<button data-act="restart">Play again</button>`}
    </div></div>` : ""}`;
}
function titleView() {
  return `<main class="title">
    <div class="title-art">${unitArt("rider")}${unitArt("boss")}${unitArt("archer")}</div>
    <h1>🌾 TERRACE WARDENS</h1>
    <p class="subtitle">Turn-based tactics on flooded rice terraces.<br>
    4 Wardens · 3 terraces · flanking, high ground, shrines — and the Flood King.</p>
    <button class="big" data-act="start">▶ Start battle</button>
    <div class="howto">
      <span>🖱 Click a Warden → blue tiles move, red tiles attack</span>
      <span>⚔ Flank (+3) · ▲ high ground (+3 ATK) · ≈ water slows · ✦ shrine heals</span>
      <span>⌨ 1–4 select Warden · E end turn · Esc deselect</span>
    </div>
  </main>`;
}
