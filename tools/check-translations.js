#!/usr/bin/env node
// Collects the card's English text (each t('…'), this._t('…'), L('…') and this._tn(n, '…', '…')) into
// translations/en.json, and checks every other translations/<language>.json against it: missing and unknown keys,
// placeholders that differ from the English ones, and characters the card refuses (< > " &). It also checks that
// TRANSLATIONS lists exactly the files in translations/ and that VERSION matches the version on the card's banner.
// It warns when a text is likely too wide for its place on the house photo, the Sankey, the tiles, the sun times or the
// range picker, on the desktop or the phone layout (see SLOTS).
//
//   node tools/check-translations.js            check, and rewrite translations/en.json
//   node tools/check-translations.js --layout phone   warn for that layout only (desktop or phone)
//   node tools/check-translations.js --dynamic  also list the calls whose text isn't written in the call; their text
//                                               must be marked L('…') where it is written
//
// Exits with 1 when something needs fixing.
'use strict';
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const DIR = path.join(ROOT, 'translations');
const SRC = fs.readFileSync(path.join(ROOT, 'sigenergy-flow-card.js'), 'utf8');
const art = SRC.indexOf('\n// BEGIN ARTWORK'), artEnd = SRC.indexOf('// END ARTWORK');
const CODE = art < 0 ? SRC : SRC.slice(0, art) + SRC.slice(artEnd);
const FORMS = new Set(['zero', 'one', 'two', 'few', 'many', 'other']);

const STRING = String.raw`'(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"`;
const text = literal => Function(`return ${literal}`)();
const lineOf = index => CODE.slice(0, index).split('\n').length;

// The English table, in the order the text first appears.
const english = new Map();
const add = (key, value, index) => { if (!english.has(key)) english.set(key, { value, line: lineOf(index) }); };
for (const m of CODE.matchAll(new RegExp(String.raw`(?<![\w$])(?:this\._t|t|L)\(\s*(${STRING})\s*[,)]`, 'g'))) {
    const key = text(m[1]);
    add(key, key.slice(key.indexOf('|') + 1), m.index);
}
for (const m of CODE.matchAll(new RegExp(String.raw`this\._tn\([^,]+,\s*(${STRING}),\s*(${STRING})\s*[,)]`, 'g'))) {
    const one = text(m[1]), other = text(m[2]);
    add(other, other, m.index);
    add(`${other}#one`, one, m.index);
}

// The room the tightest texts have, measured on tools/screenshots.js's mock in WebKit at its desktop (1000 px) and phone
// (390 px) sizes: [where], the [text] shown (built with [t], in the card's language), the font's px size per layout,
// whether it is bold, its letter spacing, the px [room] per layout (null: plenty) and the [lines] it may wrap to.
// Widths are estimated with Arial's (GLYPHS); Home Assistant's Roboto is slightly narrower.
const LAYOUTS = ['desktop', 'phone'];
const reading = { font: [11.32, 11], spacing: .3 }, status = { font: [10, 10] };
const remaining = t => t('{time} to {level}', { time: t('{hours}h{minutes}m', { hours: 5, minutes: 48 }), level: '100%' }).replace(/ /g, '\u00A0');
const SLOTS = [
    { where: 'SOLAR reading', ...reading, room: [165, 161], text: t => [`${t('SOLAR')} ›`] },
    { where: 'HOME reading', ...reading, room: [110, 108], text: t => [`${t('HOME')} ›`] },
    { where: 'SigenStor reading', ...reading, room: [182, 122], text: t => [`${t('SigenStor')} · 64.0% ›`] },
    { where: 'SigenStor status', ...status, room: [182, 122], lines: [1, 2], text: t => [t('Charging'), t('Discharging')].map(word => `${word} (${remaining(t)})`).concat(t('Idle')) },
    { where: 'GRID reading', ...reading, room: [143, 60], lines: [1, 2], text: t => [t('GRID'), t('GENERATOR')].map(name => `${name} (230V)\u00A0›`) },
    { where: 'GRID status', ...status, room: [143, 60], lines: [1, 2], text: t => [t('Importing'), t('Exporting')].map(word => `${word} · 6.5¢/kWh`).concat(t('Idle'), t('Running')) },
    { where: 'charger reading', ...reading, room: [250, 86], text: t => [t('AC CHARGER'), t('AC CHARGER 1'), t('AC CHARGER 2'), `${t('DC CHARGER')} ⚙`] },
    { where: 'charger status', ...status, room: [250, 86], lines: [1, 2], text: t => [t('Charging'), t('Discharging'), t('Vehicle SOC unavailable'), t('Vehicle SOC {level}', { level: '100%' }),
        t('{energy} consumed', { energy: '1,234.5\u00A0kWh' }), `${t('Lifetime')} ↓\u00A01,234.5\u00A0kWh`] },
    { where: 'Sankey node', font: [11, 11], bold: true, room: [112, 66], text: t => ['SOLAR', 'BATTERY', 'EVDC', 'GRID', 'LOAD', 'EVAC'].map(name => t(name)) },
    { where: 'tile label', font: [11, 11], room: [82, 128], lines: [2, 2], text: t => ['Solar produced', 'Grid imported', 'Grid exported', 'Battery charged', 'Battery discharged', 'Solar forecast'].map(label => t(label)) },
    { where: 'sun times', font: [12, 12], room: [438, 131], text: (t, clock) => [t('Sunrise {time}', { time: clock(6, 10) }), t('Sunset {time}', { time: clock(19, 12) })] },
    { where: 'range picker', font: [14, 14], room: [null, 128], text: t => ['Day', 'Last 7 days', 'Week', 'Month', 'Year', 'Lifetime'].map(range => t(range)) },
];
// Arial's advance widths, at 100 px, regular and bold, for GLYPHS' characters.
const GLYPHS = " !\"#$%&'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~ ¡¢£¤¥¦§¨©ª«¬­®¯°±²³´µ¶·¸¹º»¼½¾¿ÀÁÂÃÄÅÆÇÈÉÊËÌÍÎÏÐÑÒÓÔÕÖ×ØÙÚÛÜÝÞßàáâãäåæçèéêëìíîïðñòóôõö÷øùúûüýþÿœŒ›‹·→…−¢°↓↑▲η€–—’“”«» ";
const ADVANCES = [[28,28,35,56,56,89,67,19,33,33,39,58,28,33,28,28,56,56,56,56,56,56,56,56,56,56,28,28,58,58,58,56,102,67,67,72,72,67,61,78,72,28,50,67,56,83,72,78,67,78,72,67,61,72,67,94,67,67,61,28,28,28,47,56,33,56,56,50,56,56,28,56,56,22,22,50,22,83,56,56,56,56,33,50,28,56,50,72,50,50,50,33,26,33,58,28,33,56,56,56,56,26,56,33,74,37,56,58,0,74,55,40,55,33,33,33,58,54,33,33,33,37,56,83,83,83,61,67,67,67,67,67,67,100,72,67,67,67,67,28,28,28,28,72,72,78,78,78,78,78,58,78,72,72,72,72,67,67,61,56,56,56,56,56,56,89,50,56,56,56,56,28,28,28,28,56,56,56,56,56,56,56,55,61,56,56,56,56,50,56,50,94,100,33,33,33,100,100,58,56,40,50,50,99,56,56,56,100,22,33,33,56,56,20],[28,33,47,56,56,89,72,24,33,33,39,58,28,33,28,28,56,56,56,56,56,56,56,56,56,56,33,33,58,58,58,61,98,72,72,72,72,67,61,78,72,28,56,72,61,83,72,78,67,78,72,67,61,72,67,94,67,67,61,33,28,33,58,56,33,56,61,56,61,56,33,61,61,28,28,56,28,89,61,61,61,61,39,56,33,61,56,78,56,56,50,39,28,39,58,28,33,56,56,56,56,28,56,33,74,37,56,58,0,74,55,40,55,33,33,33,58,56,33,33,33,37,56,83,83,83,61,72,72,72,72,72,72,100,72,67,67,67,67,28,28,28,28,72,72,78,78,78,78,78,58,78,72,72,72,72,67,67,61,56,56,56,56,56,56,89,56,56,56,56,56,28,28,28,28,61,61,61,61,61,61,61,55,61,61,61,61,61,56,61,56,94,100,33,33,33,100,100,58,56,40,50,50,99,61,56,56,100,28,50,50,56,56,20]];
const advance = (c, bold) => {
    const i = GLYPHS.indexOf(c);
    if (i >= 0) return ADVANCES[bold ? 1 : 0][i];
    const base = c.normalize('NFD')[0];
    return base !== c && GLYPHS.includes(base) ? advance(base, bold) : 100;
};
const widthOf = (text, size, bold, spacing = 0) => [...text].reduce((sum, c) => sum + advance(c, bold) * size / 100 + spacing, 0);
// Why [text] doesn't fit [room] px in [lines] lines (wrapping at spaces), or null.
const overflow = (text, { size, bold, spacing, room, lines }) => {
    const width = word => widthOf(word, size, bold, spacing), space = width(' ');
    if (lines === 1) return width(text) > room ? `${Math.ceil(width(text))} px wide, ${room} px of room` : null;
    let used = 0, count = 1;
    for (const word of text.split(' ')) {
        const w = width(word);
        if (w > room) return `"${word}" is ${Math.ceil(w)} px wide, ${room} px of room`;
        if (used && used + space + w > room) { count++; used = w; } else used += (used ? space : 0) + w;
    }
    return count > lines ? `takes ${count} lines, ${lines} fit` : null;
};
const fill = (text, values) => values ? text.replace(/\{(\w+)\}/g, (field, name) => name in values ? values[name] : field) : text;
const translator = table => (key, values) => fill(table?.[key] ?? english.get(key)?.value ?? key, values);
// Each text of [table] (English when null) that is likely too wide, for the layouts asked for. Times are in [lang]'s format.
const tooWide = (table, layouts, lang = 'en') => {
    const clock = (h, m) => new Date(Date.UTC(2026, 9, 19, h, m)).toLocaleTimeString(lang, { hour: '2-digit', minute: '2-digit', timeZone: 'UTC' });
    const found = [];
    for (const layout of layouts) {
        const at = LAYOUTS.indexOf(layout);
        for (const slot of SLOTS) {
            const room = slot.room[at];
            if (room === null) continue;
            const fit = { size: slot.font[at], bold: !!slot.bold, spacing: slot.spacing ?? 0, room, lines: slot.lines?.[at] ?? 1 };
            slot.text(translator(table), clock).forEach((text, i) => {
                const why = overflow(text, fit);
                if (why) found.push({ layout, where: slot.where, text, why, key: `${layout}:${slot.where}:${i}` });
            });
        }
    }
    return found;
};

const errors = [];
const placeholders = s => [...s.matchAll(/\{(\w+)\}/g)].map(m => m[1]).sort().join(',');
for (const [key, { value, line }] of english) {
    if (/[<>"&]/.test(value)) errors.push(`card line ${line}: "${key}" has < > " or &, which no translation may have`);
    if (key.indexOf('|') !== key.lastIndexOf('|')) errors.push(`card line ${line}: "${key}" has more than one |`);
}

const banner = /Sigenergy Flow Card (v[\w.-]+)/.exec(SRC)?.[1], version = /const VERSION = '([^']+)'/.exec(SRC)?.[1];
if (banner !== version) errors.push(`VERSION is ${version}, the banner says ${banner}`);
const listed = /const TRANSLATIONS = \[([^\]]*)\]/.exec(SRC);
const languages = listed ? [...listed[1].matchAll(/'([^']+)'/g)].map(m => m[1]) : null;
if (!languages) errors.push('The card no longer has const TRANSLATIONS = [...]');

fs.mkdirSync(DIR, { recursive: true });
fs.writeFileSync(path.join(DIR, 'en.json'), `${JSON.stringify(Object.fromEntries([...english].map(([key, { value }]) => [key, value])), null, 2)}\n`);
const files = fs.readdirSync(DIR).filter(f => f.endsWith('.json') && f !== 'en.json').map(f => f.slice(0, -5)).sort();
if (languages) {
    for (const lang of files) if (!languages.includes(lang)) errors.push(`translations/${lang}.json isn't in TRANSLATIONS`);
    for (const lang of languages) if (!files.includes(lang)) errors.push(`TRANSLATIONS lists ${lang}, which has no translations/${lang}.json`);
}

const summary = [], warnings = [];
const asked = process.argv[process.argv.indexOf('--layout') + 1], layouts = process.argv.includes('--layout') ? [asked] : LAYOUTS;
if (!LAYOUTS.includes(layouts[0])) errors.push(`--layout takes ${LAYOUTS.join(' or ')}`);
for (const lang of files) {
    const where = `translations/${lang}.json`;
    let table;
    try {
        table = JSON.parse(fs.readFileSync(path.join(DIR, `${lang}.json`), 'utf8'));
    } catch (error) {
        errors.push(`${where}: ${error.message}`);
        continue;
    }
    let done = 0, missing = 0;
    for (const [key, translation] of Object.entries(table)) {
        const hash = key.lastIndexOf('#'), base = hash > 0 && FORMS.has(key.slice(hash + 1)) ? key.slice(0, hash) : key;
        if (!english.has(key) && !(base !== key && english.has(`${base}#one`))) { errors.push(`${where}: unknown key "${key}"`); continue; }
        if (typeof translation !== 'string') { errors.push(`${where}: "${key}" isn't text`); continue; }
        if (/[<>"&]/.test(translation)) errors.push(`${where}: "${key}" has < > " or &, which the card leaves out`);
        // A plural form may leave out a placeholder ("one day"), but add none.
        const own = placeholders(translation), wanted = placeholders(english.get(base).value);
        if (base !== key ? own.split(',').some(name => name && !wanted.split(',').includes(name)) : own !== wanted) errors.push(`${where}: "${key}" has {${own}}, the English {${wanted}}`);
    }
    for (const key of english.keys()) {
        if (key.endsWith('#one')) continue;
        if (typeof table[key] === 'string') done++; else missing++;
    }
    summary.push(`${lang}: ${done} of ${done + missing} translated`);
    const inEnglish = new Set(tooWide(null, layouts).map(w => w.key));
    for (const w of tooWide(table, layouts, lang)) warnings.push(`${where}, ${w.layout}: ${w.where} "${w.text}" ${w.why}${inEnglish.has(w.key) ? ' (English too)' : ''}`);
}

if (process.argv.includes('--dynamic')) {
    const literal = new RegExp(String.raw`^(?:${STRING})\s*[,)]`);
    for (const m of CODE.matchAll(/(?<![\w$])(?:this\._t|t)\(/g)) {
        const after = CODE.slice(m.index + m[0].length);
        if (!literal.test(after.trimStart()) && !/^(?:text|key|other|one|form)\b/.test(after)) console.log(`line ${lineOf(m.index)}: ${m[0]}${after.split('\n')[0].slice(0, 90)}`);
    }
}

console.log(`${english.size} English texts in translations/en.json${summary.length ? `; ${summary.join(', ')}` : ''}`);
for (const warning of warnings) console.log(`warning: ${warning}`);
for (const error of errors) console.log(`error: ${error}`);
process.exit(errors.length ? 1 : 0);
