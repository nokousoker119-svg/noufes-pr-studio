"""LINE のトーク履歴（.txt）から、期間内の投稿を投稿者ごとに取り出す。

使い方:
    python3 -I report/parse_line.py トーク履歴.txt --from 2026-09-01 --to 2026-11-30
    （--from/--to を省くと、前月16日〜今月15日）

出力（標準出力・Markdown）:
    投稿者ごとに、日時つきの本文。写真・動画・スタンプは [写真] などの印と時刻だけ残す。
    写真とのひも付けは、この時刻と投稿者で行う。

対応する形式:
    日付行  2026/11/16(月) ・ 2026.11.16 月曜日
    発言行  10:23<TAB>名前<TAB>本文 ・ 午後3:21<TAB>名前<TAB>本文
    複数行の発言は "…" で囲まれ、続きの行に改行で入る
"""
import argparse
import datetime as dt
import re
import sys
from collections import defaultdict
from pathlib import Path

DATE_RE = re.compile(r"^(\d{4})[/.](\d{1,2})[/.](\d{1,2})")
MSG_RE = re.compile(r"^(午前|午後)?(\d{1,2}):(\d{2})\t([^\t]*)\t?(.*)$")
MEDIA = ("[写真]", "[動画]", "[スタンプ]", "[ファイル]", "[アルバム]", "[ノート]")


def default_period(today: dt.date):
    end = today.replace(day=15)
    if today.day < 16:  # 締め前なら前回の締め
        end = (end.replace(day=1) - dt.timedelta(days=1)).replace(day=15)
    start = (end.replace(day=1) - dt.timedelta(days=1)).replace(day=16)
    return start, end


def parse(text: str):
    msgs, day, cur = [], None, None
    for raw in text.splitlines():
        line = raw.rstrip("\r")
        m = DATE_RE.match(line)
        if m and not MSG_RE.match(line):
            day = dt.date(*map(int, m.groups()))
            cur = None
            continue
        m = MSG_RE.match(line)
        if m and day:
            ampm, h, mi, who, body = m.groups()
            h = int(h)
            if ampm == "午後" and h < 12:
                h += 12
            if ampm == "午前" and h == 12:
                h = 0
            if not who:  # システム行（参加・退出など）
                cur = None
                continue
            cur = {"at": dt.datetime.combine(day, dt.time(h, int(mi))), "who": who, "body": body}
            msgs.append(cur)
            continue
        if cur is not None:  # 複数行の続き
            cur["body"] += "\n" + line
    for m in msgs:
        b = m["body"]
        if len(b) >= 2 and b.startswith('"') and b.endswith('"'):
            b = b[1:-1].replace('""', '"')
        m["body"] = b.strip()
    return msgs


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("file")
    ap.add_argument("--from", dest="start")
    ap.add_argument("--to", dest="end")
    ap.add_argument("--min-chars", type=int, default=40, help="これより短い文字だけの発言は省く（記事以外の雑談を除くため）")
    a = ap.parse_args()

    start, end = default_period(dt.date.today())
    if a.start:
        start = dt.date.fromisoformat(a.start)
    if a.end:
        end = dt.date.fromisoformat(a.end)

    msgs = [m for m in parse(Path(a.file).read_text(encoding="utf-8-sig")) if start <= m["at"].date() <= end]
    by = defaultdict(list)
    for m in msgs:
        media = m["body"] in MEDIA
        if media or len(m["body"]) >= a.min_chars:
            by[m["who"]].append(m)

    print(f"# LINE 投稿の抜き出し（{start}〜{end}、{len(msgs)} 件中）\n")
    for who, items in by.items():
        n_media = sum(1 for m in items if m["body"] in MEDIA)
        print(f"## {who}（文章 {len(items) - n_media} 件・写真など {n_media} 件）\n")
        for m in items:
            stamp = m["at"].strftime("%m/%d %H:%M")
            if m["body"] in MEDIA:
                print(f"- {stamp} {m['body']}")
            else:
                print(f"- {stamp}\n\n{m['body']}\n")
        print()
    if not msgs:
        print("この期間の投稿は見つかりませんでした。書き出し期間と --from/--to を確認してください。", file=sys.stderr)


if __name__ == "__main__":
    main()
