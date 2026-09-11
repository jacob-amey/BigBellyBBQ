"""Build reviewable source/deployment ZIPs without dependencies, secrets or local data."""
from pathlib import Path
import hashlib
import json
import zipfile

root = Path(__file__).resolve().parents[1]
out = root.parent
excluded = {'test-results', 'playwright-report', '.git', 'node_modules', 'vendor', 'dist', '.build', '.DS_Store', '__pycache__', '.env', 'config.local.php'}

def safe_source(path):
    rel = path.relative_to(root)
    if any(part in excluded for part in rel.parts):
        return False
    if path.name.startswith('.env.') and path.name != '.env.example':
        return False
    return path.suffix not in {'.log', '.pem', '.key', '.sqlite', '.db', '.zip'} and not path.is_symlink()

source = sorted(p for p in root.rglob('*') if p.is_file() and safe_source(p))
deploy = sorted(p for p in (root / 'dist').rglob('*') if p.is_file() and '.DS_Store' not in p.parts)
assert (root / 'dist/portal-api.php').is_file()
assert (root / 'dist/.htaccess').is_file()
reports = []
for name, files, base, prefix in [
    ('big-belly-bbq-source.zip', source, root, 'big-belly-bbq/'),
    ('big-belly-bbq-hostinger.zip', deploy, root / 'dist', ''),
]:
    archive = out / name
    with zipfile.ZipFile(archive, 'w', zipfile.ZIP_DEFLATED, compresslevel=6) as z:
        for path in files:
            z.write(path, prefix + path.relative_to(base).as_posix())
    with zipfile.ZipFile(archive) as z:
        assert z.testzip() is None
        names = z.namelist()
        assert not any('/node_modules/' in n or '/vendor/' in n or '/.git/' in n for n in names)
        assert not any(n.endswith(('/config.php', '/.env', '.eml')) for n in names)
        if not prefix:
            assert {'index.html', '.htaccess', 'portal.html', 'portal-api.php', 'portal.js', 'portal.css', '_server/.htaccess'} <= set(names)
            assert not any(n.startswith(('tests/', 'scripts/', 'database/', 'docs/')) for n in names)
    reports.append({'archive': name, 'files': len(files), 'bytes': archive.stat().st_size,
                    'sha256': hashlib.sha256(archive.read_bytes()).hexdigest(), 'contents': names})
(out / 'package-manifest.json').write_text(json.dumps(reports, indent=2) + '\n')
print('\n'.join(f"Verified {r['archive']}: {r['files']} files, {r['bytes']:,} bytes" for r in reports))
