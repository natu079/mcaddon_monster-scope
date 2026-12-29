import { ENTITY_NAMES } from "./entity_names";

export type CategoryId = "boss" | "hostile" | "neutral" | "passive";

export interface LocalizedText {
  ja: string;
  en: string;
}

export interface CategoryDef {
  id: CategoryId;
  color: string;
  name: LocalizedText;
  blurb: LocalizedText;
  icon: string;
}

export interface MobDef {
  no: string;
  id: string;
  category: CategoryId;
  name: LocalizedText;
  desc: LocalizedText;
  icon: string;
  maxHp: number;
}

interface RawMob {
  id: string;
  category: CategoryId;
  descJa: string;
  descEn: string;
}

export const CATEGORIES: CategoryDef[] = [
  {
    id: "boss",
    color: "§5",
    name: { ja: "ボス", en: "Bosses" },
    blurb: {
      ja: "強大な力を持つ特別な存在。装備を整えてから挑もう。",
      en: "Rare and mighty beings. Prepare your gear before facing them.",
    },
    icon: "textures/ui/ms_icon_boss",
  },
  {
    id: "hostile",
    color: "§c",
    name: { ja: "敵対モブ", en: "Hostile" },
    blurb: {
      ja: "夜や洞窟、ネザーで出会う敵対モブ。図鑑の中心メンバー。",
      en: "Hostile mobs of the night, caves, and the Nether.",
    },
    icon: "textures/ui/ms_icon_hostile",
  },
  {
    id: "neutral",
    color: "§e",
    name: { ja: "中立モブ", en: "Neutral" },
    blurb: {
      ja: "普段は穏やかだが、条件次第で敵になるモブたち。",
      en: "Usually calm, but they fight back when provoked.",
    },
    icon: "textures/ui/ms_icon_neutral",
  },
  {
    id: "passive",
    color: "§a",
    name: { ja: "友好モブ", en: "Passive" },
    blurb: {
      ja: "襲ってこない動物や仲間たち。図鑑の癒やし枠。",
      en: "Friendly animals and companions that never attack first.",
    },
    icon: "textures/ui/ms_icon_passive",
  },
];

const RAW_MOBS: RawMob[] = [
  // Bosses (No.001-004)
  {
    id: "minecraft:ender_dragon",
    category: "boss",
    descJa: "ジ・エンドの空を支配する黒竜。エンダークリスタルを破壊してから挑もう。",
    descEn: "The black dragon ruling the End sky. Destroy the End Crystals before facing it.",
  },
  {
    id: "minecraft:wither",
    category: "boss",
    descJa: "ウィザースケルトンの頭蓋骨3つとソウルサンドで召喚される災厄。爆発と腐敗の弾に注意。",
    descEn: "A calamity summoned with three wither skeleton skulls and soul sand. Beware its blasts and decay.",
  },
  {
    id: "minecraft:warden",
    category: "boss",
    descJa: "古代都市の深部を守る盲目の守護者。音を立てると襲ってくる。",
    descEn: "A blind guardian of the Deep Dark. It hunts by sound, so stay quiet.",
  },
  {
    id: "minecraft:elder_guardian",
    category: "boss",
    descJa: "海底神殿の主。近づくと採掘速度を下げる呪いを受ける。",
    descEn: "Master of the ocean monument. It curses you with Mining Fatigue when you approach.",
  },

  // Hostile (No.005-022)
  {
    id: "minecraft:zombie",
    category: "hostile",
    descJa: "夜の地上や洞窟に現れる定番の敵。村人を襲うこともある。",
    descEn: "A classic foe that appears at night and in caves. It can attack villagers.",
  },
  {
    id: "minecraft:skeleton",
    category: "hostile",
    descJa: "弓で遠くから狙う骸骨の射手。盾で矢を防ごう。",
    descEn: "A bony archer that shoots arrows from afar. Block with a shield.",
  },
  {
    id: "minecraft:creeper",
    category: "hostile",
    descJa: "近づくと爆発する緑の怪物。ネコを怖がる。",
    descEn: "A green monster that explodes when close. It is afraid of cats.",
  },
  {
    id: "minecraft:spider",
    category: "hostile",
    descJa: "素早く動き、壁を登るクモ。昼間は中立になる。",
    descEn: "A quick spider that climbs walls. It becomes neutral in daylight.",
  },
  {
    id: "minecraft:cave_spider",
    category: "hostile",
    descJa: "廃坑に潜む小型のクモ。攻撃すると毒を付与する。",
    descEn: "A small spider found in mineshafts. Its bite poisons you.",
  },
  {
    id: "minecraft:enderman",
    category: "hostile",
    descJa: "目を合わせると敵対する黒い存在。水が苦手でテレポートする。",
    descEn: "A tall black being that becomes hostile when you look at its eyes. It teleports and dislikes water.",
  },
  {
    id: "minecraft:witch",
    category: "hostile",
    descJa: "ポーションを投げてくる遠距離型。倒すと素材を落とす。",
    descEn: "A ranged foe that throws potions. It drops useful materials when defeated.",
  },
  {
    id: "minecraft:wither_skeleton",
    category: "hostile",
    descJa: "ネザー要塞の剣士。ウィザー召喚の頭蓋骨を落とす。",
    descEn: "A sword-wielding warrior of Nether fortresses. It drops skulls for summoning the Wither.",
  },
  {
    id: "minecraft:pillager",
    category: "hostile",
    descJa: "クロスボウで村や旅人を襲う略奪者。",
    descEn: "A raider that attacks villages and travelers with a crossbow.",
  },
  {
    id: "minecraft:vindicator",
    category: "hostile",
    descJa: "斧を振り回す近接型の略奪者。村の襲撃に現れる。",
    descEn: "A melee raider swinging an axe. It appears in village raids.",
  },
  {
    id: "minecraft:evocation_illager",
    category: "hostile",
    descJa: "ヴェックスと牙を召喚する森の館の主。",
    descEn: "Master of the Woodland Mansion who summons Vexes and fangs.",
  },
  {
    id: "minecraft:ravager",
    category: "hostile",
    descJa: "村を蹂躙する大型の略奪獣。突進に注意。",
    descEn: "A huge raider beast that tramples villages. Beware its charge.",
  },
  {
    id: "minecraft:phantom",
    category: "hostile",
    descJa: "眠らずにいると夜空から襲ってくる。",
    descEn: "If you stay awake too long, it swoops down from the night sky.",
  },
  {
    id: "minecraft:drowned",
    category: "hostile",
    descJa: "水中を泳ぐゾンビ。トライデントを持つこともある。",
    descEn: "A zombie that swims underwater. It may carry a trident.",
  },
  {
    id: "minecraft:blaze",
    category: "hostile",
    descJa: "ネザー要塞の炎の魔。火の玉を連射する。",
    descEn: "A fiery spirit of Nether fortresses that barrages fireballs.",
  },
  {
    id: "minecraft:ghast",
    category: "hostile",
    descJa: "泣き声を上げる巨大な浮遊生物。火の玉を吐く。",
    descEn: "A giant floating creature that cries and spits fireballs.",
  },
  {
    id: "minecraft:slime",
    category: "hostile",
    descJa: "湿地や洞窟に現れる跳ねる塊。倒すと分裂する。",
    descEn: "A bouncing cube found in swamps and caves. It splits when defeated.",
  },
  {
    id: "minecraft:guardian",
    category: "hostile",
    descJa: "海底神殿を守るレーザー射撃型。トゲに注意。",
    descEn: "A laser-firing guardian of ocean monuments. Watch out for its spikes.",
  },

  // Neutral (No.023-031)
  {
    id: "minecraft:iron_golem",
    category: "neutral",
    descJa: "村を守る頼れる守衛。殴ると反撃する。",
    descEn: "A loyal guardian of villages. It fights back if you hit it.",
  },
  {
    id: "minecraft:wolf",
    category: "neutral",
    descJa: "骨で懐くオオカミ。仲間を殴ると群れで反撃する。",
    descEn: "A wolf that befriends you with bones. Its pack retaliates if you hurt one.",
  },
  {
    id: "minecraft:bee",
    category: "neutral",
    descJa: "花の蜜を集めるミツバチ。巣を壊すと怒る。",
    descEn: "A bee that gathers nectar. It gets angry if you break its nest.",
  },
  {
    id: "minecraft:piglin",
    category: "neutral",
    descJa: "金に目がないネザーの住人。金の防具を着ていると取引できる。",
    descEn: "A gold-loving Nether dweller. It trades with you if you wear gold armor.",
  },
  {
    id: "minecraft:zombie_pigman",
    category: "neutral",
    descJa: "ネザーをうろつくゾンビ。仲間を殴ると集団で襲う。",
    descEn: "A zombie that wanders the Nether. Its allies swarm if you attack one.",
  },
  {
    id: "minecraft:polar_bear",
    category: "neutral",
    descJa: "氷原の大型獣。子どもを守ろうとする。",
    descEn: "A large beast of icy biomes. It defends its cubs.",
  },
  {
    id: "minecraft:llama",
    category: "neutral",
    descJa: "行商と旅する荷運び役。唾を吐いて反撃する。",
    descEn: "A pack animal that travels with traders. It spits back when provoked.",
  },
  {
    id: "minecraft:panda",
    category: "neutral",
    descJa: "竹林に暮らすのんびり屋。時々くしゃみをする。",
    descEn: "A laid-back resident of bamboo jungles. Sometimes it sneezes.",
  },
  {
    id: "minecraft:goat",
    category: "neutral",
    descJa: "山岳に棲むヤギ。角で突き飛ばす。",
    descEn: "A mountain goat that butts you with its horns.",
  },

  // Passive (No.032-048)
  {
    id: "minecraft:pig",
    category: "passive",
    descJa: "平原や森で見かける身近な動物。鞍を付けて乗れる。",
    descEn: "A common animal of plains and forests. You can ride it with a saddle.",
  },
  {
    id: "minecraft:cow",
    category: "passive",
    descJa: "乳や革をくれる農場の定番。小麦で繁殖できる。",
    descEn: "A farm staple for milk and leather. Feed it wheat to breed.",
  },
  {
    id: "minecraft:sheep",
    category: "passive",
    descJa: "毛を刈って羊毛が手に入る。染料で色を変えられる。",
    descEn: "Shear it for wool. You can dye its wool different colors.",
  },
  {
    id: "minecraft:chicken",
    category: "passive",
    descJa: "卵と羽を落とす小さな鳥。羽毛でゆっくり落下できる。",
    descEn: "A small bird that lays eggs and drops feathers. Feathers let you fall slowly.",
  },
  {
    id: "minecraft:rabbit",
    category: "passive",
    descJa: "素早く跳ねる小さな動物。肉や皮を落とす。",
    descEn: "A quick little hopper. It drops meat and hide.",
  },
  {
    id: "minecraft:horse",
    category: "passive",
    descJa: "鞍を付けて乗れる大型の動物。装備で性能が上がる。",
    descEn: "A large animal you can ride with a saddle. Horse armor improves its stats.",
  },
  {
    id: "minecraft:cat",
    category: "passive",
    descJa: "村や森で出会うネコ。クリーパーとファントムを寄せ付けない。",
    descEn: "A cat found in villages. It keeps Creepers and Phantoms away.",
  },
  {
    id: "minecraft:parrot",
    category: "passive",
    descJa: "ジャングルに棲むカラフルな鳥。音楽に合わせて踊る。",
    descEn: "A colorful jungle bird. It dances to music.",
  },
  {
    id: "minecraft:bat",
    category: "passive",
    descJa: "洞窟に棲む小さなコウモリ。暗い場所を飛び回る。",
    descEn: "A small bat of caves. It flutters around dark places.",
  },
  {
    id: "minecraft:squid",
    category: "passive",
    descJa: "海を漂うイカ。墨を吐いて逃げる。",
    descEn: "A squid drifting in the sea. It releases ink to escape.",
  },
  {
    id: "minecraft:turtle",
    category: "passive",
    descJa: "砂浜に卵を産むカメ。甲羅で身を守る。",
    descEn: "A turtle that lays eggs on beaches. Its shell protects it.",
  },
  {
    id: "minecraft:axolotl",
    category: "passive",
    descJa: "水中を泳ぐ愛らしい両生類。再生の力を持つ。",
    descEn: "A cute amphibian of underground waters. It has regenerative power.",
  },
  {
    id: "minecraft:sniffer",
    category: "passive",
    descJa: "卵から孵化する古代の大型生物。地面から種を掘り当てる。",
    descEn: "An ancient giant hatched from an egg. It sniffs out seeds underground.",
  },
  {
    id: "minecraft:allay",
    category: "passive",
    descJa: "アイテムを集めて届けてくれる小さな妖精。",
    descEn: "A tiny fairy that collects items and brings them to you.",
  },
  {
    id: "minecraft:camel",
    category: "passive",
    descJa: "砂漠を歩くラクダ。2人乗りができる。",
    descEn: "A camel of the desert. Two players can ride it.",
  },
  {
    id: "minecraft:armadillo",
    category: "passive",
    descJa: "危険を感じると丸まるアルマジロ。クモの目の素材を落とす。",
    descEn: "An armadillo that curls up when threatened. It drops armadillo scutes.",
  },
  {
    id: "minecraft:frog",
    category: "passive",
    descJa: "湿地やマングローブに棲むカエル。虫を捕まえて食べる。",
    descEn: "A frog of swamps and mangroves. It catches and eats small creatures.",
  },
];

const DEFAULT_MAX_HP: Record<string, number> = {
  "minecraft:ender_dragon": 200,
  "minecraft:wither": 300,
  "minecraft:warden": 500,
  "minecraft:elder_guardian": 80,
  "minecraft:zombie": 20,
  "minecraft:skeleton": 20,
  "minecraft:creeper": 20,
  "minecraft:spider": 16,
  "minecraft:cave_spider": 12,
  "minecraft:enderman": 40,
  "minecraft:witch": 26,
  "minecraft:wither_skeleton": 20,
  "minecraft:pillager": 24,
  "minecraft:vindicator": 24,
  "minecraft:evocation_illager": 24,
  "minecraft:ravager": 100,
  "minecraft:phantom": 20,
  "minecraft:drowned": 20,
  "minecraft:blaze": 20,
  "minecraft:ghast": 10,
  "minecraft:slime": 16,
  "minecraft:guardian": 30,
  "minecraft:iron_golem": 100,
  "minecraft:wolf": 8,
  "minecraft:bee": 10,
  "minecraft:piglin": 16,
  "minecraft:zombie_pigman": 20,
  "minecraft:polar_bear": 30,
  "minecraft:llama": 15,
  "minecraft:panda": 20,
  "minecraft:goat": 10,
  "minecraft:pig": 10,
  "minecraft:cow": 10,
  "minecraft:sheep": 8,
  "minecraft:chicken": 4,
  "minecraft:rabbit": 3,
  "minecraft:horse": 20,
  "minecraft:cat": 10,
  "minecraft:parrot": 6,
  "minecraft:bat": 6,
  "minecraft:squid": 10,
  "minecraft:turtle": 30,
  "minecraft:axolotl": 14,
  "minecraft:sniffer": 14,
  "minecraft:allay": 20,
  "minecraft:camel": 32,
  "minecraft:armadillo": 12,
  "minecraft:frog": 10,
};

const CATEGORY_BY_ID = new Map(CATEGORIES.map((cat) => [cat.id, cat]));

export const MOBS: MobDef[] = RAW_MOBS.map((raw, index) => {
  const key = raw.id.replace(/^minecraft:/, "");
  const names = ENTITY_NAMES[key] ?? { ja: key, en: key };
  const category = CATEGORY_BY_ID.get(raw.category);
  if (!category) {
    throw new Error(`Unknown category for ${raw.id}`);
  }
  return {
    no: String(index + 1).padStart(3, "0"),
    id: raw.id,
    category: raw.category,
    name: { ja: names.ja, en: names.en },
    desc: { ja: raw.descJa, en: raw.descEn },
    icon: category.icon,
    maxHp: DEFAULT_MAX_HP[raw.id] ?? 20,
  };
});

export const MOB_BY_ID = new Map(MOBS.map((mob) => [mob.id, mob]));

export function getCategory(id: CategoryId): CategoryDef {
  const category = CATEGORY_BY_ID.get(id);
  if (!category) throw new Error(`Unknown category: ${id}`);
  return category;
}

export function mobsInCategory(id: CategoryId): MobDef[] {
  return MOBS.filter((mob) => mob.category === id);
}
