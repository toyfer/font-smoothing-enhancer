# Font Smoothing Enhancer Pro

Chrome / Edge 向けのフォント表示調整拡張機能です。Windows 環境を主な対象とし、Webページのフォント置換や文字の描画調整を行います。

## Features

- IBM Plex Sans JP、Noto Sans JP、Inter、BIZ UDPGothic を拡張機能内に同梱
- Meiryo、Yu Gothic UI などのシステムフォントを選択可能
- フォントウェイト、文字間隔、描画補正などの調整
- サイト単位の除外設定
- フォントファイルをローカルに同梱し、外部フォントCDNへの依存を低減
- PDFビューアを対象外にする設定

## Installation (Developer mode)

1. このリポジトリを ZIP でダウンロードするか、`git clone` します。
2. Chrome / Edge の拡張機能管理画面を開きます。
3. 「デベロッパーモード」を有効にします。
4. 「パッケージ化されていない拡張機能を読み込む」から、このフォルダーを選択します。

## Permissions

- `storage`: 設定の保存
- `fontSettings`: ブラウザーのフォント設定との連携
- HTTP / HTTPS / file URL: 対象ページでのフォント表示調整

## Bundled font licenses

同梱フォントはそれぞれの配布元の SIL Open Font License 1.1 に基づきます。ライセンス本文は `licenses/` 以下に収録しています。

| Font | License |
|---|---|
| IBM Plex Sans JP | SIL Open Font License 1.1 |
| Noto Sans JP | SIL Open Font License 1.1 |
| Inter | SIL Open Font License 1.1 |
| BIZ UDPGothic | SIL Open Font License 1.1 |

各フォントの著作権表示・Reserved Font Name 等の条件については、対応する `licenses/<Font>/OFL.txt` を参照してください。

## Source code license

拡張機能本体のソースコードについては、現時点で個別のライセンスを設定していません。再配布・改変条件は権利者の明示を確認してください。
