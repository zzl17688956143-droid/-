import base64
import json
import sys
import urllib.request

try:
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
except Exception:
    pass

repo = "pbakaus/impeccable"


def load_json(url):
    return json.load(urllib.request.urlopen(url, timeout=20))


print("## repo")
meta = load_json(f"https://api.github.com/repos/{repo}")
print(f"{meta['full_name']} | stars={meta['stargazers_count']} | forks={meta['forks_count']}")
print(meta.get("description") or "")

print("\n## root")
root = load_json(f"https://api.github.com/repos/{repo}/contents")
for item in root:
    print(f"{item['type']} {item['name']}")

print("\n## readme excerpt")
readme = load_json(f"https://api.github.com/repos/{repo}/readme")
text = base64.b64decode(readme["content"]).decode("utf-8", errors="replace")
print(text[:6000])

for path in [".codex", ".agents", "skill", "docs"]:
    print(f"\n## {path}")
    try:
        items = load_json(f"https://api.github.com/repos/{repo}/contents/{path}")
        for item in items:
            print(f"{item['type']} {item['path']}")
    except Exception as exc:
        print(f"ERROR: {exc}")
