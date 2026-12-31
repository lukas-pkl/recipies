"""Check a recipe file and print a GitHub link that creates it on the site.

Usage: python make_link.py NAME.md
"""
import re
import sys
from pathlib import Path
from urllib.parse import quote, urlencode

USER, REPO, BRANCH = "lukas-pkl", "recipies", "main"
REQUIRED = ("title", "source_name", "origin", "lang", "dish", "main", "meal")
OPTIONAL = ("source_url", "servings", "prep", "cook", "total_minutes", "region")
QUOTED = ("title", "source_name", "origin", "source_url", "prep", "cook")
HEADINGS = {
    "en": ["Ingredients", "Instructions", "Substitutions", "Notes"],
    "lt": ["Ingredientai", "Gaminimas", "Pakaitalai", "Pastabos"],
}
# Keep in step with _data/tags.yml in the site and the table in SKILL.md.
TAGS = {
    "dish": ["Pasta", "Soup", "Stew", "Salad", "Curry", "Roast", "Baked", "Sandwich",
             "Rice & grains", "Dumplings & buns", "Dessert"],
    "main": ["Beef", "Pork", "Poultry", "Lamb", "Fish", "Seafood", "Vegetarian", "Vegan"],
    "region": ["Lithuania", "Italy", "France", "Spain", "Greece", "US", "Mexico", "India",
               "China", "Japan", "Thailand", "Middle East"],
    "meal": ["Breakfast", "Lunch", "Dinner", "Snack"],
}
LISTS = ("main", "meal")
# GitHub's real limit is unconfirmed; this only triggers a warning.
LONG_LINK = 6000


def find_problems(name, text):
    problems = []
    if not re.fullmatch(r"[a-z0-9]+(-[a-z0-9]+)*\.md", name):
        problems.append(f"file name {name!r} must be lowercase ASCII with hyphens, ending in .md")

    match = re.match(r"---\n(.*?)\n---\n(.*)", text, re.DOTALL)
    if not match:
        return problems + ["file must start with a front matter block between --- lines"]
    front, body = match.groups()

    fields = {}
    for line in front.splitlines():
        key, colon, value = line.partition(":")
        if not colon or key not in REQUIRED + OPTIONAL:
            problems.append(f"unexpected front matter line: {line!r}")
        elif key in fields:
            problems.append(f"{key} appears twice")
        else:
            fields[key] = value.strip()

    problems += [f"missing field: {key}" for key in REQUIRED if not fields.get(key)]
    for key in QUOTED:
        if fields.get(key) and not re.fullmatch(r'"(?:[^"\\]|\\["\\])+"', fields[key]):
            problems.append(f'{key} must be in double quotes, with any inner " written as \\"')
    if fields.get("source_url") and not re.match(r'"https?://', fields["source_url"]):
        problems.append("source_url must start with http:// or https://")
    if fields.get("total_minutes") and not re.fullmatch(r"[1-9]\d*", fields["total_minutes"]):
        problems.append("total_minutes must be a whole number, without quotes")
    for key, allowed in TAGS.items():
        value = fields.get(key)
        if not value:
            continue
        if key in LISTS:
            if not re.fullmatch(r"\[.+\]", value):
                problems.append(f"{key} must be a list in [ ], such as [{allowed[0]}]")
                continue
            values = [v.strip() for v in value[1:-1].split(",")]
        else:
            values = [value]
        problems += [f"{key}: {v!r} is not one of {', '.join(allowed)}"
                     for v in values if v not in allowed]

    lang = fields.get("lang")
    if lang and lang not in HEADINGS:
        problems.append("lang must be en or lt")
    elif lang:
        found = re.findall(r"^## (.+?)\s*$", body, re.MULTILINE)
        expected = HEADINGS[lang]
        if found not in (expected, expected[:3]):
            problems.append(f"sections must be {', '.join(expected)} (last one optional); found {found}")
    return problems


def make_link(name, text):
    query = urlencode({"filename": f"_recipes/{name}", "value": text}, quote_via=quote)
    return f"https://github.com/{USER}/{REPO}/new/{BRANCH}?{query}"


def main():
    if len(sys.argv) != 2:
        sys.exit("Usage: python make_link.py NAME.md")
    path = Path(sys.argv[1])
    text = path.read_text(encoding="utf-8-sig")
    problems = find_problems(path.name, text)
    if problems:
        sys.exit("\n".join(f"Problem: {p}" for p in problems))
    link = make_link(path.name, text)
    if len(link) > LONG_LINK:
        print(f"Warning: the link is {len(link)} characters and may be too long for GitHub. "
              "Also give the recipe text to paste.", file=sys.stderr)
    print(link)


if __name__ == "__main__":
    main()
