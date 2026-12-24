#!/usr/bin/env python3
"""Shadow guest Mine visual review. No screenshots = NOT VERIFIED.

Requires Pillow, installed only in isolated GitHub Actions virtualenv.
Does not connect to Web/Backend, alter source files or publish OTA.
"""
import argparse
import json
from pathlib import Path
from PIL import Image, ImageChops, ImageEnhance, ImageStat

SIZES = ((390, 844), (430, 844))


def compare(web_path, native_path, out_dir, width, height):
    if not native_path.is_file():
        return {'width': width, 'status': 'awaiting_native_screenshot', 'expected': f'{width}x{height}'}
    if not web_path.is_file():
        return {'width': width, 'status': 'invalid_web_capture'}
    with Image.open(web_path) as w, Image.open(native_path) as n:
        if w.format != 'PNG' or n.format != 'PNG':
            return {'width': width, 'status': 'invalid_image_format', 'expected': 'PNG'}
        if w.size != (width, height) or n.size != (width, height):
            return {'width': width, 'status': 'dimension_mismatch', 'web': list(w.size), 'native': list(n.size), 'expected': [width, height]}
        web, native = w.convert('RGB'), n.convert('RGB')
        delta = ImageChops.difference(web, native)
        mean_delta = sum(ImageStat.Stat(delta).mean) / 3
        # Threshold is an attention heuristic, not a pass/fail identity guarantee.
        pixel = delta.load()
        changed = sum(1 for y in range(height) for x in range(width) if max(pixel[x, y]) > 24)
        ratio = changed / (width * height)
        side = Image.new('RGB', (width * 2, height), (255, 255, 255))
        side.paste(web, (0, 0)); side.paste(native, (width, 0))
        side.save(out_dir / f'mine-{width}-side-by-side.png', optimize=True)
        ImageEnhance.Contrast(delta).enhance(3).save(out_dir / f'mine-{width}-difference.png', optimize=True)
        return {'width': width, 'status': 'manual_review_required', 'changedPixelFraction': round(ratio, 5), 'meanChannelDifference': round(mean_delta, 3), 'meaning': 'Numbers describe pixel differences only, not feature or UX parity'}


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--web-dir', required=True)
    parser.add_argument('--native-dir', required=True)
    parser.add_argument('--out-dir', required=True)
    parser.add_argument('--self-test', action='store_true')
    args = parser.parse_args()
    if args.self_test:
        from tempfile import TemporaryDirectory
        with TemporaryDirectory() as td:
            root = Path(td)
            Image.new('RGB', (390, 844), (255, 255, 255)).save(root / 'web.png')
            Image.new('RGB', (390, 844), (255, 255, 255)).save(root / 'native.png')
            result = compare(root / 'web.png', root / 'native.png', root, 390, 844)
            assert result['status'] == 'manual_review_required' and result['changedPixelFraction'] == 0
            Image.new('RGB', (390, 844), (0, 0, 0)).save(root / 'native.png')
            assert compare(root / 'web.png', root / 'native.png', root, 390, 844)['changedPixelFraction'] == 1
        print('PASS visual comparator self-test')
        return
    out = Path(args.out_dir); out.mkdir(parents=True, exist_ok=True)
    results = [compare(Path(args.web_dir) / f'mine-{w}-viewport.png', Path(args.native_dir) / f'mine-{w}.png', out, w, h) for w, h in SIZES]
    all_present = all(r['status'] == 'manual_review_required' for r in results)
    status = 'manual_review_required' if all_present else 'not_verified_missing_or_invalid_native_capture'
    result = {'schemaVersion': 1, 'screen': 'Mine guest', 'fixture': 'guest / English / light / 844px viewport', 'visualParityVerified': False, 'status': status, 'results': results}
    (out / 'visual-report.json').write_text(json.dumps(result, indent=2), encoding='utf-8')
    lines = ['# Shadow Mine Guest Visual Audit', '', f'**Status: {status}**', '', '| Width | Screenshot status | Changed pixels | Mean RGB channel difference |', '|---|---|---:|---:|']
    for r in results:
        lines.append(f"| {r['width']} | {r['status']} | {r.get('changedPixelFraction', '—')} | {r.get('meanChannelDifference', '—')} |")
    lines += ['', '**Important:** No visual parity is certified by a successful workflow. An Android/iOS reviewer must inspect the images, safe areas, fonts, interactions and authenticated screens separately.', '', 'Provide only clean **guest** native screenshots with no account information or private user data. Both native screenshots must be cropped to the exact viewport dimensions. Do not scale or stretch images.', '']
    (out / 'VISUAL_REPORT.md').write_text('\n'.join(lines), encoding='utf-8')
    print('Visual audit:', status)
    for r in results:
        print(r['width'], r['status'], r.get('changedPixelFraction', ''))


if __name__ == '__main__':
    main()
