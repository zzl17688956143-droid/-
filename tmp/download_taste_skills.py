import base64
import json
import pathlib
import urllib.request

ROOT = pathlib.Path("tmp/taste_skills_local")
REPO = "Leonxlnx/taste-skill"
PATHS = ["skills/gpt-tasteskill", "skills/taste-skill"]


def api(path):
    return f"https://api.github.com/repos/{REPO}/contents/{path}"


def download_dir(path, dest):
    dest.mkdir(parents=True, exist_ok=True)
    items = json.load(urllib.request.urlopen(api(path)))
    for item in items:
        item_dest = dest / item["name"]
        if item["type"] == "dir":
            download_dir(item["path"], item_dest)
        elif item["type"] == "file":
            data = json.load(urllib.request.urlopen(item["url"]))
            item_dest.write_bytes(base64.b64decode(data["content"]))


for path in PATHS:
    download_dir(path, ROOT / pathlib.Path(path).name)

for file_path in ROOT.rglob("*"):
    if file_path.is_file():
        print(file_path)
