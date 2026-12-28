"""检查静态站点里的本地链接与资源引用是否都指向存在的文件。

站点发布在 GitHub Pages 的子路径下（/BrightSky/），页面之间一律使用相对链接，
所以这里按「相对于所在页面」的规则解析。带协议或以 // 开头的外部地址不检查。

用法：python3 .github/scripts/check_links.py web
发现失效引用时以非零状态退出，部署会因此失败。
"""
import re
import sys
from pathlib import Path
from urllib.parse import unquote, urlsplit

ATTR = re.compile(r"""(?:href|src)\s*=\s*["']([^"']+)["']""", re.IGNORECASE)


def check(root: Path) -> int:
    problems = 0
    pages = sorted(p for p in root.rglob("*.html"))
    for page in pages:
        for raw in ATTR.findall(page.read_text(encoding="utf-8")):
            target = raw.strip()
            if not target or target.startswith(("#", "mailto:", "tel:", "data:")):
                continue
            parts = urlsplit(target)
            if parts.scheme or target.startswith("//"):
                continue  # 外部链接
            if parts.path.startswith("/"):
                # 绝对路径只允许指向站点根 /BrightSky/
                rel = parts.path[len("/BrightSky/"):]
                if not parts.path.startswith("/BrightSky/"):
                    rel = None
            else:
                rel = unquote(parts.path)
            if rel is None:
                resolved = None
            else:
                resolved = (root / rel) if parts.path.startswith("/") else (page.parent / rel)
            if resolved is None or not resolved.exists():
                problems += 1
                print(f"BROKEN {page.relative_to(root)} -> {target}")
                continue
            # 带锚点时，目标页面里必须真的有这个 id
            if parts.fragment and resolved.suffix == ".html":
                needle = f'id="{unquote(parts.fragment)}"'
                if needle not in resolved.read_text(encoding="utf-8"):
                    problems += 1
                    print(f"NO ANCHOR {page.relative_to(root)} -> {target}")
    print(f"checked {len(pages)} html pages, {problems} broken reference(s)")
    return problems


if __name__ == "__main__":
    root = Path(sys.argv[1] if len(sys.argv) > 1 else "web")
    if not root.is_dir():
        print(f"not a directory: {root}")
        sys.exit(2)
    sys.exit(1 if check(root) else 0)
