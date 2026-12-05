/**
 * โหมดของเรา (Custom formats)
 *
 * ใช้ได้ทุกโปเกมอน Gen 1-9 รวมเมก้าทุกตัว (รวมเมก้าใหม่จาก Legends: Z-A) ไม่มีการแบนโปเกมอน
 * - National Dex ...  = สร้างทีมเอง (สูงสุด 6 ตัว) แล้วใช้ทั้งทีมสู้
 * - Random Team ...   = ไม่ต้องสร้างทีม ระบบสุ่มโปเกมอนให้คนละ 6 ตัว
 *
 * 1 vs 1 = ผู้เล่น 2 คนสู้กัน
 * 2 vs 2 = ผู้เล่น 4 คน แบ่ง 2 ทีม ทีมละ 2 คน (Multi Battle: p1+p3 สู้กับ p2+p4)
 * 4-Player FFA = ผู้เล่น 4 คน ตีกันเอง ใครเหลือคนสุดท้ายชนะ
 */

type FormatList = import('../sim/dex-formats').FormatList;
type GameType = 'singles' | 'multi' | 'freeforall';

/** กฎพื้นฐาน: ทุกตัว ทุกเจน ทุกเมก้า แต่เซ็ตยังต้องถูกต้อง (ท่า/ความสามารถที่เรียนได้จริง) */
const ALL_POKEMON_RULES = [
	'Obtainable', '+Unobtainable', '+Unreleased', '+Past', '+Future', '+LGPE',
	'Sketch Post-Gen 7 Moves', 'Max Team Size = 6',
	'Species Clause', 'OHKO Clause', 'Endless Battle Clause', 'HP Percentage Mod', 'Cancel Mod',
];

/** โหมดสร้างทีมเอง: ใช้ทั้งทีมสู้ เห็นทีมกันก่อนเริ่ม (Team Preview) แล้วเลือกตัวเปิด */
function buildTeamFormat(name: string, gameType: GameType, desc: string) {
	return {
		name,
		desc,
		mod: 'gen9',
		gameType,
		rated: false,
		ruleset: [...ALL_POKEMON_RULES, 'Team Preview'],
	};
}

/** โหมดสุ่มทีม: ไม่ต้องสร้างทีม ระบบสุ่มโปเกมอนคนละ 6 ตัว (ทุกตัว ทุกเมก้า) พร้อมเซ็ตให้ */
function randomTeamFormat(name: string, gameType: GameType, desc: string) {
	return {
		name,
		desc,
		mod: 'gen9randompick',
		team: 'random',
		gameType,
		rated: false,
		ruleset: [...ALL_POKEMON_RULES],
	};
}

export const Formats: FormatList = [
	{
		section: "Our Modes",
		column: 1,
	},
	buildTeamFormat(
		"[Gen 9] National Dex 1 vs 1", 'singles',
		`ผู้เล่น 2 คนสู้กัน สร้างทีมเองสูงสุด 6 ตัว ใช้ได้ทุกโปเกมอนและทุกเมก้า`
	),
	buildTeamFormat(
		"[Gen 9] National Dex 2 vs 2 Multi", 'multi',
		`ผู้เล่น 4 คน แบ่ง 2 ทีม ทีมละ 2 คน สร้างทีมเองคนละไม่เกิน 6 ตัว ใช้ได้ทุกโปเกมอนและทุกเมก้า`
	),
	buildTeamFormat(
		"[Gen 9] National Dex 4-Player FFA", 'freeforall',
		`ผู้เล่น 4 คนตีกันเอง สร้างทีมเองคนละไม่เกิน 6 ตัว ใช้ได้ทุกโปเกมอนและทุกเมก้า`
	),
	randomTeamFormat(
		"[Gen 9] Random Team 1 vs 1", 'singles',
		`ผู้เล่น 2 คนสู้กัน ไม่ต้องสร้างทีม ระบบสุ่มโปเกมอนให้คนละ 6 ตัว (ทุกตัว Gen 1-9 และทุกเมก้า)`
	),
	randomTeamFormat(
		"[Gen 9] Random Team 2 vs 2 Multi", 'multi',
		`ผู้เล่น 4 คน แบ่ง 2 ทีม ทีมละ 2 คน ระบบสุ่มโปเกมอนให้คนละ 6 ตัว (ทุกตัว Gen 1-9 และทุกเมก้า)`
	),
	randomTeamFormat(
		"[Gen 9] Random Team 4-Player FFA", 'freeforall',
		`ผู้เล่น 4 คนตีกันเอง ระบบสุ่มโปเกมอนให้คนละ 6 ตัว (ทุกตัว Gen 1-9 และทุกเมก้า)`
	),
];
