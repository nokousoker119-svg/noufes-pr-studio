/**
 * 12/15 短下肢装具インタビュー参加者4名へのお礼メールを、
 * リンクが書き換わらない形で Gmail の下書きに作り直すスクリプト。
 *
 * 使い方
 * 1. https://script.google.com/ で「新しいプロジェクト」
 * 2. このファイルの中身を貼り付けて保存
 * 3. 関数「createThanksDrafts」を選んで「実行」→ 権限を許可
 * 4. Gmail の下書きフォルダに4通できる（Claude が作った古い下書き4通は自動で削除）
 */

var KTE_URL = 'https://docs.google.com/forms/d/e/1FAIpQLSek_MOuCl4u4ULPbHerr02nto2JOIfJRovRkxXrtD3LnVkKbA/viewform';
var FROM = 'info@noufes.com';
var FROM_NAME = '一社）脳フェス実行委員会事務局';
var SUBJECT = '【Knock the Egg】本日はありがとうございました（短下肢装具インタビュー）';

// Claude が Gmail 連携で作った下書き（リンクが書き換わっているもの）
var OLD_DRAFT_IDS = [
  'r-5185345161195213735', // 野田さん
  'r-5346023945962453160', // 勝本さん
  'r6769357900154023912',  // 堀中さん
  'r3705312723529930020'   // 高瀬さん
];

var PEOPLE = [
  {
    to: 'someinosatosakura@gmail.com',
    name: '野田怜志さん',
    thanks: [
      '今お使いの装具と靴を持ってきていただいたおかげで、作る側のみなさんが実物を見ながらお話を聞くことができました。',
      '野田さんが日々感じていることを、そのまま言葉にしていただけたことが、何よりの手がかりになったと思います。',
      'お疲れのところ、ありがとうございました。'
    ],
    taxi: false,
    closing: '今日は寒い中、本当にありがとうございました。'
  },
  {
    to: 'pianon88@gmail.com',
    name: '勝本典子さん',
    thanks: [
      '車椅子と装具を使い分けている勝本さんならではのお話は、作る側のみなさんにとって、ほかでは聞けない大切な手がかりになったと思います。',
      '寒い中お越しいただき、ありがとうございました。'
    ],
    taxi: true,
    closing: '今日は本当にありがとうございました。'
  },
  {
    to: 'yencocokoocha@gmail.com',
    name: '堀中貴子さん',
    thanks: [
      'オルトップを持ってきていただいたおかげで、「なぜ使わなくなったのか」を、作る側のみなさんが実物を前にして聞くことができました。',
      'これは、なかなか得られない貴重な手がかりです。',
      '寒い中お越しいただき、ありがとうございました。'
    ],
    taxi: false,
    closing: '今日は本当にありがとうございました。'
  },
  {
    to: 'o_1.z-6.dd@rakumail.jp',
    name: '高瀬大輝さん',
    thanks: [
      '平日の昼間にもかかわらずお時間をつくっていただき、感謝しています。',
      '高瀬さんが日々感じていることを、そのまま言葉にしていただけたことが、作る側のみなさんにとって何よりの手がかりになったと思います。'
    ],
    taxi: false,
    closing: '今日は本当にありがとうございました。'
  }
];

function buildBody_(p) {
  var lines = [];
  lines.push(p.name, '');
  lines.push('こんにちは。Knock the Egg の小林です。');
  lines.push('本日は、短下肢装具インタビューにご参加いただき、本当にありがとうございました。', '');
  lines = lines.concat(p.thanks);
  lines.push('');
  lines.push('■謝礼と交通費について');
  lines.push('謝礼10,000円と交通費（実費）は、後日、ぼこでこから銀行振込でお支払いします。');
  lines.push('お手数ですが、このメールへの返信で、次の内容を教えてください。');
  lines.push('・金融機関名');
  lines.push('・支店名（支店番号がわかれば）');
  lines.push('・口座の種類（普通／当座）');
  lines.push('・口座番号');
  lines.push('・口座名義（カタカナ）');
  lines.push('・当日の交通費（往復の合計金額と、利用した区間）');
  if (p.taxi) {
    lines.push('・タクシーを使ったかどうか');
    lines.push('タクシーを使われた場合は、領収書の写真もあわせて送ってください。');
  }
  lines.push('いただいた口座情報は、お振り込みのためだけに使い、企業にはお渡ししません。', '');
  lines.push('■ひとつお願いです（もしよろしければ）');
  lines.push('SNSをお使いでしたら、「Knock the Eggで、装具の開発インタビューに行ってきました」というような形で、下のリンクと一緒に投稿していただけるととても嬉しいです。');
  lines.push('当事者の声が企業の開発に届く場があることを、まだ知らない仲間にも伝えたいと思っています。', '');
  lines.push('▼ Knock the Egg（登録フォーム）');
  lines.push(KTE_URL, '');
  lines.push('・企業名と、インタビューで話した具体的な内容は出さないでください');
  lines.push('・もちろん、無理のない範囲で大丈夫です', '');
  lines.push(p.closing);
  lines.push('お気をつけてお帰りください。', '');
  lines.push('NPO法人ぼこでこ（Knock the Egg）');
  lines.push('小林純也');
  lines.push('TEL：090-2915-5484');
  return lines.join('\n');
}

function toHtml_(text) {
  var esc = text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  esc = esc.split(KTE_URL).join('<a href="' + KTE_URL + '">' + KTE_URL + '</a>');
  return '<div>' + esc.replace(/\n/g, '<br>') + '</div>';
}

function createThanksDrafts() {
  // 古い下書きを削除
  OLD_DRAFT_IDS.forEach(function (id) {
    try { GmailApp.getDraft(id).deleteDraft(); Logger.log('削除: ' + id); }
    catch (e) { Logger.log('見つからず（削除済みの可能性）: ' + id); }
  });

  // 新しい下書きを作成
  PEOPLE.forEach(function (p) {
    var body = buildBody_(p);
    GmailApp.createDraft(p.to, SUBJECT, body, {
      htmlBody: toHtml_(body),
      from: FROM,
      name: FROM_NAME
    });
    Logger.log('作成: ' + p.name + ' <' + p.to + '>');
  });
  Logger.log('完了。Gmail の下書きを確認してください。');
}
