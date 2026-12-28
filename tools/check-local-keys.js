#!/usr/bin/env node
// Checks that every Sigenergy Local Modbus entity ID the card looks up has a translation key in LOCAL_KEYS, so the
// card finds it whatever language Home Assistant built its ID in. With the integration's repository, it also checks
// each key against the integration: the key exists, and its English name gives the entity ID tail the card expects.
//
//   node tools/check-local-keys.js [path/to/Sigenergy-Local-Modbus]
//
// Exits with 1 when something needs fixing.
'use strict';
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const SRC = fs.readFileSync(path.join(ROOT, 'sigenergy-flow-card.js'), 'utf8');
const from = SRC.indexOf('const GRID_PHASES'), to = SRC.indexOf('const DAILY_TILES');
if (from < 0 || to < 0) throw new Error('The card no longer has GRID_PHASES or DAILY_TILES');
const { DEFAULT_ENTITIES, BACKENDS, LOCAL_KINDS, LOCAL_KEYS, SIGEN_ONLY_PV, AC_CHARGER_2, PV_KEYS, slugify } = new Function(
    `const L = text => text; ${SRC.slice(from, to)}; return { DEFAULT_ENTITIES, BACKENDS, LOCAL_KINDS, LOCAL_KEYS, SIGEN_ONLY_PV, AC_CHARGER_2, PV_KEYS, slugify };`)();

const LOCAL = /^(sensor|number|switch)\.sigen_(plant|inverter|ac_charger)/;
const backend = BACKENDS.sigenergy_local_modbus;
// The registered names of the devices the IDs below belong to (see _localKeys).
const DEVICES = ['sigen_plant', 'sigen_inverter', 'sigen_inverter_dc_charger', 'sigen_inverter_pv1', 'sigen_ac_charger', 'sigen_ac_charger_2'];

// Every English ID the card passes to _localId, with where it comes from. In a list with a keyed ID, the others are
// aliases (1.x names) for the same entity.
const lists = [];
for (const [key, ids] of Object.entries(DEFAULT_ENTITIES)) lists.push([`entities.${key}`, ids.filter(id => LOCAL.test(id))]);
lists.push(...[...SIGEN_ONLY_PV].filter(id => LOCAL.test(id)).map(id => ['SIGEN_ONLY_PV', [id]]));
lists.push(...PV_KEYS.map(key => ['pvString', [backend.pvString(1, key)]]));
// _inverters reads each inverter's active_power, pv_power and pv<k>_power besides the backend's bat and soc.
const inverter = backend.inverter;
lists.push(...['active_power', 'pv_power', 'pv1_power', inverter.bat, inverter.soc].map(tail => ['_inverters', [`sensor.sigen_inverter_${tail}`]]));
lists.push(['_inverters dc', inverter.dc('sigen_inverter', 0).map(tail => `sensor.${tail}`)]);
const charger = backend.acCharger;
lists.push(...Object.values(AC_CHARGER_2).map(part => ['_acCharger2',
    [`${charger.prefix}2_${part === 'power' ? 'charging_power' : part === 'state' ? charger.state : part}`]]));

const errors = [], warnings = [], used = new Map();
const resolve = id => {
    const [domain, object] = id.split('.');
    const device = DEVICES.filter(part => object.startsWith(`${part}_`)).sort((a, b) => b.length - a.length)[0];
    const kind = device && LOCAL_KINDS.find(([pattern]) => pattern.test(device))?.[1];
    const tail = device && object.slice(device.length + 1);
    return { domain, kind, tail, key: kind && LOCAL_KEYS[kind]?.[tail] };
};
for (const [where, ids] of lists) {
    const resolved = ids.map(id => ({ ...resolve(id), id }));
    for (const r of resolved) if (r.key) used.set(`${r.kind}.${r.tail}`, r);
    if (ids.length && !resolved.some(r => r.key)) for (const r of resolved)
        errors.push(`${where}: ${r.id} has no translation key in LOCAL_KEYS${r.kind ? `.${r.kind}` : ' (unknown device kind)'}`);
}
for (const [kind, tails] of Object.entries(LOCAL_KEYS))
    for (const tail of Object.keys(tails)) if (!used.has(`${kind}.${tail}`)) warnings.push(`LOCAL_KEYS.${kind}.${tail} is used by no default`);

const integration = path.resolve(process.argv[2] || path.join(ROOT, '..', 'Sigenergy-Local-Modbus'));
const component = path.join(integration, 'custom_components', 'sigen');
if (fs.existsSync(path.join(component, 'translations', 'en.json'))) {
    const en = JSON.parse(fs.readFileSync(path.join(component, 'translations', 'en.json'), 'utf8')).entity;
    const source = fs.readdirSync(component).filter(f => f.endsWith('.py')).map(f => fs.readFileSync(path.join(component, f), 'utf8')).join('\n');
    for (const { domain, kind, tail, key, id } of used.values()) {
        const name = en[domain]?.[key]?.name;
        if (!name) errors.push(`${id}: ${domain} key ${key} (LOCAL_KEYS.${kind}.${tail}) is not in the integration's en.json`);
        else if (slugify(name) !== tail) errors.push(`${id}: ${key}'s English name "${name}" gives ${slugify(name)}, not ${tail}`);
        if (!new RegExp(`\\b(?:translation_)?key\\s*=\\s*"${key}"`).test(source)) errors.push(`${id}: no entity description uses ${key}`);
    }
} else warnings.push(`${integration} not found: the keys weren't checked against the integration`);

for (const w of warnings) console.log(`warning: ${w}`);
for (const e of errors) console.log(`error: ${e}`);
console.log(`${used.size} keys checked, ${errors.length} error(s), ${warnings.length} warning(s)`);
process.exit(errors.length ? 1 : 0);
