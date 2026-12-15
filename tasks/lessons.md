# Lessons

## 2026-12-15 Berry 装具インタビュー後のお礼対応
- 謝礼の振込先・交通費は、参加者に新しいフォームを作らず「メールへの返信」で集める。少人数の個別連絡では手間を増やさない。
- 「Knock the Egg」のリンクは自分で過去メールから探す。ユーザーに聞く前にアーカイブを検索する。
  - Knock the Egg 登録フォーム: https://docs.google.com/forms/d/e/1FAIpQLSek_MOuCl4u4ULPbHerr02nto2JOIfJRovRkxXrtD3LnVkKbA/viewform
  - KNOCK（https://knock.bokodeko.or.jp/）は別もの。混同しない。
- 音声入力の誤変換に注意：「単下肢装具」→短下肢装具、「ノックザック」→Knock the Egg、「候補」→投稿、「Google Home」→Googleフォーム、「下が保存」→下書き保存。
- 人名・会社名（例：「ベリー」）が出たら、まずカレンダーとメールで文脈を確認してから答える。
- Gmailコネクタ（create_draft / update_draft）は、本文中のURLをすべて https://www.google.com/url?q=...&ust=... に書き換えて保存する（http無し・HTMLのaタグでも同じ）。期限付きで「リダイレクトの警告」が出る原因。
  - send_message でも同じ（2026-12-15 自分あてテストで確認）。HTML文字参照でも回避不可。
  - 対策：リンク入りのメールは Google Apps Script（GmailApp.createDraft）で下書きを作る。以前うまくいったのもこの経路。プレースホルダで済ませてユーザーに手作業を返さない。
  - 下書きを作ったら必ず get_draft でURLを確認してから報告する。
