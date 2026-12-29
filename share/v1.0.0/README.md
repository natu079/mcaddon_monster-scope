# Monster Scope v1.0.0 共有用キット

Minecraft のアドオン共有サイトにアップロードするための一式です。

## ファイル

- `monster-scope_v1.0.0.mcaddon` — これをアップロードするのが基本
- `monster-scope_v1.0.0_BP.mcpack` — BP 単体
- `monster-scope_v1.0.0_RP.mcpack` — RP 単体
- `pack_icon_512.png` — サイトのプロジェクト画像用（ドット絵アイコン）
- `mcpedl_thumbnail_720x340.png` — MCPEDL 同期用サムネイル（ギャラリーに追加してタイトルを `MCPEDL` にする）
- `description-ja.txt` / `description-en.txt` — 説明文
- `submission.md` — 公開手順とコピペ用テキスト
- `README.md` — 共有用README
- `screenshots/` — 実際にゲーム内で撮影したスクリーンショット4枚（番号順に並べる）

## スクリーンショット

1. `01-warden-scan.jpg` — ウォーデンに照準を合わせたスキャンHUD（登録済み・HPバー・スキャン枠）
2. `02-bestiary-home.jpg` — 図鑑トップ（全48種コンプリート表示と分類メニュー）
3. `03-categories.jpg` — 4分類とスキャンガイドのメニュー
4. `04-boss-entries.jpg` — ボス分類の一覧（エンダードラゴン、ウィザー、ウォーデン、エルダーガーディアン）

## バージョン

- 公開版: **v1.0.0**
- GitHub Releases / CurseForge / MCPEDL / クラフターズコロニー / AORIN のバージョンは v1.0.0

## おすすめの公開先

1. **CurseForge** — Minecraft Bedrock / Addons。MCPEDL は CurseForge から同期されます
2. **MCPEDL** — CurseForge 側で 3rd party distribution を許可し、ギャラリーにタイトル `MCPEDL` の画像を追加すると同期対象になります
3. **GitHub Releases** — `mcaddon_monster-scope` の v1.0.0 に `.mcaddon` / `.mcpack` を添付
4. **クラフターズコロニー / AORIN** — 日本語向け共有サイト
5. **公式サイト** — `site.json` を更新して `./update-site.sh monster-scope`

## ライセンス

MIT（`LICENSE`）。CurseForge の Project Distribution は **allow 3rd party distribution を有効**にしてください。
