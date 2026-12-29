# Monster Scope

![Monster Scope icon](art/pack_icon_512.png)

Monster Scope is a monster bestiary add-on for Minecraft Bedrock Edition (v0.1.0).
**Aim at a mob and scan it** to see its name, HP bar, and category on the HUD; the first scan registers it in your bestiary. Collect all 48 species to complete your own monster encyclopedia.

## What it adds

| Element | Description |
| --- | --- |
| Monster Scope | Reusable item that scans mobs and registers them in the bestiary |
| Target HUD | Shows the aimed mob's name, HP bar, bestiary number, and registration status |
| Lock-on particles | A scanner reticle particle appears on the aimed mob (amber = new, cyan = registered) |
| Bestiary UI | Styled menu with categories, progress bars, detail pages, and a scan guide |
| Discovery effects | Title, sound, and spark particles when a new entry is registered |
| Records | Tracks the observed max HP and defeat count of each registered mob |

## Included mobs (48 species)

| Category | Count | Examples |
| --- | --- | --- |
| Boss | 4 | Ender Dragon, Wither, Warden, Elder Guardian |
| Hostile | 18 | Zombie, Skeleton, Creeper, Blaze, Guardian, etc. |
| Neutral | 9 | Iron Golem, Wolf, Bee, Piglin, etc. |
| Passive | 17 | Pig, Cow, Cat, Allay, Sniffer, Camel, etc. |

## How to use

1. On your first join, you start with **one Monster Scope** in your inventory (no duplicate if you already have one). You can craft another if you lose it.
2. Hold the scope in your hotbar.
3. Aim at a mob (up to 24 blocks).
   - The HUD shows its name, HP bar, and bestiary number.
   - New mobs have an amber scanner reticle; registered mobs have a cyan one.
4. **Use** the scope (right-click / use button) to scan.
   - The first scan registers the mob and shows a title with a discovery sound.
   - Registered mobs are marked as "Registered".
5. **Sneak + use** opens the bestiary menu.
   - Pick a category (Boss / Hostile / Neutral / Passive) to browse entries.
   - Undiscovered mobs appear as "???".
   - Select a discovered mob to see its other-language name, description, max HP, defeat count, and first-seen day.
6. Choose "Scan Guide" in the bestiary menu for a quick controls refresher.

### Recipe

```text
 G
SBS
 G
```

- `G` = Gold Ingot
- `S` = Spyglass
- `B` = Book

### Commands

| Command | Description |
| --- | --- |
| `/monster_scope:dex` | Open the bestiary |
| `/monster_scope:scan` | Scan the mob you are aiming at |
| `/monster_scope:unlock_all` | **Debug**: unlock all 48 bestiary entries for yourself (keeps existing defeat counts, etc.) |

### UI style

- Unified dark navy / gold / purple palette
- Custom pixel-art icons for each category
- Progress bar whose color changes with completion
- Pagination (12 entries per page)
- Undiscovered entries are locked; discovered entries show HP and defeat count

## Localization

HUD, chat, titles, the bestiary menu, and descriptions automatically follow the player's client language (Japanese / English).

## Requirements

- Minecraft Bedrock **1.26.70+**
- Stable Script API `@minecraft/server` 2.12.0 / `@minecraft/server-ui` 2.4.0
- No experimental features required
- All players need the same add-on (BP/RP) in the world/server

## Build and test

```sh
npm install
npm run build      # .mcaddon / .mcpack in dist/
npm run typecheck
npm test           # logic unit tests
npm run test:bds   # BDS load / JSON / particle / command check
```

Generate art:

```sh
python3 scripts/gen-art.py
```

This creates the pack icon, share thumbnail (`mcpedl_thumbnail_720x340.png`), and the RP item, UI icon, and particle textures.

## Project layout

- `src/main.ts` — scanning, HUD, bestiary menu, commands, progress storage
- `src/logic.ts` — formatting, progress calculation, pagination
- `src/dex_data.ts` — 48 mob entries (category, description, icon)
- `src/entity_names.ts` — vanilla language-file mob names (Japanese / English)
- `packs/BP/` — item, recipe, scripts
- `packs/RP/` — item texture, UI icons, particles, language files
- `scripts/gen-art.py` — pixel-art generator
- `scripts/test-bds.sh` — BDS integration test
- `test/logic.test.ts` — logic unit tests

## Notes

- Bestiary progress is saved per player.
- Only the 48 tracked mobs can be scanned (villagers, wandering traders, armor stands, etc. are excluded).
- The bestiary UI uses `server-ui` forms, so it follows the vanilla UI theme.
- Defeat counts are recorded when the player directly kills the mob.
- Max HP is the value observed at scan time.
- `/monster_scope:unlock_all` is a debug command. It only unlocks the runner's own bestiary and does not affect other players.
