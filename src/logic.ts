import {
  CATEGORIES,
  MOBS,
  MOB_BY_ID,
  getCategory,
  mobsInCategory,
  type CategoryDef,
  type CategoryId,
  type LocalizedText,
  type MobDef,
} from "./dex_data";

export type Lang = "ja" | "en";

export const SCOPE_ID = "monster_scope:scope";
export const PAGE_SIZE = 12;

export interface PlayerProgress {
  seen: Record<string, number>;
  kills: Record<string, number>;
  maxHp: Record<string, number>;
}

export interface MobRecord {
  firstDay: number;
  kills: number;
  maxHp: number;
}

export function langFromLocale(locale: string | undefined): Lang {
  return locale?.toLowerCase().startsWith("ja") ? "ja" : "en";
}

export function localized(text: LocalizedText, lang: Lang): string {
  return text[lang];
}

export function emptyProgress(): PlayerProgress {
  return { seen: {}, kills: {}, maxHp: {} };
}

function numericRecord(value: unknown): Record<string, number> {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  const result: Record<string, number> = {};
  for (const [key, raw] of Object.entries(value as Record<string, unknown>)) {
    if (typeof raw === "number" && Number.isFinite(raw)) {
      result[key] = raw;
    }
  }
  return result;
}

export function normalizeProgress(raw: unknown): PlayerProgress {
  if (typeof raw !== "string") return emptyProgress();
  try {
    const parsed = JSON.parse(raw) as Record<string, unknown> | null;
    if (!parsed || typeof parsed !== "object") return emptyProgress();
    return {
      seen: numericRecord(parsed.seen),
      kills: numericRecord(parsed.kills),
      maxHp: numericRecord(parsed.maxHp),
    };
  } catch {
    return emptyProgress();
  }
}

export function unlockAllMobs(
  progress: PlayerProgress,
  day: number,
  mobs: MobDef[] = MOBS
): number {
  let newly = 0;
  for (const mob of mobs) {
    if (!isDiscovered(progress, mob.id)) {
      progress.seen[mob.id] = Math.max(0, Math.floor(day));
      newly += 1;
    }
    progress.maxHp[mob.id] = Math.max(
      progress.maxHp[mob.id] ?? 0,
      mob.maxHp
    );
    if (progress.kills[mob.id] === undefined) {
      progress.kills[mob.id] = 0;
    }
  }
  return newly;
}

export function getMobRecord(
  progress: PlayerProgress,
  mobId: string
): MobRecord | undefined {
  const firstDay = progress.seen[mobId];
  if (firstDay === undefined) return undefined;
  return {
    firstDay,
    kills: Math.max(0, Math.floor(progress.kills[mobId] ?? 0)),
    maxHp: Math.max(1, Math.round(progress.maxHp[mobId] ?? 1)),
  };
}

export function isDiscovered(progress: PlayerProgress, mobId: string): boolean {
  return progress.seen[mobId] !== undefined;
}

export function seenCount(progress: PlayerProgress, mobs: MobDef[] = MOBS): number {
  return mobs.filter((mob) => isDiscovered(progress, mob.id)).length;
}

export function categoryMobs(category: CategoryId): MobDef[] {
  return mobsInCategory(category);
}

export function categoryTotal(category: CategoryId): number {
  return mobsInCategory(category).length;
}

export function categorySeenCount(
  progress: PlayerProgress,
  category: CategoryId
): number {
  return seenCount(progress, mobsInCategory(category));
}

export function completionRatio(seen: number, total: number): number {
  if (total <= 0) return 0;
  return Math.max(0, Math.min(1, seen / total));
}

export function formatProgressBar(ratio: number, segments = 12): string {
  const clamped = Math.max(0, Math.min(1, Number.isFinite(ratio) ? ratio : 0));
  const filled = Math.round(clamped * segments);
  const color =
    clamped >= 1 ? "§6" : clamped >= 0.5 ? "§a" : clamped >= 0.25 ? "§e" : "§c";
  return `${color}${"█".repeat(filled)}§8${"░".repeat(segments - filled)}`;
}

export function formatHpBar(current: number, max: number, segments = 8): string {
  const safeMax = Math.max(1, max);
  const ratio = Math.max(0, Math.min(1, current / safeMax));
  const filled = Math.round(ratio * segments);
  const color = ratio > 0.5 ? "§a" : ratio > 0.25 ? "§e" : "§c";
  return `${color}${"█".repeat(filled)}§8${"░".repeat(segments - filled)}`;
}

export function formatHomeBody(lang: Lang, seen: number, total: number): string {
  const ratio = completionRatio(seen, total);
  const percent = Math.round(ratio * 100);
  const bar = formatProgressBar(ratio, 16);
  if (lang === "ja") {
    const complete =
      seen >= total && total > 0 ? "\n§6★ 全種コンプリート！図鑑が完成しました ★§r\n" : "\n";
    return (
      `§7スコープで見つけたモブを記録する冒険者の図鑑。\n` +
      `§8■■■■■■■■■■■■■■■■■■■■■■■■\n` +
      `§7発見数  §f${seen}§8 / §f${total}   §8(§e${percent}%§8)\n` +
      `${bar}\n` +
      complete +
      `§8スニーク＋使用で、いつでもこの図鑑を開けます。`
    );
  }
  const complete =
    seen >= total && total > 0 ? "\n§6★ Complete! Every entry has been discovered. ★§r\n" : "\n";
  return (
    `§7An adventurer's bestiary of monsters found with the scope.\n` +
    `§8■■■■■■■■■■■■■■■■■■■■■■■■\n` +
    `§7Discovered  §f${seen}§8 / §f${total}   §8(§e${percent}%§8)\n` +
    `${bar}\n` +
    complete +
    `§8Sneak + use the scope anytime to open this bestiary.`
  );
}

export function formatCategoryBody(
  lang: Lang,
  category: CategoryDef,
  seen: number,
  total: number
): string {
  const ratio = completionRatio(seen, total);
  const label = lang === "ja" ? "発見数" : "Found";
  return (
    `§7${category.blurb[lang]}\n` +
    `§7${label}  §f${seen}§8 / §f${total}   ${formatProgressBar(ratio, 10)}`
  );
}

export function formatDetailBody(
  lang: Lang,
  mob: MobDef,
  record: MobRecord | undefined
): string {
  const category = getCategory(mob.category);
  if (!record) {
    if (lang === "ja") {
      return (
        `§8${category.color}● ${category.name.ja}§r §8· §7No.${mob.no}\n\n` +
        `§l§8？？？§r\n\n` +
        `§8■■■■■■■■■■■■■■■■■■■■\n` +
        `§7まだ発見していないモブです。\n` +
        `§7スコープを構えてこの分類のモブを狙い、§f使用§7してスキャンしましょう。`
      );
    }
    return (
      `§8${category.color}● ${category.name.en}§r §8· §7No.${mob.no}\n\n` +
      `§l§8???§r\n\n` +
      `§8■■■■■■■■■■■■■■■■■■■■\n` +
      `§7This monster has not been discovered yet.\n` +
      `§7Hold the scope, aim at a mob in this category, and §fuse§7 it to scan.`
    );
  }

  if (lang === "ja") {
    return (
      `§8${category.color}● ${category.name.ja}§r §8· §7No.${mob.no}\n` +
      `§7${mob.name.en}\n` +
      `§8■■■■■■■■■■■■■■■■■■■■\n` +
      `§7最大HP  §f${record.maxHp}   §8· §7討伐数  §f${record.kills}\n` +
      `§8■■■■■■■■■■■■■■■■■■■■\n` +
      `§f${mob.desc.ja}\n` +
      `§8■■■■■■■■■■■■■■■■■■■■\n` +
      `§a● 登録済み§r  §8· §7初回発見 §f${record.firstDay}日目`
    );
  }
  return (
    `§8${category.color}● ${category.name.en}§r §8· §7No.${mob.no}\n` +
    `§7${mob.name.ja}\n` +
    `§8■■■■■■■■■■■■■■■■■■■■\n` +
    `§7Max HP  §f${record.maxHp}   §8· §7Defeated  §f${record.kills}\n` +
    `§8■■■■■■■■■■■■■■■■■■■■\n` +
    `§f${mob.desc.en}\n` +
    `§8■■■■■■■■■■■■■■■■■■\n` +
    `§a● Registered§r  §8· §7First seen §fDay ${record.firstDay}`
  );
}

export function formatGuideBody(lang: Lang, total: number): string {
  if (lang === "ja") {
    return (
      `§e◆ スコープの使い方\n\n` +
      `§7① ホットバーで§f魔物図鑑スコープ§7を手に持つ\n` +
      `§7② モブに照準を合わせる（最大24ブロック）\n` +
      `§7③ §f使用§7でスキャンして図鑑に登録\n` +
      `§7④ §fスニーク＋使用§7で図鑑メニューを開く\n\n` +
      `§8■■■■■■■■■■■■■■■■■■■■\n` +
      `§7登録済みのモブは、照準を合わせるとHUDに名前とHPバーが表示されます。\n` +
      `§7未発見のモブは「？？？」と表示されます。\n` +
      `§7全§f${total}種§7のモブをスキャンして図鑑を完成させましょう。`
    );
  }
  return (
    `§e◆ How to use the scope\n\n` +
    `§7① Hold the §fMonster Scope§7 in your hotbar\n` +
    `§7② Aim at a mob (up to 24 blocks)\n` +
    `§7③ §fUse§7 it to scan and register the mob\n` +
    `§7④ §fSneak + use§7 to open the bestiary\n\n` +
    `§8■■■■■■■■■■■■■■■■■■■■\n` +
    `§7Discovered mobs show their name and HP bar on the HUD when aimed at.\n` +
    `§7Undiscovered mobs appear as \"???\".\n` +
    `§7Scan all §f${total}§7 species to complete the bestiary.`
  );
}

export function formatIdleHud(lang: Lang, seen: number, total: number): string {
  return lang === "ja"
    ? `§6● §l魔物図鑑§r §8· §7モブを狙ってスキャン §8· §f${seen}§8/§f${total}`
    : `§6● §lBESTIARY§r §8· §7Aim at a mob to scan §8· §f${seen}§8/§f${total}`;
}

export function formatTargetHud(
  lang: Lang,
  mob: MobDef,
  currentHp: number,
  maxHp: number,
  discovered: boolean
): string {
  const category = getCategory(mob.category);
  const hp = Math.max(0, Math.round(currentHp));
  const max = Math.max(1, Math.round(maxHp));
  const status = discovered
    ? lang === "ja"
      ? "§a● 登録済§8"
      : "§a● Registered§8"
    : lang === "ja"
      ? "§e○ 未登録 §7· 使用でスキャン§8"
      : "§e○ New §7· Use to scan§8";
  return (
    `§8${category.color}● §f${mob.name[lang]} §8No.${mob.no} §8· §7HP §f${hp}§8/§f${max} ` +
    `${formatHpBar(hp, max, 8)} §8[${status}]`
  );
}

export function formatDiscoveryTitle(
  lang: Lang,
  mob: MobDef
): { title: string; subtitle: string } {
  const category = getCategory(mob.category);
  return {
    title: lang === "ja" ? "§6§l新発見！" : "§6§lNEW ENTRY!",
    subtitle:
      lang === "ja"
        ? `§f${mob.name.ja} §8· ${category.color}${category.name.ja}§r §8· §7No.${mob.no}`
        : `§f${mob.name.en} §8· ${category.color}${category.name.en}§r §8· §7No.${mob.no}`,
  };
}

export function formatScanMessage(
  lang: Lang,
  mob: MobDef,
  isNew: boolean,
  seen: number,
  total: number,
  currentHp: number,
  maxHp: number
): string {
  if (isNew) {
    return lang === "ja"
      ? `§6◆ 魔物図鑑§r §f新発見！§r §a${mob.name.ja}§r §8(No.${mob.no}) §7— ${seen}/${total}`
      : `§6◆ Bestiary§r §fNew entry!§r §a${mob.name.en}§r §8(No.${mob.no}) §7— ${seen}/${total}`;
  }
  return lang === "ja"
    ? `§6◆ 魔物図鑑§r §f${mob.name.ja}§r は登録済みです §8· §7HP ${currentHp}/${maxHp}`
    : `§6◆ Bestiary§r §f${mob.name.en}§r is already registered §8· §7HP ${currentHp}/${maxHp}`;
}

export function formatCompletionTitle(
  lang: Lang,
  total: number
): { title: string; subtitle: string } {
  return {
    title: lang === "ja" ? "§6§l図鑑コンプリート！" : "§6§lBESTIARY COMPLETE!",
    subtitle:
      lang === "ja"
        ? `§f全${total}種のモブを発見しました`
        : `§fAll ${total} species discovered`,
  };
}

export function isComplete(seen: number, total: number): boolean {
  return total > 0 && seen >= total;
}

export function pageCount(itemCount: number, pageSize = PAGE_SIZE): number {
  return Math.max(1, Math.ceil(itemCount / Math.max(1, pageSize)));
}

export function clampPage(page: number, itemCount: number, pageSize = PAGE_SIZE): number {
  const maxPage = pageCount(itemCount, pageSize) - 1;
  if (!Number.isFinite(page)) return 0;
  return Math.max(0, Math.min(maxPage, Math.floor(page)));
}

export function pageItems<T>(
  items: T[],
  page: number,
  pageSize = PAGE_SIZE
): { items: T[]; page: number; pages: number } {
  const pages = pageCount(items.length, pageSize);
  const safePage = clampPage(page, items.length, pageSize);
  const start = safePage * pageSize;
  return {
    items: items.slice(start, start + pageSize),
    page: safePage,
    pages,
  };
}

export function allMobIds(): string[] {
  return MOBS.map((mob) => mob.id);
}

export function mobById(id: string): MobDef | undefined {
  return MOB_BY_ID.get(id);
}

export function categoryList(): CategoryDef[] {
  return CATEGORIES;
}
