/**
 * 【Knock the Egg】謝礼・交通費 お振込先フォームを作成するスクリプト
 * 対象：2026/12/15 短下肢装具インタビュー参加者（4名）
 *
 * 使い方
 * 1. https://script.google.com/ を開き「新しいプロジェクト」
 * 2. このファイルの中身をすべて貼り付けて保存
 * 3. 関数「createPaymentForm」を選んで「実行」→ 権限を許可
 * 4. 「実行ログ」に出る【回答用URL】を参加者に送る
 *    回答はスプレッドシート「謝礼・交通費 回答（12/15装具インタビュー）」に自動でたまります
 */
function createPaymentForm() {
  var form = FormApp.create('【Knock the Egg】謝礼・交通費のお振込先（12/15 装具インタビュー）');

  form.setDescription(
    '12月15日（火）の短下肢装具インタビューに、ご参加いただきありがとうございました。\n' +
    '謝礼10,000円と交通費（実費）をお振り込みするため、お振込先と交通費を教えてください。\n\n' +
    '・入力していただいた口座情報は、お振り込みのためだけに使い、NPO法人ぼこでこで管理します。企業には渡しません。\n' +
    '・タクシーをお使いの方は、領収書の写真を、お礼メールへの返信で送ってください。\n' +
    '・わからないところは空欄のままで大丈夫です。こちらから確認します。\n\n' +
    'NPO法人ぼこでこ（Knock the Egg）小林純也　TEL：090-2915-5484'
  );
  form.setConfirmationMessage(
    'ありがとうございました。内容を確認のうえ、ぼこでこからお振り込みします。\n' +
    'タクシーをお使いの方は、領収書の写真をメールでお送りください。'
  );
  form.setCollectEmail(false);
  form.setAllowResponseEdits(true);
  form.setShowLinkToRespondAgain(false);

  // --- ご本人 ---
  form.addSectionHeaderItem().setTitle('ご本人について');
  form.addTextItem().setTitle('お名前').setRequired(true);
  form.addTextItem().setTitle('メールアドレス（確認のご連絡用）').setRequired(true);

  // --- お振込先 ---
  form.addSectionHeaderItem()
    .setTitle('お振込先')
    .setHelpText('通帳やキャッシュカードを見ながら入力すると確実です。');
  form.addTextItem().setTitle('金融機関名').setHelpText('例：みずほ銀行、ゆうちょ銀行').setRequired(true);
  form.addTextItem().setTitle('支店名').setHelpText('ゆうちょ銀行の方は、振込用の店名（例：〇一八 店）').setRequired(true);
  form.addTextItem().setTitle('支店番号（わかれば）').setHelpText('3けたの数字');
  form.addMultipleChoiceItem().setTitle('口座の種類').setChoiceValues(['普通', '当座']).setRequired(true);
  form.addTextItem().setTitle('口座番号').setHelpText('ゆうちょ銀行の方は、振込用の口座番号（7けた）').setRequired(true);
  form.addTextItem().setTitle('口座名義（カタカナ）').setHelpText('例：ノウフェス タロウ').setRequired(true);

  // --- 交通費 ---
  form.addSectionHeaderItem().setTitle('当日の交通費（往復）');
  form.addCheckboxItem()
    .setTitle('使った交通手段')
    .setChoiceValues(['電車', 'バス', 'タクシー', '自家用車', '徒歩・自転車'])
    .showOtherOption(true)
    .setRequired(true);
  form.addParagraphTextItem()
    .setTitle('利用した区間')
    .setHelpText('例：JR 船橋駅 → 新御徒町駅（往復）')
    .setRequired(true);
  form.addTextItem()
    .setTitle('交通費の合計（往復・円）')
    .setHelpText('数字だけで入力してください。例：1240')
    .setValidation(FormApp.createTextValidation().requireNumber().build())
    .setRequired(true);
  form.addParagraphTextItem().setTitle('ご連絡・ご質問など（任意）');

  // --- 回答をスプレッドシートにためる ---
  var ss = SpreadsheetApp.create('謝礼・交通費 回答（12/15装具インタビュー）');
  form.setDestination(FormApp.DestinationType.SPREADSHEET, ss.getId());

  Logger.log('【回答用URL（参加者に送る）】 ' + form.getPublishedUrl());
  Logger.log('【フォーム編集URL】 ' + form.getEditUrl());
  Logger.log('【回答スプレッドシート】 ' + ss.getUrl());
}
