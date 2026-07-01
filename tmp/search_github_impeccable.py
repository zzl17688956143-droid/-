import json
import sys
import urllib.parse
import urllib.request

try:
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
except Exception:
    pass

queries = [
    'impeccable in:name',
    'impeccable skill',
    'impeccable-skill',
    'impeccable SKILL.md',
    'impeccable agent skill',
    'impeccable claude skill',
]

for query in queries:
    url = (
        "https://api.github.com/search/repositories?"
        + urllib.parse.urlencode({"q": query, "sort": "stars", "order": "desc", "per_page": 10})
    )
    print(f"\n## {query}")
    try:
        data = json.load(urllib.request.urlopen(url, timeout=20))
    except Exception as exc:
        print(f"ERROR: {exc}")
        continue

    for index, item in enumerate(data.get("items", []), 1):
        description = (item.get("description") or "").replace("\n", " ")
        print(
            f"{index}. {item['full_name']} | stars={item['stargazers_count']} | "
            f"updated={item['updated_at']} | {description}"
        )

print("\n## exact repo checks")
for full_name in ["pbakaus/impeccable", "peterhadorn/webdesign-agency-skills", "h3nryprod01/design-taste"]:
    try:
        data = json.load(urllib.request.urlopen(f"https://api.github.com/repos/{full_name}", timeout=20))
        print(
            f"{data['full_name']} | stars={data['stargazers_count']} | forks={data['forks_count']} | "
            f"updated={data['updated_at']} | {data.get('description')}"
        )
    except Exception as exc:
        print(f"{full_name} | ERROR: {exc}")
