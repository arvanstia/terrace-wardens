// Terrace Wardens — unit classes, terrain, and the three terrace maps.
const CLASSES = {
  spear:  { name: "Spear Warden", icon: "🔱", hp: 52, atk: 15, def: 3, move: 4, range: 1, speed: 6,
            ability: "Pierce Line", abilityText: "Hit every foe in a straight line for 8.", hue: 18 },
  archer: { name: "Reed Archer", icon: "🏹", hp: 30, atk: 12, def: 1, move: 4, range: 3, speed: 8,
            ability: "Rain of Reeds", abilityText: "3×3 area takes 6 damage.", hue: 95 },
  monk:   { name: "Lantern Monk", icon: "🏮", hp: 34, atk: 9, def: 2, move: 4, range: 2, speed: 7,
            ability: "Kindle", abilityText: "Heal an ally 14 and cleanse slow.", hue: 42 },
  rider:  { name: "Buffalo Rider", icon: "🐃", hp: 52, atk: 15, def: 4, move: 6, range: 1, speed: 5,
            ability: "Terrace Charge", abilityText: "Charge: +6 damage and knockback.", hue: 265 },
  pest:   { name: "Mud Pest", icon: "👹", hp: 22, atk: 8, def: 1, move: 4, range: 1, speed: 6, hue: 350 },
  spitter:{ name: "Swamp Spitter", icon: "🐸", hp: 20, atk: 9, def: 0, move: 3, range: 3, speed: 5, hue: 140 },
  brute:  { name: "Root Brute", icon: "🌳", hp: 42, atk: 12, def: 5, move: 3, range: 1, speed: 3, hue: 28 },
  wraith: { name: "Mist Wraith", icon: "👻", hp: 24, atk: 10, def: 2, move: 5, range: 2, speed: 9, hue: 200 },
  boss:   { name: "THE FLOOD KING", icon: "👑", hp: 82, atk: 15, def: 6, move: 3, range: 2, speed: 6, hue: 215 },
};
// terrain: . paddy  ~ water(slow, -def)  ^ terrace high(+atk/+def)  # bund wall  * shrine(heal)
const MAPS = [
  { name: "Terrace 1 — First Flood", rows: [
    "....^^....",
    ".~~....~~.",
    ".~~.##.~~.",
    "...#..#...",
    "..*....*..",
    ".~~....~~.",
    "....^^....",
  ], foes: [["pest",8,1],["pest",8,5],["spitter",9,3],["pest",7,3]] },
  { name: "Terrace 2 — Broken Bunds", rows: [
    "..^^..^^..",
    ".#..~~..#.",
    "...#~~#...",
    "~~......~~",
    "...#~~#...",
    ".#..~~..#.",
    "..^^**^^..",
  ], foes: [["brute",8,3],["spitter",9,1],["spitter",9,5],["wraith",7,0],["pest",7,6]] },
  { name: "Terrace 3 — The Flood King", rows: [
    "^^..~~..^^",
    ".#..~~..#.",
    "...#..#...",
    ".*......*.",
    "...#..#...",
    ".#..~~..#.",
    "^^..~~..^^",
  ], foes: [["boss",8,3],["wraith",9,1],["wraith",9,5],["brute",7,3],["spitter",9,3]] },
];
const HERO_STARTS = [[1,1],[1,5],[0,3],[2,3]];
const HERO_CLASSES = ["spear","archer","monk","rider"];
