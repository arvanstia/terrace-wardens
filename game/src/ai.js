// Terrace Wardens — enemy AI: advance, pick targets, use terrain, focus fire.
function runEnemyPhase(b) {
  const foes = turnOrder(b).filter(u => u.side === "foe");
  for (const foe of foes) {
    if (!foe.alive || b.over) continue;
    const heroes = b.units.filter(u => u.alive && u.side === "hero");
    if (!heroes.length) break;
    // Target: lowest HP hero we can reach, else nearest.
    heroes.sort((a, c) => a.hp - c.hp);
    let target = heroes[0];
    const reach = reachable(b, foe);
    // Best tile: can attack target from it, prefer high ground, then closest.
    let bestTile = null, bestScore = -Infinity;
    const consider = (x, y) => {
      const d = Math.abs(x - target.x) + Math.abs(y - target.y);
      let score = -d * 4;
      if (d >= 1 && d <= foe.range) score += 100 + damagePreview(b, foe, target).dmg;
      if (terrainAt(b, x, y) === "^") score += 9;
      if (terrainAt(b, x, y) === "~") score -= 7;
      if (score > bestScore) { bestScore = score; bestTile = [x, y]; }
    };
    consider(foe.x, foe.y);
    for (const key of reach.keys()) { const [x, y] = key.split(",").map(Number); consider(x, y); }
    if (bestTile) { foe.x = bestTile[0]; foe.y = bestTile[1]; }
    // Attack the best hero in range (lethal first, then most damage).
    const inRange = heroes.filter(h => dist(foe, h) >= 1 && dist(foe, h) <= foe.range);
    if (inRange.length) {
      inRange.sort((a, c) => (damagePreview(b, foe, c).lethal - damagePreview(b, foe, a).lethal) ||
                              damagePreview(b, foe, c).dmg - damagePreview(b, foe, a).dmg);
      const victim = inRange[0];
      applyDamage(b, foe, victim, 0, "strikes");
      if (foe.cls === "spitter" && victim.alive) { victim.slow = 1; b.log.unshift(`🐸 ${CLASSES[victim.cls].name} is slowed by swamp spit!`); }
      if (foe.cls === "boss" && victim.alive) {
        const splash = b.units.find(u => u.alive && u.side === "hero" && u.id !== victim.id && dist(u, victim) === 1);
        if (splash) applyDamage(b, foe, splash, -6, "floods");
      }
    } else {
      foe.guard = true;
      b.log.unshift(`${CLASSES[foe.cls].name} advances and guards.`);
    }
  }
}
