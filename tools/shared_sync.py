#!/usr/bin/env python3
"""Keep shared/ in step with bubu-train, the game it was copied from.

Everything in shared/ is an exact copy of the same file in bubu-train, at
the commit written in shared/upstream.json. Nothing in shared/ is edited
here: code that only this game needs lives outside shared/ (in hike/ and
the hike folders). So when the shared code moves to a repository of its
own, shared/ can simply be replaced by it.

This script compares every listed file three ways: the copy here, the file
in bubu-train at the recorded commit, and the file in bubu-train now. It
also checks that every relative import in shared/ points to a file that
exists (a copied module whose dependency was not copied would break).

Usage:
    python3 tools/shared_sync.py            # report (same as "check")
    python3 tools/shared_sync.py check
    python3 tools/shared_sync.py pull       # copy the files changed only in bubu-train,
                                            # then record bubu-train's current commit
    python3 tools/shared_sync.py add PATH…  # copy more files from bubu-train (e.g. a mission)

Exit status of "check": 0 when everything is in step, 1 otherwise.
"""

import json
import pathlib
import re
import shutil
import subprocess
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
MANIFEST = ROOT / 'shared' / 'upstream.json'
IMPORT = re.compile(r"""from\s+['"](\.[^'"]+)['"]""")


def load():
    """The manifest, and the path of the bubu-train clone."""
    data = json.loads(MANIFEST.read_text(encoding='utf-8'))
    return data, (ROOT / data['path']).resolve()


def save(data):
    MANIFEST.write_text(json.dumps(data, indent=2, ensure_ascii=False) + '\n', encoding='utf-8')


def git(source, *args):
    """Runs git in the bubu-train clone; returns its output as bytes (None on error)."""
    result = subprocess.run(['git', '-C', str(source), *args], capture_output=True)
    return result.stdout if result.returncode == 0 else None


def read(path):
    return path.read_bytes() if path.is_file() else None


def state(data, source, name):
    """How a file stands: 'same', 'upstream' (changed only in bubu-train),
    'local' (changed here: must go to bubu-train first), 'both' or 'gone'."""
    here = read(ROOT / name)
    base = git(source, 'show', f"{data['commit']}:{name}")
    now = read(source / name)
    if now is None:
        return 'gone'
    changed_here = here != base
    changed_there = now != base
    if changed_here and changed_there:
        return 'same' if here == now else 'both'
    if changed_here:
        return 'local'
    return 'upstream' if changed_there else 'same'


def broken_imports():
    """Relative imports in shared/ that point to a missing file."""
    missing = []
    for js in sorted((ROOT / 'shared').rglob('*.js')):
        for target in IMPORT.findall(js.read_text(encoding='utf-8')):
            if not (js.parent / target).resolve().is_file():
                missing.append(f'{js.relative_to(ROOT)} -> {target}')
    return missing


def unlisted(data):
    """Files in shared/ that are not copies from bubu-train (they belong elsewhere)."""
    listed = set(data['files'])
    return sorted(str(p.relative_to(ROOT)) for p in (ROOT / 'shared').rglob('*')
                  if p.is_file() and p != MANIFEST and str(p.relative_to(ROOT)) not in listed)


def check():
    data, source = load()
    if git(source, 'rev-parse', 'HEAD') is None:
        print(f'bubu-train not found at {source}')
        return 1
    head = git(source, 'rev-parse', 'HEAD').decode().strip()
    print(f"shared/ copied from {data['source']} at {data['commit'][:7]} (bubu-train is now at {head[:7]})")
    groups = {}
    for name in data['files']:
        groups.setdefault(state(data, source, name), []).append(name)
    titles = {
        'upstream': 'changed in bubu-train (run "pull" to take them)',
        'local': 'changed here (move the change to bubu-train, then pull)',
        'both': 'changed on both sides (merge by hand)',
        'gone': 'no longer in bubu-train',
    }
    for key, title in titles.items():
        if groups.get(key):
            print(f'\n{title}:')
            for name in groups[key]:
                print(f'  {name}')
    extra = unlisted(data)
    if extra:
        print('\nin shared/ but not copied from bubu-train (move them out of shared/):')
        for name in extra:
            print(f'  {name}')
    missing = broken_imports()
    if missing:
        print('\nimports that point to a missing file (copy the dependency with "add"):')
        for line in missing:
            print(f'  {line}')
    same = len(groups.get('same', []))
    print(f"\n{same} of {len(data['files'])} files identical to bubu-train.")
    return 0 if same == len(data['files']) and not extra and not missing and head == data['commit'] else 1


def pull():
    data, source = load()
    states = {name: state(data, source, name) for name in data['files']}
    blocked = [n for n, s in states.items() if s in ('local', 'both', 'gone')]
    for name, s in states.items():
        if s == 'upstream':
            shutil.copy2(source / name, ROOT / name)
            print(f'updated {name}')
    if blocked:
        print('\nnot updated, look at them by hand:')
        for name in blocked:
            print(f'  {name} ({states[name]})')
        return 1
    data['commit'] = git(source, 'rev-parse', 'HEAD').decode().strip()
    save(data)
    print(f"\nshared/ now matches bubu-train at {data['commit'][:7]}; commit the change.")
    return 0


def add(names):
    data, source = load()
    for name in names:
        name = name.strip('/')
        if not (source / name).is_file():
            print(f'not in bubu-train: {name}')
            return 1
        if state(data, source, name) not in ('same', 'gone') and (ROOT / name).exists():
            print(f'already here and different: {name}')
            return 1
        (ROOT / name).parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(source / name, ROOT / name)
        if name not in data['files']:
            data['files'] = sorted(data['files'] + [name])
        print(f'copied {name}')
    save(data)
    missing = broken_imports()
    if missing:
        print('\nits imports need more files:')
        for line in missing:
            print(f'  {line}')
    return 0


def main():
    command = sys.argv[1] if len(sys.argv) > 1 else 'check'
    if command == 'check':
        return check()
    if command == 'pull':
        return pull()
    if command == 'add' and len(sys.argv) > 2:
        return add(sys.argv[2:])
    print(__doc__)
    return 2


if __name__ == '__main__':
    sys.exit(main())
