/**
 * โหมดของเรา (Custom formats)
 *
 * ทุกโหมด: สร้างทีมเองได้สูงสุด 6 ตัว ใช้ได้ทุกโปเกมอน Gen 1-9
 * รวมเมก้าทุกตัว (รวมเมก้าใหม่จาก Legends: Z-A) ไม่มีการแบนโปเกมอน
 * ตอนเริ่มเกม ระบบจะสุ่มเลือกโปเกมอนจากทีมของแต่ละคนมาสู้
 */

type FormatList = import('../sim/dex-formats').FormatList;
type Battle = import('../sim/battle').Battle;

/** สุ่มเลือกโปเกมอน `count` ตัวจากทีมของผู้เล่นแต่ละคน (ไม่มีใครรู้ล่วงหน้า) */
function pickRandomPokemon(battle: Battle, count: number) {
	for (const side of battle.sides) {
		battle.prng.shuffle(side.pokemon);
		side.pokemon.splice(count);
		side.pokemon.forEach((pokemon, i) => {
			pokemon.position = i;
		});
		side.pokemonLeft = side.pokemon.length;
	}
	battle.add('message', `แต่ละคนได้โปเกมอนสุ่มจากทีมคนละ ${count} ตัว!`);
}

/** กฎพื้นฐาน: ทุกตัว ทุกเจน ทุกเมก้า แต่เซ็ตยังต้องถูกต้อง (ท่า/ความสามารถที่เรียนได้จริง) */
const ALL_POKEMON_RULES = [
	'Obtainable', '+Unobtainable', '+Unreleased', '+Past', '+Future', '+LGPE',
	'Sketch Post-Gen 7 Moves', 'Max Team Size = 6',
	'Species Clause', 'OHKO Clause', 'Endless Battle Clause', 'HP Percentage Mod', 'Cancel Mod',
];

export const Formats: FormatList = [
	{
		section: "Our Modes",
		column: 1,
	},
	{
		name: "[Gen 9] National Dex Random Pick 1v1",
		desc: `สร้างทีม 1-6 ตัว ระบบสุ่ม 1 ตัวจากทีมมาสู้แบบเดี่ยว ใช้ได้ทุกโปเกมอนและทุกเมก้า`,
		mod: 'gen9',
		gameType: 'singles',
		rated: false,
		ruleset: [...ALL_POKEMON_RULES],
		onBegin() {
			pickRandomPokemon(this, 1);
		},
	},
	{
		name: "[Gen 9] National Dex Random Pick 2v2 Doubles",
		desc: `สร้างทีม 2-6 ตัว ระบบสุ่ม 2 ตัวจากทีมมาสู้แบบคู่ ใช้ได้ทุกโปเกมอนและทุกเมก้า`,
		mod: 'gen9',
		gameType: 'doubles',
		rated: false,
		ruleset: [...ALL_POKEMON_RULES, 'Min Team Size = 2'],
		onBegin() {
			pickRandomPokemon(this, 2);
		},
	},
	{
		name: "[Gen 9] National Dex Random Pick 4-Player FFA",
		desc: `4 คนตีกันเอง (Free-For-All) สร้างทีม 1-6 ตัว ระบบสุ่ม 3 ตัวจากทีมมาสู้ ใช้ได้ทุกโปเกมอนและทุกเมก้า`,
		mod: 'gen9',
		gameType: 'freeforall',
		rated: false,
		tournamentShow: false,
		ruleset: [...ALL_POKEMON_RULES],
		onBegin() {
			pickRandomPokemon(this, 3);
		},
	},
];
/**
 * โหมดของเรา (Custom formats)
 *
 * ทุกโหมด: สร้างทีมเองได้สูงสุด 6 ตัว ใช้ได้ทุกโปเกมอน Gen 1-9
 * รวมเมก้าทุกตัว (รวมเมก้าใหม่จาก Legends: Z-A) ไม่มีการแบนโปเกมอน
 * ตอนเริ่มเกม ระบบจะสุ่มเลือกโปเกมอนจากทีมของแต่ละคนมาสู้
 */

type FormatList = import('../sim/dex-formats').FormatList;
type Battle = import('../sim/battle').Battle;

/** สุ่มเลือกโปเกมอน `count` ตัวจากทีมของผู้เล่นแต่ละคน (ไม่มีใครรู้ล่วงหน้า) */
function pickRandomPokemon(battle: Battle, count: number) {
	for (const side of battle.sides) {
		battle.prng.shuffle(side.pokemon);
		side.pokemon.splice(count);
		side.pokemon.forEach((pokemon, i) => {
			pokemon.position = i;
		});
		side.pokemonLeft = side.pokemon.length;
	}
	battle.add('message', `แต่ละคนได้โปเกมอนสุ่มจากทีมคนละ ${count} ตัว!`);
}

/** กฎพื้นฐาน: ทุกตัว ทุกเจน ทุกเมก้า แต่เซ็ตยังต้องถูกต้อง (ท่า/ความสามารถที่เรียนได้จริง) */
const ALL_POKEMON_RULES = [
	'Obtainable', '+Unobtainable', '+Unreleased', '+Past', '+Future', '+LGPE',
	'Sketch Post-Gen 7 Moves', 'Max Team Size = 6',
	'Species Clause', 'OHKO Clause', 'Endless Battle Clause', 'HP Percentage Mod', 'Cancel Mod',
];

export const Formats: FormatList = [
	{
		section: "Our Modes",
		column: 1,
	},
	{
		name: "[Gen 9] Random Pick 1v1",
		desc: `สร้างทีม 1-6 ตัว ระบบสุ่ม 1 ตัวจากทีมมาสู้แบบเดี่ยว ใช้ได้ทุกโปเกมอนและทุกเมก้า`,
		mod: 'gen9',
		gameType: 'singles',
		rated: false,
		ruleset: [...ALL_POKEMON_RULES],
		onBegin() {
			pickRandomPokemon(this, 1);
		},
	},
	{
		name: "[Gen 9] Random Pick 2v2 Doubles",
		desc: `สร้างทีม 2-6 ตัว ระบบสุ่ม 2 ตัวจากทีมมาสู้แบบคู่ ใช้ได้ทุกโปเกมอนและทุกเมก้า`,
		mod: 'gen9',
		gameType: 'doubles',
		rated: false,
		ruleset: [...ALL_POKEMON_RULES, 'Min Team Size = 2'],
		onBegin() {
			pickRandomPokemon(this, 2);
		},
	},
	{
		name: "[Gen 9] Random Pick 4-Player FFA",
		desc: `4 คนตีกันเอง (Free-For-All) สร้างทีม 1-6 ตัว ระบบสุ่ม 3 ตัวจากทีมมาสู้ ใช้ได้ทุกโปเกมอนและทุกเมก้า`,
		mod: 'gen9',
		gameType: 'freeforall',
		rated: false,
		tournamentShow: false,
		ruleset: [...ALL_POKEMON_RULES],
		onBegin() {
			pickRandomPokemon(this, 3);
		},
	},
];
