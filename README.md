# Recipes

Recipes cut down to ingredients and instructions: https://lukas-pkl.github.io/recipies/

Each recipe is one Markdown file in `_recipes/`. GitHub Pages builds the site with Jekyll
from the `main` branch, root folder, so adding a file is enough to publish it.

The format and the tool for adding recipes are in
[`.claude/skills/add-recipe`](.claude/skills/add-recipe/SKILL.md). To use the skill in Claude
chat, zip the `add-recipe` folder and upload it as a custom skill.

Filter groups and their values are in `_data/tags.yml`; use the values exactly as written there.

To change a recipe, open its file on GitHub and tap the pencil.

The design is based on [Alcor](https://github.com/Tortoiz-Themes/alcor-jekyll) by Tortoiz Themes (MIT), with
Instrument Serif (OFL). Licences are in `assets/css/alcor.css` and `assets/fonts/OFL.txt`.
