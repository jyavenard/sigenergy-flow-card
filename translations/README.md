# Translations

Each `<language>.json` here translates the card's text into one language. The card picks the file for the language set in the Home Assistant profile, e.g. `de.json`. With a region, it picks `pt-BR.json`, else `pt.json`. A text a file lacks stays in English.

`en.json` lists every English text the card shows. It's generated: don't edit it.

## Writing a translation

1. Copy `en.json` to `<language>.json`, named with Home Assistant's language code (`de`, `fr`, `nl`, `pt-BR`, `zh-Hans`…).
2. Replace each value with its translation. Keep the keys (the English on the left) as they are.
3. Delete any line you leave untranslated: that text stays in English.
4. Try it in Home Assistant before sending it (see below).
5. Open a pull request with the file. It ships with the next release.

## Rules

- **Placeholders.** `{name}` is replaced by a value, e.g. `"{energy} produced"`: keep each one, in any order.
- **Plurals.** A key with a `#one` twin is a count: `"last {n} days"` and `"last {n} days#one"`. Translate both. Add the forms your language needs, as named by the [CLDR plural rules](https://www.unicode.org/cldr/charts/latest/supplemental/language_plural_rules.html): `#zero`, `#two`, `#few`, `#many`. Without a form, the key itself is used.
- **Context.** A key may start with a context and a `|`. Translate only the part after the `|`.
- **Forbidden characters.** `<`, `>`, `"` and `&`: the card leaves out any text that has one. Use `“”` or `«»` for quotes.
- **Capitals.** Text in capitals (SOLAR, HOME, GRID, AC CHARGER) labels the house photo; keep it in capitals and short.
- **Length.** The house's readings and the Sankey's boxes have little room, the phone's least. Keep their labels about as short as the English.
- **Names.** SigenStor, mySigen, EVAC (AC charger) and EVDC (DC charger) are Sigenergy's names. Translate them only if Sigenergy's app does in your language.

## Trying a translation

Copy your file to `/config/www/` and add to the card:

```yaml
translations: /local/de.json
```

Reload the page after each change. Remove the line once your file is released.

## Checking

```
node tools/check-translations.js
```

It regenerates `en.json` from the card and reports, for each translation:

- unknown keys (English text the card no longer has);
- placeholders that differ from the English;
- forbidden characters.

It also warns when a text is likely too wide for its place: the house photo's readings, the Sankey's boxes, the tiles, the sun times and the range picker, on the desktop and the phone layouts. `--layout desktop` or `--layout phone` checks one layout. The widths are estimates: shorten a flagged text, or check it in Home Assistant. "(English too)" marks a place the English doesn't fit either.

It prints how much of each file is translated. A new file must be added to `TRANSLATIONS` in `sigenergy-flow-card.js`.
