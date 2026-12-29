import {
  CommandPermissionLevel,
  CustomCommandStatus,
  ItemStack,
  MolangVariableMap,
  Player,
  system,
  world,
} from "@minecraft/server";
import type {
  Entity,
  EntityHealthComponent,
  EntityInventoryComponent,
} from "@minecraft/server";
import { ActionFormData } from "@minecraft/server-ui";
import {
  MOBS,
  MOB_BY_ID,
  getCategory,
  type CategoryId,
  type MobDef,
} from "./dex_data";
import {
  PAGE_SIZE,
  SCOPE_ID,
  categoryList,
  categoryMobs,
  categorySeenCount,
  categoryTotal,
  formatCategoryBody,
  formatCompletionTitle,
  formatDetailBody,
  formatDiscoveryTitle,
  formatGuideBody,
  formatHomeBody,
  formatIdleHud,
  formatScanMessage,
  formatTargetHud,
  getMobRecord,
  isComplete,
  isDiscovered,
  langFromLocale,
  normalizeProgress,
  pageItems,
  seenCount,
  unlockAllMobs,
  type Lang,
  type PlayerProgress,
} from "./logic";

const DP_PROGRESS = "monster_scope:progress";
const DP_STARTER_GIVEN = "monster_scope:starter_given";
const SCAN_DISTANCE = 24;
const HUD_INTERVAL_TICKS = 5;

const progressCache = new Map<string, PlayerProgress>();

function pick(lang: Lang, ja: string, en: string): string {
  return lang === "ja" ? ja : en;
}

function langOf(player: Player): Lang {
  try {
    return langFromLocale(player.clientSystemInfo.locale);
  } catch {
    return "en";
  }
}

function actionBar(player: Player, text: string): void {
  try {
    player.onScreenDisplay.setActionBar(text);
  } catch {
    // Player may have left.
  }
}

function message(player: Player, text: string): void {
  try {
    player.sendMessage(text);
  } catch {
    // ignore
  }
}

function playSound(
  player: Player,
  soundId: string,
  volume = 0.6,
  pitch = 1.0
): void {
  try {
    player.playSound(soundId, { volume, pitch });
  } catch {
    // ignore
  }
}

function showTitle(player: Player, title: string, subtitle: string): void {
  try {
    player.onScreenDisplay.setTitle(title, {
      fadeInDuration: 4,
      stayDuration: 34,
      fadeOutDuration: 10,
      subtitle,
    });
  } catch {
    // ignore
  }
}

function getInventoryContainer(player: Player) {
  try {
    const inventory = player.getComponent(
      "minecraft:inventory"
    ) as EntityInventoryComponent | undefined;
    return inventory?.container;
  } catch {
    return undefined;
  }
}

function getHeldItem(player: Player): ItemStack | undefined {
  const container = getInventoryContainer(player);
  if (!container) return undefined;
  try {
    return container.getItem(player.selectedSlotIndex);
  } catch {
    return undefined;
  }
}

function isHoldingScope(player: Player): boolean {
  return getHeldItem(player)?.typeId === SCOPE_ID;
}

function hasScopeInInventory(player: Player): boolean {
  const container = getInventoryContainer(player);
  if (!container) return false;
  try {
    for (let index = 0; index < container.size; index++) {
      if (container.getItem(index)?.typeId === SCOPE_ID) return true;
    }
  } catch {
    // ignore
  }
  return false;
}

function getProgress(player: Player): PlayerProgress {
  let progress = progressCache.get(player.id);
  if (progress) return progress;
  try {
    progress = normalizeProgress(player.getDynamicProperty(DP_PROGRESS));
  } catch {
    progress = normalizeProgress(undefined);
  }
  progressCache.set(player.id, progress);
  return progress;
}

function saveProgress(player: Player, progress: PlayerProgress): void {
  progressCache.set(player.id, progress);
  try {
    player.setDynamicProperty(DP_PROGRESS, JSON.stringify(progress));
  } catch (error) {
    console.warn(`[monster-scope] failed to save progress: ${String(error)}`);
  }
}

function giveStarterScope(player: Player): void {
  try {
    if (player.getDynamicProperty(DP_STARTER_GIVEN) === true) return;
    player.setDynamicProperty(DP_STARTER_GIVEN, true);
    if (hasScopeInInventory(player)) return;

    const container = getInventoryContainer(player);
    if (!container) return;
    const item = new ItemStack(SCOPE_ID, 1);
    const leftover = container.addItem(item);
    if (leftover) {
      player.dimension.spawnItem(item, player.location);
    }
    const lang = langOf(player);
    message(
      player,
      lang === "ja"
        ? "§6◆ 魔物図鑑スコープ§r を手に入れました。モブを狙って§f使用§rで図鑑に登録、§fスニーク＋使用§rで図鑑を開けます。"
        : "§6◆ Monster Scope§r added to your inventory. Aim at a mob and §fuse§r to register it; §fsneak + use§r opens the bestiary."
    );
  } catch (error) {
    console.warn(`[monster-scope] failed to give starter item: ${String(error)}`);
  }
}

interface AimedMob {
  entity: Entity;
  mob: MobDef;
  distance: number;
}

function findAimedMob(player: Player): AimedMob | undefined {
  try {
    const hits = player.getEntitiesFromViewDirection({
      maxDistance: SCAN_DISTANCE,
    });
    const sorted = hits
      .filter((hit) => hit.entity && hit.entity.isValid)
      .sort((a, b) => a.distance - b.distance);
    for (const hit of sorted) {
      const mob = MOB_BY_ID.get(hit.entity.typeId);
      if (mob) {
        return { entity: hit.entity, mob, distance: hit.distance };
      }
    }
  } catch {
    // ignore raycast errors while chunks load
  }
  return undefined;
}

function readHealth(entity: Entity): { current: number; max: number } {
  try {
    const health = entity.getComponent(
      "minecraft:health"
    ) as EntityHealthComponent | undefined;
    if (health) {
      const max = Math.max(1, Math.round(health.effectiveMax));
      const current = Math.max(0, Math.min(max, Math.round(health.currentValue)));
      return { current, max };
    }
  } catch {
    // ignore
  }
  return { current: 1, max: 1 };
}

function spawnLockMarker(
  player: Player,
  entity: Entity,
  discovered: boolean
): void {
  try {
    const head = entity.getHeadLocation();
    const molang = new MolangVariableMap();
    molang.setColorRGB(
      "variable.color",
      discovered
        ? { red: 0.38, green: 0.9, blue: 1.0 }
        : { red: 1.0, green: 0.84, blue: 0.46 }
    );
    player.spawnParticle(
      "monster_scope:lock_marker",
      { x: head.x, y: head.y + 0.32, z: head.z },
      molang
    );
  } catch {
    // Entity may have moved out of range or unloaded.
  }
}

function spawnScanBurst(
  player: Player,
  entity: Entity,
  big: boolean
): void {
  const colors = [
    { red: 1.0, green: 0.84, blue: 0.46 },
    { red: 0.38, green: 0.9, blue: 1.0 },
    { red: 0.72, green: 0.52, blue: 1.0 },
  ];
  try {
    const base = entity.location;
    const head = entity.getHeadLocation();
    const centerY = (base.y + head.y) / 2 + 0.35;
    const count = big ? 24 : 8;
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count;
      const radius = big ? 0.55 + (i % 3) * 0.16 : 0.45;
      const y = centerY + Math.sin(i * 1.7) * (big ? 0.65 : 0.25);
      const color = colors[i % colors.length]!;
      const molang = new MolangVariableMap();
      molang.setColorRGB("variable.color", color);
      player.spawnParticle(
        "monster_scope:scan_spark",
        {
          x: base.x + Math.cos(angle) * radius,
          y,
          z: base.z + Math.sin(angle) * radius,
        },
        molang
      );
    }
  } catch {
    // ignore
  }
}

function scanAimedMob(player: Player): void {
  const lang = langOf(player);
  const target = findAimedMob(player);
  if (!target) {
    message(
      player,
      pick(
        lang,
        "§6◆ 魔物図鑑§r §7モブに照準を合わせて使用してください。",
        "§6◆ Bestiary§r §7Aim at a mob and use the scope."
      )
    );
    playSound(player, "note.bass", 0.4, 0.8);
    return;
  }

  const { entity, mob } = target;
  const progress = getProgress(player);
  const hp = readHealth(entity);
  const wasDiscovered = isDiscovered(progress, mob.id);
  const firstDay = Math.max(0, Math.floor(world.getDay()));

  const previousMax = progress.maxHp[mob.id] ?? 0;
  progress.maxHp[mob.id] = Math.max(previousMax, hp.max);
  if (!wasDiscovered) {
    progress.seen[mob.id] = firstDay;
  }
  saveProgress(player, progress);

  const total = MOBS.length;
  const seen = seenCount(progress);
  message(
    player,
    formatScanMessage(lang, mob, !wasDiscovered, seen, total, hp.current, hp.max)
  );

  if (!wasDiscovered) {
    spawnScanBurst(player, entity, true);
    if (isComplete(seen, total)) {
      const title = formatCompletionTitle(lang, total);
      showTitle(player, title.title, title.subtitle);
      playSound(player, "random.totem", 0.7, 1.0);
    } else {
      const title = formatDiscoveryTitle(lang, mob);
      showTitle(player, title.title, title.subtitle);
      playSound(player, "random.levelup", 0.55, 1.15);
    }
  } else {
    spawnScanBurst(player, entity, false);
    playSound(player, "random.orb", 0.45, 1.25);
  }

  actionBar(
    player,
    formatTargetHud(lang, mob, hp.current, hp.max, true)
  );
}

function showForm(
  player: Player,
  form: ActionFormData,
  actions: Array<(() => void) | undefined>
): void {
  form
    .show(player)
    .then((response) => {
      if (response.canceled) return;
      const selection = response.selection ?? -1;
      if (selection < 0) return;
      const action = actions[selection];
      if (action) system.run(action);
    })
    .catch(() => {
      // Player is busy or disconnected.
    });
}

function openHome(player: Player): void {
  const lang = langOf(player);
  const progress = getProgress(player);
  const total = MOBS.length;
  const seen = seenCount(progress);

  const form = new ActionFormData()
    .title(
      pick(
        lang,
        "§l§6魔物図鑑§r §8| §7Monster Scope",
        "§l§6BESTIARY§r §8| §7Monster Scope"
      )
    )
    .body(formatHomeBody(lang, seen, total))
    .divider();

  const actions: Array<(() => void) | undefined> = [];
  const categories = categoryList();
  for (const category of categories) {
    const catSeen = categorySeenCount(progress, category.id);
    const catTotal = categoryTotal(category.id);
    const done = catSeen >= catTotal;
    const mark = done ? "§a●" : catSeen > 0 ? "§e●" : "§8○";
    const star = done ? " §6★" : "";
    const label = pick(
      lang,
      `${mark} ${category.color}${category.name.ja}§r §8· §7${catSeen}/${catTotal}${star}`,
      `${mark} ${category.color}${category.name.en}§r §8· §7${catSeen}/${catTotal}${star}`
    );
    form.button(label, category.icon);
    actions.push(() => openCategory(player, category.id, 0));
  }

  form.divider();
  form.button(
    pick(lang, "§b? §fスキャンガイド", "§b? §fScan Guide"),
    "textures/ui/ms_icon_guide"
  );
  actions.push(() => openGuide(player));

  form.button(
    pick(lang, "§8閉じる", "§8Close"),
    "textures/ui/ms_icon_close"
  );
  actions.push(undefined);

  showForm(player, form, actions);
}

function openCategory(
  player: Player,
  categoryId: CategoryId,
  page: number
): void {
  const lang = langOf(player);
  const category = getCategory(categoryId);
  const progress = getProgress(player);
  const all = categoryMobs(categoryId);
  const paged = pageItems(all, page, PAGE_SIZE);
  const firstNo = all[0]?.no ?? "000";
  const lastNo = all[all.length - 1]?.no ?? "000";

  const form = new ActionFormData()
    .title(
      `${category.color}§l${category.name[lang]}§r §8| §7No.${firstNo}-${lastNo}`
    )
    .body(
      formatCategoryBody(
        lang,
        category,
        categorySeenCount(progress, categoryId),
        all.length
      )
    )
    .divider();

  const actions: Array<(() => void) | undefined> = [];

  for (const mob of paged.items) {
    const record = getMobRecord(progress, mob.id);
    if (record) {
      form.button(
        pick(
          lang,
          `§a● §f${mob.name.ja} §8· §7No.${mob.no} §8· §7HP ${record.maxHp}`,
          `§a● §f${mob.name.en} §8· §7No.${mob.no} §8· §7HP ${record.maxHp}`
        ),
        mob.icon
      );
    } else {
      form.button(
        pick(
          lang,
          `§8○ §8？？？ §8· §7No.${mob.no}`,
          `§8○ §8??? §8· §7No.${mob.no}`
        ),
        "textures/ui/ms_icon_unknown"
      );
    }
    actions.push(() => openDetail(player, mob.id, categoryId, paged.page));
  }

  if (paged.pages > 1) {
    form.divider();
    if (paged.page > 0) {
      form.button(
        pick(lang, "§8◀ §7前のページ", "§8◀ §7Previous Page"),
        "textures/ui/ms_icon_back"
      );
      actions.push(() =>
        openCategory(player, categoryId, paged.page - 1)
      );
    }
    if (paged.page < paged.pages - 1) {
      form.button(
        pick(
          lang,
          `§e次のページ ▶ §8(${paged.page + 2}/${paged.pages})`,
          `§eNext Page ▶ §8(${paged.page + 2}/${paged.pages})`
        ),
        "textures/ui/ms_icon_next"
      );
      actions.push(() =>
        openCategory(player, categoryId, paged.page + 1)
      );
    }
  }

  form.divider();
  form.button(
    pick(lang, "§7図鑑トップへ", "§7Back to Bestiary"),
    "textures/ui/ms_icon_book"
  );
  actions.push(() => openHome(player));

  showForm(player, form, actions);
}

function openDetail(
  player: Player,
  mobId: string,
  categoryId: CategoryId,
  page: number
): void {
  const lang = langOf(player);
  const mob = MOB_BY_ID.get(mobId);
  if (!mob) return;
  const progress = getProgress(player);
  const record = getMobRecord(progress, mobId);

  const form = new ActionFormData()
    .title(
      record
        ? `§l§fNo.${mob.no} §8| §f${mob.name[lang]}`
        : `§l§7No.${mob.no} §8| §7？？？`
    )
    .body(formatDetailBody(lang, mob, record))
    .divider();

  const actions: Array<(() => void) | undefined> = [];

  form.button(
    pick(
      lang,
      `§8← §7${getCategory(categoryId).name.ja}一覧へ`,
      `§8← §7Back to ${getCategory(categoryId).name.en}`
    ),
    "textures/ui/ms_icon_back"
  );
  actions.push(() => openCategory(player, categoryId, page));

  form.button(
    pick(lang, "§7図鑑トップへ", "§7Back to Bestiary"),
    "textures/ui/ms_icon_book"
  );
  actions.push(() => openHome(player));

  form.button(
    pick(lang, "§8閉じる", "§8Close"),
    "textures/ui/ms_icon_close"
  );
  actions.push(undefined);

  showForm(player, form, actions);
}

function openGuide(player: Player): void {
  const lang = langOf(player);
  const form = new ActionFormData()
    .title(pick(lang, "§l§bスキャンガイド", "§l§bScan Guide"))
    .body(formatGuideBody(lang, MOBS.length))
    .divider();

  form.button(
    pick(lang, "§7図鑑トップへ", "§7Back to Bestiary"),
    "textures/ui/ms_icon_book"
  );
  form.button(
    pick(lang, "§8閉じる", "§8Close"),
    "textures/ui/ms_icon_close"
  );

  showForm(player, form, [() => openHome(player), undefined]);
}

function tickScanner(): void {
  for (const player of world.getPlayers()) {
    if (!isHoldingScope(player)) continue;
    const lang = langOf(player);
    const target = findAimedMob(player);
    if (target) {
      const progress = getProgress(player);
      const discovered = isDiscovered(progress, target.mob.id);
      const hp = readHealth(target.entity);
      actionBar(
        player,
        formatTargetHud(
          lang,
          target.mob,
          hp.current,
          hp.max,
          discovered
        )
      );
      spawnLockMarker(player, target.entity, discovered);
    } else {
      const progress = getProgress(player);
      actionBar(
        player,
        formatIdleHud(lang, seenCount(progress), MOBS.length)
      );
    }
  }
}

world.afterEvents.worldLoad.subscribe(() => {
  progressCache.clear();
  console.log("[monster-scope] loaded");
});

world.afterEvents.playerSpawn.subscribe((event) => {
  if (!event.initialSpawn) return;
  const player = event.player;
  system.run(() => {
    getProgress(player);
    giveStarterScope(player);
  });
});

world.afterEvents.playerLeave.subscribe((event) => {
  progressCache.delete(event.playerId);
});

world.afterEvents.itemUse.subscribe((event) => {
  if (event.itemStack?.typeId !== SCOPE_ID) return;
  const player = event.source;
  if (!(player instanceof Player)) return;
  system.run(() => {
    if (player.isSneaking) {
      openHome(player);
    } else {
      scanAimedMob(player);
    }
  });
});

world.afterEvents.entityDie.subscribe((event) => {
  const mob = MOB_BY_ID.get(event.deadEntity.typeId);
  if (!mob) return;
  const killer = event.damageSource.damagingEntity;
  if (!(killer instanceof Player)) return;
  system.run(() => {
    const progress = getProgress(killer);
    progress.kills[mob.id] = (progress.kills[mob.id] ?? 0) + 1;
    saveProgress(killer, progress);
  });
});

function unlockAllDebug(player: Player): void {
  const lang = langOf(player);
  const progress = getProgress(player);
  const before = seenCount(progress);
  const day = Math.max(0, Math.floor(world.getDay()));
  const newly = unlockAllMobs(progress, day);
  saveProgress(player, progress);
  const seen = seenCount(progress);

  message(
    player,
    pick(
      lang,
      `§6◆ 魔物図鑑§r §aデバッグ解放: 全${MOBS.length}種を登録しました。 §7(発見数 ${before} → ${seen} / 新規 ${newly})`,
      `§6◆ Bestiary§r §aDebug unlock: registered all ${MOBS.length} entries. §7(Discovered ${before} → ${seen} / new ${newly})`
    )
  );
  const title = formatCompletionTitle(lang, MOBS.length);
  showTitle(player, title.title, title.subtitle);
  playSound(player, "random.totem", 0.7, 1.0);
  actionBar(
    player,
    formatIdleHud(lang, seenCount(progress), MOBS.length)
  );
}

system.beforeEvents.startup.subscribe((event) => {
  const registry = event.customCommandRegistry;

  registry.registerCommand(
    {
      name: "monster_scope:dex",
      description: "Open the Monster Scope bestiary",
      permissionLevel: CommandPermissionLevel.Any,
      cheatsRequired: false,
    },
    (origin) => {
      const player = origin.sourceEntity;
      if (!(player instanceof Player)) {
        return {
          status: CustomCommandStatus.Failure,
          message: "This command can only be run by a player.",
        };
      }
      system.run(() => openHome(player));
      return { status: CustomCommandStatus.Success };
    }
  );

  registry.registerCommand(
    {
      name: "monster_scope:scan",
      description: "Scan the mob you are aiming at",
      permissionLevel: CommandPermissionLevel.Any,
      cheatsRequired: false,
    },
    (origin) => {
      const player = origin.sourceEntity;
      if (!(player instanceof Player)) {
        return {
          status: CustomCommandStatus.Failure,
          message: "This command can only be run by a player.",
        };
      }
      system.run(() => scanAimedMob(player));
      return { status: CustomCommandStatus.Success };
    }
  );

  registry.registerCommand(
    {
      name: "monster_scope:unlock_all",
      description: "Debug: unlock all 48 bestiary entries for yourself",
      permissionLevel: CommandPermissionLevel.Any,
      cheatsRequired: false,
    },
    (origin) => {
      const player = origin.sourceEntity;
      if (!(player instanceof Player)) {
        return {
          status: CustomCommandStatus.Failure,
          message: "This command can only be run by a player.",
        };
      }
      system.run(() => unlockAllDebug(player));
      return { status: CustomCommandStatus.Success };
    }
  );
});

system.runInterval(tickScanner, HUD_INTERVAL_TICKS);
