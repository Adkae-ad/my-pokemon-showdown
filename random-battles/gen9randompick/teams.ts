/**
 * ตัวสุ่มทีมสำหรับโหมด "Random Team"
 *
 * สุ่มจากโปเกมอนทุกตัว Gen 1-9 รวมเมก้าทุกตัว (รวมเมก้า Legends: Z-A)
 * แล้วจัดเซ็ตให้พอเล่นได้: ท่าโจมตีธาตุตัวเอง + ท่าคลุมธาตุ + ท่าสถานะ,
 * ความสามารถที่ดีที่สุด, ไอเทม, EV/Nature ตามสายโจมตี
 * ทุกเซ็ตผ่านการตรวจกฎ (validator) ของโหมดก่อนใช้จริง
 */
import { RandomTeams } from '../gen9/teams';
import { TeamValidator } from '../../../sim/team-validator';
import type { PRNG, PRNGSeed } from '../../../sim/prng';

const EXCLUDED_NONSTANDARD = ['CAP', 'Custom', 'Pokestar', 'Gmax'];

const BAD_MOVES = new Set([
	'focuspunch', 'dreameater', 'belch', 'lastresort', 'synchronoise', 'steelroller', 'snore', 'sleeptalk',
	'hyperbeam', 'gigaimpact', 'blastburn', 'frenzyplant', 'hydrocannon', 'rockwrecker', 'roaroftime',
	'prismaticlaser', 'eternabeam', 'meteorassault', 'selfdestruct', 'explosion', 'mistyexplosion', 'memento',
	'finalgambit', 'healingwish', 'lunardance', 'skyattack', 'solarbeam', 'solarblade', 'razorwind',
	'skullbash', 'freezeshock', 'iceburn', 'geomancy', 'electroshot', 'meteorbeam', 'futuresight', 'doomdesire',
	'fling', 'naturalgift', 'present', 'magnitude', 'beatup', 'counter', 'mirrorcoat', 'metalburst', 'bide',
	'endeavor', 'superfang', 'naturesmadness', 'ruination', 'psywave', 'nightshade', 'seismictoss',
	'dragonrage', 'sonicboom', 'trumpcard', 'spitup', 'stockpile', 'grassknot', 'lowkick', 'heatcrash',
	'heavyslam', 'electroball', 'gyroball', 'reversal', 'flail', 'punishment', 'storedpower', 'powertrip',
	'payback', 'revenge', 'avalanche', 'assurance', 'fakeout', 'firstimpression', 'uproar', 'outrage',
	'thrash', 'petaldance', 'rollout', 'iceball', 'furycutter', 'echoedvoice', 'round', 'struggle', 'chatter',
	'shelltrap', 'beakblast', 'burnup', 'doubleshock', 'mindblown', 'steelbeam', 'chloroblast',
]);
const PRIORITY_OK = new Set([
	'extremespeed', 'suckerpunch', 'bulletpunch', 'machpunch', 'aquajet', 'iceshard', 'shadowsneak',
	'quickattack', 'vacuumwave', 'accelerock', 'jetpunch', 'grassyglide', 'thunderclap',
]);
const SETUP_PHYSICAL = ['swordsdance', 'dragondance', 'bulkup', 'shellsmash', 'coil', 'victorydance', 'tidyup'];
const SETUP_SPECIAL = ['nastyplot', 'calmmind', 'quiverdance', 'shellsmash', 'tailglow', 'takeheart'];
const RECOVERY = [
	'recover', 'roost', 'slackoff', 'softboiled', 'moonlight', 'morningsun', 'synthesis', 'strengthsap',
	'shoreup', 'milkdrink', 'healorder', 'lunarblessing', 'junglehealing',
];
const UTILITY = ['willowisp', 'toxic', 'thunderwave', 'stealthrock', 'spikes', 'leechseed', 'taunt', 'encore', 'substitute'];
const DOUBLES_UTILITY = ['protect', 'tailwind', 'followme', 'ragepowder', 'trickroom', 'helpinghand', 'wideguard'];

export class RandomPickTeams extends RandomTeams {
	private validator: TeamValidator;
	private speciesPool: Species[] | null = null;

	constructor(format: Format | string, prng: PRNG | PRNGSeed | null) {
		super(format, prng);
		this.validator = TeamValidator.get(this.format);
	}

	/** โปเกมอนทุกตัวที่สุ่มได้ (รวมร่างเมก้า/ไพรมอล แต่ไม่รวม CAP ร่างแฟนเมด, Totem, Gigantamax) */
	getSpeciesPool() {
		if (this.speciesPool) return this.speciesPool;
		this.speciesPool = this.dex.species.all().filter(s => {
			if (!s.exists || s.num <= 0) return false;
			if (s.isNonstandard && EXCLUDED_NONSTANDARD.includes(s.isNonstandard)) return false;
			if (s.forme.includes('Totem') || s.isGigantamax) return false;
			// ร่างที่เปลี่ยนระหว่างสู้: เอาเฉพาะร่างที่มาจากไอเทม (เมก้า, ไพรมอล ฯลฯ)
			if (s.battleOnly && !s.requiredItem && !s.requiredItems) return false;
			return true;
		});
		return this.speciesPool;
	}

	getTeam(): PokemonSet[] {
		const size = this.format.ruleTable?.maxTeamSize || this.maxTeamSize || 6;
		const team: PokemonSet[] = [];
		const usedBase = new Set<string>();
		const pool = this.getSpeciesPool();
		let megaCount = 0;
		let attempts = 0;
		while (team.length < size) {
			if (++attempts > 500) throw new Error(`Could not generate a legal random team for ${this.format.name}`);
			const pick = this.sample(pool);
			const base = this.dex.species.get(pick.changesFrom || pick.baseSpecies).baseSpecies;
			if (usedBase.has(base)) continue;
			const isMega = !!(pick.isMega || pick.isPrimal);
			// ให้มีเมก้าได้ไม่เกิน 1 ตัวต่อทีม (ในเกมเมก้าได้ครั้งเดียวอยู่แล้ว)
			if (isMega && megaCount >= 1) continue;
			const set = this.buildSet(pick);
			if (!set) continue;
			const problems = this.validator.validateSet(set, {});
			if (problems?.length) continue;
			team.push(set);
			usedBase.add(base);
			if (isMega) megaCount++;
		}
		return team;
	}

	buildSet(pick: Species): PokemonSet | null {
		const dex = this.dex;
		let species = pick;
		let item = '';
		// ร่างที่ต้องใช้ไอเทม (เมก้า, ไพรมอล, Arceus/Silvally, Ogerpon, Zacian ฯลฯ)
		const required = pick.requiredItem || pick.requiredItems?.[0];
		if (pick.battleOnly) {
			species = dex.species.get(pick.changesFrom || (Array.isArray(pick.battleOnly) ? pick.battleOnly[0] : pick.battleOnly));
		}
		if (required) item = required;
		if (!species.exists) return null;

		const stats = pick.baseStats;
		const physical = stats.atk > stats.spa + 10 ? true : stats.spa > stats.atk + 10 ? false : this.randomChance(1, 2);
		const category = physical ? 'Physical' : 'Special';
		const isDoubles = this.format.gameType !== 'singles';

		// ---- ท่า ----
		const movePool = [...dex.species.getMovePool(species.id)]
			.map(id => dex.moves.get(id))
			.filter(m => m.exists && !m.isNonstandard && !m.isZ && !m.isMax);
		const attacks = movePool.filter(m => (
			m.category === category && !BAD_MOVES.has(m.id) && !m.ohko && !m.flags['charge'] &&
			((m.basePower >= 60 && (m.accuracy === true || m.accuracy >= 70)) || PRIORITY_OK.has(m.id) || !!m.multihit)
		));
		const scores = new Map<string, number>();
		const power = (m: Move) => {
			const cached = scores.get(m.id);
			if (cached !== undefined) return cached;
			let bp = m.basePower * (m.accuracy === true ? 1 : m.accuracy / 100);
			if (m.multihit) bp *= Array.isArray(m.multihit) ? 3 : m.multihit;
			if (m.flags['recharge'] || m.self?.boosts) bp *= 0.8;
			if (m.priority > 0) bp = Math.max(bp, 80);
			bp += this.random(20);
			scores.set(m.id, bp);
			return bp;
		};
		const types = pick.types;
		const moves: string[] = [];
		const usedTypes = new Set<string>();
		const bestOfType = (type: string) => attacks
			.filter(m => m.type === type && !moves.includes(m.id))
			.sort((a, b) => power(b) - power(a))[0];
		// ท่าธาตุตัวเอง
		for (const type of types) {
			const m = bestOfType(type);
			if (m) { moves.push(m.id); usedTypes.add(type); }
		}
		// ท่าสถานะ 1 ท่า (โอกาส 70%)
		const statusPick = () => {
			const has = (id: string) => movePool.some(m => m.id === id);
			const setup = (physical ? SETUP_PHYSICAL : SETUP_SPECIAL).filter(has);
			const recovery = RECOVERY.filter(has);
			const utility = (isDoubles ? DOUBLES_UTILITY : UTILITY).filter(has);
			const options = [...setup, ...setup, ...recovery, ...utility];
			return options.length ? this.sample(options) : null;
		};
		if (this.randomChance(7, 10)) {
			const s = statusPick();
			if (s && !moves.includes(s)) moves.push(s);
		}
		// ท่าคลุมธาตุอื่น
		const coverage = attacks
			.filter(m => !usedTypes.has(m.type) && !moves.includes(m.id))
			.sort((a, b) => power(b) - power(a));
		for (const m of coverage) {
			if (moves.length >= 4) break;
			if (usedTypes.has(m.type)) continue;
			moves.push(m.id);
			usedTypes.add(m.type);
		}
		// ถ้ายังไม่ครบ 4 ใส่อะไรก็ได้ที่เรียนได้ (เช่น ตัวที่ท่าน้อยมาก)
		const leftovers = movePool.filter(m => !moves.includes(m.id) && !m.ohko && m.id !== 'struggle');
		this.prng.shuffle(leftovers);
		while (moves.length < 4 && leftovers.length) moves.push(leftovers.pop()!.id);
		if (!moves.length) return null;

		// ---- ความสามารถ: เลือกตัวที่ rating สูงสุด (ใช้ร่างปกติ เพราะเมก้าจะเปลี่ยนเองตอนวิวัฒนาการ) ----
		const abilities = Object.values(species.abilities)
			.map(a => dex.abilities.get(a))
			.filter(a => a.exists)
			.map(a => ({ a, score: a.rating + this.random(3) / 4 }))
			.sort((x, y) => y.score - x.score)
			.map(x => x.a);
		const ability = abilities[0]?.name || 'No Ability';

		// ---- ไอเทม ----
		if (!item) {
			const hasStatus = moves.some(id => dex.moves.get(id).category === 'Status');
			const bulky = stats.hp + stats.def + stats.spd > 300;
			if (species.nfe && !isDoubles) item = 'Eviolite';
			else if (moves.some(id => RECOVERY.includes(id)) || (bulky && hasStatus)) item = 'Leftovers';
			else if (!hasStatus && this.randomChance(1, 2)) {
				item = stats.spe >= 80 && stats.spe <= 110 ? 'Choice Scarf' : physical ? 'Choice Band' : 'Choice Specs';
			} else if (isDoubles) item = this.sample(['Sitrus Berry', 'Life Orb', 'Focus Sash']);
			else item = this.sample(['Life Orb', 'Life Orb', 'Leftovers', 'Focus Sash', 'Expert Belt']);
		}

		// ---- EV / Nature ----
		const evs = { hp: 4, atk: 0, def: 0, spa: 0, spd: 0, spe: 252 };
		if (physical) evs.atk = 252; else evs.spa = 252;
		const ivs = { hp: 31, atk: physical ? 31 : 0, def: 31, spa: 31, spd: 31, spe: 31 };
		const nature = physical ? (this.randomChance(1, 2) ? 'Jolly' : 'Adamant') : (this.randomChance(1, 2) ? 'Timid' : 'Modest');

		return {
			name: species.baseSpecies,
			species: species.name,
			gender: species.gender || (this.randomChance(1, 2) ? 'M' : 'F'),
			item,
			ability,
			moves,
			evs,
			ivs,
			nature,
			level: 100,
			teraType: this.sample(pick.types),
			shiny: this.randomChance(1, 512),
		};
	}
}

export default RandomPickTeams;
