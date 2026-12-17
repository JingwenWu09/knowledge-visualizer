"""Validate a teaching scene and package its offline viewer."""
import argparse
import json
import math
from pathlib import Path
import re
from urllib.parse import urlsplit


def require(ok, field):
    if not ok:
        raise ValueError('请检查 ' + field)


def strings(*s):
    return all(isinstance(x, str) and x.strip() for x in s)


def items(a, label):
    require(isinstance(a, list) and a, label)
    return a


def positive(x):
    return type(x) in (int, float) and math.isfinite(x) and x > 0


def point(p):
    return isinstance(p, list) and len(p) == 3 and all(type(x) in (float, int) and math.isfinite(x) for x in p)


def validate_flow(d):
    nodes = items(d['nodes'], 'nodes')
    for name, role, note in nodes:
        require(strings(name, role, note), '节点名、职责和解释')
    for case in items(d['cases'], 'cases'):
        require(strings(case['name'], case['result']), '情境名与结果')
        last = None
        for i, (a, b, action, obj, why) in enumerate(items(case['steps'], 'steps'), 1):
            label = case['name'] + ' 第 %d 步' % i
            require(all(type(x) is int and 1 <= x <= len(nodes) for x in (a, b)) and a != b, label + ' 节点编号')
            require(strings(action, obj, why), label + ' 动作、对象和解释')
            if d.get('continuous', True):
                require(last is None or last == a, label + ' 与上一步不连续')
            last = b


def validate_spatial(d):
    for scene in items(d['scenes'], 'scenes'):
        require(strings(scene['name'], scene['note']), '场景名与说明')
        visible = False
        for part in items(scene['parts'], 'parts'):
            require(strings(part['name'], part['note']) and re.fullmatch(r'#[\da-fA-F]{6}', part['color']), '部件名称、说明和颜色')
            for shape in items(part['shapes'], 'shapes'):
                kind, *args = shape
                if kind == 'ball':
                    ok = len(args) == 2 and point(args[0]) and positive(args[1])
                elif kind == 'rod':
                    ok = len(args) == 3 and point(args[0]) and point(args[1]) and positive(args[2])
                elif kind == 'face':
                    ok = len(args) >= 3 and all(map(point, args))
                else:
                    ok = False
                require(ok, part['name'] + ' 几何参数：' + str(shape)[:90])
            if 'anchor' in part:
                require(point(part['anchor']), 'anchor')
            require(type(part.get('shell', False)) is bool, 'shell')
            visible |= not part.get('shell', False)
        require(visible, '剖开后至少保留一个部件')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('json', type=Path)
    parser.add_argument('html', type=Path)
    args = parser.parse_args()
    require(args.html.suffix.lower() == '.html', '输出扩展名 .html')
    d = json.loads(args.json.read_text(encoding='utf-8'))
    require(strings(d['title'], d['intro'], d['question'], d['answer']), '标题、导语、思考题、答案')
    for name, url in d.get('sources', []):
        u = urlsplit(url)
        require(strings(name, url) and u.scheme in ('http', 'https') and u.netloc, '来源')
    mode = d['mode']
    require(mode in ('flow', 'spatial'), 'mode 必须为 flow 或 spatial')
    (validate_flow if mode == 'flow' else validate_spatial)(d)
    assets = Path(__file__).resolve().parents[1] / 'assets'
    html = (assets / 'viewer.html').read_text(encoding='utf-8')
    app = (assets / (mode + '.js')).read_text(encoding='utf-8')
    data = json.dumps(d, ensure_ascii=False, allow_nan=False, separators=(',', ':')).replace('<', r'\u003c')
    args.html.parent.mkdir(parents=True, exist_ok=True)
    with args.html.open('x', encoding='utf-8') as f:
        f.write(html.replace('@@APP@@', app).replace('@@DATA@@', data))
    print(args.html.resolve())


if __name__ == '__main__':
    try:
        main()
    except (OSError, ValueError, TypeError, KeyError, IndexError) as e:
        raise SystemExit('知识可视化：' + str(e))
