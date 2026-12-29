import test from "node:test";
import assert from "node:assert/strict";
import {
  MOBS,
  MOB_BY_ID,
  getCategory,
  mobsInCategory,
} from "../src/dex_data";
import { ENTITY_NAMES } from "../src/entity_names";
import {
  PAGE_SIZE,
  categoryList,
  categorySeenCount,
  emptyProgress,
  formatCategoryBody,
  formatDetailBody,
  formatHpBar,
  formatIdleHud,
  formatProgressBar,
  formatScanMessage,
  formatTargetHud,
  getMobRecord,
  isComplete,
  langFromLocale,
  normalizeProgress,
  pageItems,
  seenCount,
  unlockAllMobs,
} from "../src/logic";

test("図鑑は4分類・48種で番号が連番になっている", () => {
  assert.equal(categoryList().length, 4);
  assert.equal(MOBS.length, 48);
  assert.equal(new Set(MOBS.map((mob) => mob.id)).size, 48);
  assert.deepEqual(
    MOBS.map((mob) => mob.no),
    Array.from({ length: 48 }, (_, index) => String(index + 1).padStart(3, "0"))
  );
  for (const category of categoryList()) {
    const mobs = mobsInCategory(category.id);
    assert.ok(mobs.length > 0, category.id);
    for (const mob of mobs) {
      assert.equal(mob.category, category.id);
      assert.ok(MOB_BY_ID.has(mob.id));
      assert.ok(mob.name.ja.length > 0);
      assert.ok(mob.name.en.length > 0);
      assert.ok(mob.desc.ja.length > 0);
      assert.ok(mob.desc.en.length > 0);
    }
  }
});

test("すべてのモブIDがバニラのエンティティ名に対応している", () => {
  for (const mob of MOBS) {
    const key = mob.id.replace(/^minecraft:/, "");
    assert.ok(ENTITY_NAMES[key], mob.id);
  }
});

test("デバッグ解放で全種登録され、既存の記録は残る", () => {
  for (const mob of MOBS) {
    assert.ok(mob.maxHp > 0, mob.id);
  }
  const progress = emptyProgress();
  progress.seen["minecraft:zombie"] = 2;
  progress.kills["minecraft:zombie"] = 5;
  progress.maxHp["minecraft:zombie"] = 20;
  const newly = unlockAllMobs(progress, 10);
  assert.equal(newly, 47);
  assert.equal(seenCount(progress), 48);
  assert.equal(progress.seen["minecraft:zombie"], 2);
  assert.equal(progress.kills["minecraft:zombie"], 5);
  assert.equal(progress.seen["minecraft:creeper"], 10);
  assert.equal(progress.maxHp["minecraft:creeper"], 20);
  assert.equal(progress.kills["minecraft:creeper"], 0);
  assert.equal(isComplete(seenCount(progress), MOBS.length), true);
});

test("分類ごとの件数", () => {
  assert.equal(mobsInCategory("boss").length, 4);
  assert.equal(mobsInCategory("hostile").length, 18);
  assert.equal(mobsInCategory("neutral").length, 9);
  assert.equal(mobsInCategory("passive").length, 17);
});

test("ロケール判定", () => {
  assert.equal(langFromLocale("ja_JP"), "ja");
  assert.equal(langFromLocale("en_US"), "en");
  assert.equal(langFromLocale(undefined), "en");
});

test("保存データを安全に読み込む", () => {
  const empty = normalizeProgress(undefined);
  assert.deepEqual(empty, emptyProgress());

  assert.deepEqual(normalizeProgress("not json"), emptyProgress());

  const parsed = normalizeProgress(
    JSON.stringify({
      seen: { "minecraft:zombie": 3 },
      kills: { "minecraft:zombie": 7 },
      maxHp: { "minecraft:zombie": 20 },
    })
  );
  assert.equal(parsed.seen["minecraft:zombie"], 3);
  assert.equal(parsed.kills["minecraft:zombie"], 7);
  assert.equal(parsed.maxHp["minecraft:zombie"], 20);

  const dirty = normalizeProgress(
    JSON.stringify({ seen: { a: "bad", b: 2 }, kills: [], maxHp: null })
  );
  assert.equal(dirty.seen.a, undefined);
  assert.equal(dirty.seen.b, 2);
  assert.deepEqual(dirty.kills, {});
});

test("発見数と記録の取得", () => {
  const progress = emptyProgress();
  progress.seen["minecraft:zombie"] = 4;
  progress.kills["minecraft:zombie"] = 9;
  progress.maxHp["minecraft:zombie"] = 20;
  assert.equal(seenCount(progress), 1);
  assert.equal(categorySeenCount(progress, "hostile"), 1);
  assert.equal(categorySeenCount(progress, "boss"), 0);
  assert.deepEqual(getMobRecord(progress, "minecraft:zombie"), {
    firstDay: 4,
    kills: 9,
    maxHp: 20,
  });
  assert.equal(getMobRecord(progress, "minecraft:creeper"), undefined);
});

test("進捗バーとHPバーの表示", () => {
  const emptyBar = formatProgressBar(0, 10);
  assert.match(emptyBar, /§8░{10}$/);
  const half = formatProgressBar(0.5, 10);
  assert.match(half, /§a█{5}§8░{5}/);
  const full = formatProgressBar(1, 10);
  assert.match(full, /§6█{10}/);
  assert.equal(formatProgressBar(-1, 8), "§c§8░░░░░░░░");

  assert.match(formatHpBar(20, 20, 8), /§a█{8}/);
  assert.match(formatHpBar(8, 20, 8), /§e█{3}§8░{5}/);
  assert.match(formatHpBar(1, 20, 8), /§c█{0,1}/);
});

test("未発見の詳細は名前と説明を隠す", () => {
  const zombie = MOB_BY_ID.get("minecraft:zombie");
  assert.ok(zombie);
  const locked = formatDetailBody("ja", zombie, undefined);
  assert.match(locked, /？？？/);
  assert.equal(locked.includes("ゾンビ"), false);
  assert.equal(locked.includes(zombie.desc.ja), false);

  const unlocked = formatDetailBody("ja", zombie, {
    firstDay: 2,
    kills: 5,
    maxHp: 20,
  });
  assert.match(unlocked, /Zombie/);
  assert.match(unlocked, /最大HP/);
  assert.match(unlocked, /20/);
  assert.match(unlocked, /討伐数/);
  assert.match(unlocked, /5/);
  assert.match(unlocked, /2日目/);
  assert.match(unlocked, /Zombie/);
});

test("HUDの表示", () => {
  const zombie = MOB_BY_ID.get("minecraft:zombie");
  assert.ok(zombie);
  const idle = formatIdleHud("ja", 3, 48);
  assert.match(idle, /魔物図鑑/);
  assert.match(idle, /3/);
  assert.match(idle, /48/);

  const targetNew = formatTargetHud("ja", zombie, 14, 20, false);
  assert.match(targetNew, /ゾンビ/);
  assert.match(targetNew, /No\.005/);
  assert.match(targetNew, /14/);
  assert.match(targetNew, /未登録/);

  const targetKnown = formatTargetHud("en", zombie, 20, 20, true);
  assert.match(targetKnown, /Zombie/);
  assert.match(targetKnown, /Registered/);
  assert.match(targetKnown, /HP/);
});

test("スキャンメッセージと分類本文", () => {
  const zombie = MOB_BY_ID.get("minecraft:zombie");
  assert.ok(zombie);
  assert.match(formatScanMessage("ja", zombie, true, 5, 48, 20, 20), /新発見/);
  assert.match(
    formatScanMessage("ja", zombie, false, 5, 48, 20, 20),
    /登録済み/
  );
  assert.match(formatScanMessage("en", zombie, true, 5, 48, 20, 20), /New entry/);

  const hostile = getCategory("hostile");
  const body = formatCategoryBody("en", hostile, 2, 18);
  assert.match(body, /Found/);
  assert.match(body, /2/);
  assert.match(body, /18/);
});

test("ページ送り", () => {
  const hostile = mobsInCategory("hostile");
  assert.equal(PAGE_SIZE, 12);
  const first = pageItems(hostile, 0);
  assert.equal(first.pages, 2);
  assert.equal(first.items.length, 12);
  const second = pageItems(hostile, 1);
  assert.equal(second.items.length, 6);
  assert.equal(second.page, 1);
  const clamped = pageItems(hostile, 99);
  assert.equal(clamped.page, 1);
  assert.equal(pageItems([], 5).page, 0);
});

test("コンプリート判定", () => {
  assert.equal(isComplete(48, 48), true);
  assert.equal(isComplete(47, 48), false);
  assert.equal(isComplete(0, 0), false);
});
