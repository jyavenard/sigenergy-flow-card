#!/usr/bin/env node
// Regenerates the README screenshots (docs/screenshots/) from one simulated day, 19 October 2026 at 2:30 pm in
// Sydney, so the tiles, charts, PV strings and Energy statistics agree with one another.
//
//     node tools/screenshots.js [card.js] [output directory]
//
// It renders with WebKit, Safari's engine, through Playwright: playwright-core is found through $PLAYWRIGHT_CORE (the
// package's directory) or the usual module search, and the browser through $WEBKIT or Playwright's own install, e.g.:
//
//     npm install --prefix /tmp/sigpw playwright-core && npx --prefix /tmp/sigpw playwright-core install webkit
//     PLAYWRIGHT_CORE=/tmp/sigpw/node_modules/playwright-core node tools/screenshots.js
const fs = require('fs');
const path = require('path');
const { webkit } = require(process.env.PLAYWRIGHT_CORE || 'playwright-core');
const ROOT = path.resolve(__dirname, '..');
const card = path.resolve(process.argv[2] || path.join(ROOT, 'sigenergy-flow-card.js'));
const out = path.resolve(process.argv[3] || path.join(ROOT, 'docs', 'screenshots'));
const NOW = Date.parse('2026-10-19T14:30:00+11:00'), MIDNIGHT = Date.parse('2026-10-19T00:00:00+11:00');

// ---- One day of power, in kW, every 5 minutes from midnight to now ----
const bell = h => Math.max(0, Math.sin(Math.PI * (h - 6.9) / 12)) ** 1.2;
const STRINGS = [ // name, live kW, offset (h), voltage, current, lifetime kWh
    ['NE', 3.12, -.6, 338.4, 9.23, 4021.5], ['NW', 4.12, .4, 361.2, 11.40, 4630.2],
    ['S', 3.44, 0, 349.7, 9.83, 3988.9], ['W', 2.88, 1.2, 302.6, 9.51, 3067.2]];
const amp = STRINGS.map(([, kw, off]) => kw / bell(14.5 - off));
const stringKw = (i, h) => amp[i] * bell(h - STRINGS[i][2]);
const LOADS = [ // entity, name, kW, on from and until (h)
    ['sensor.pool_heat_pump_power', 'Pool Heat Pump', 1.83, 11, 17], ['sensor.pool_pump_power', 'Pool Pump', .75, 10, 16],
    ['sensor.air_conditioning_power', 'Air Conditioning', .344, 12, 22], ['sensor.data_centre_power', 'Data Centre', .259, 0, 24],
    ['sensor.kitchen_fridge_power', 'Kitchen Fridge', .12, 0, 24]];
const OTHER = .42;
// The loads above, plus breakfast and dinner cooking.
const homeKw = h => OTHER + LOADS.reduce((a, [, , kw, from, to]) => a + (h >= from && h < to ? kw : 0), 0) + (h >= 6.2 && h < 7.6 ? 1.4 : 0) + (h >= 18 && h < 20 ? 1.6 : 0);
const acKw = h => h >= 12.8 ? 7.2 : 0;
const at = h => {
    const pv = STRINGS.reduce((a, _, i) => a + stringKw(i, h), 0), home = homeKw(h), ac = acKw(h);
    const surplus = pv - home - ac;
    let charge = 0, discharge = 0, imp = 0, exp = 0;
    if (surplus >= 0) { charge = Math.min(surplus, 2.5); exp = surplus - charge; }
    else if (h < 5.5) discharge = -surplus;
    else imp = -surplus;
    return { pv, home, ac, charge, discharge, imp, exp, bat: charge - discharge };
};
// The inverter's AC power: its DC intake (the strings and battery discharge) less a loss of about 210 W plus 4 % of
// the intake, and less the battery charge.
const inverterAc = p => p.pv - p.bat - (.21 + .04 * (p.pv + p.discharge));
const STEP = 5 / 60, hours = [];
for (let h = 0; h <= 14.5 + 1e-9; h += STEP) hours.push(+h.toFixed(4));
const samples = hours.map(h => ({ h, t: MIDNIGHT + h * 3600e3, ...at(h) }));
const live = at(14.5);
// Energy per 5-minute interval, from the power at its middle.
const intervals = hours.slice(0, -1).map(h => ({ t: MIDNIGHT + h * 3600e3, ...at(h + STEP / 2) }));
const sum = key => intervals.reduce((a, r) => a + +(r[key] * STEP).toFixed(4), 0);
const stringDaily = STRINGS.map((_, i) => hours.slice(0, -1).reduce((a, h) => a + stringKw(i, h + STEP / 2) * STEP, 0));
const CAP = 40.3, SOC = 64;
const stored = [];
{ let e = CAP * SOC / 100; for (let i = samples.length - 1; i >= 0; i--) { stored[i] = e; if (i) e -= (intervals[i - 1].charge - intervals[i - 1].discharge) * STEP; } }

const kw = v => ({ state: v.toFixed(3), attributes: { unit_of_measurement: 'kW' } });
const kwh = v => ({ state: v.toFixed(2), attributes: { unit_of_measurement: 'kWh', state_class: 'total_increasing' } });
const states = {
    'sensor.sigen_plant_pv_power': kw(live.pv), 'sensor.sigen_plant_sigen_pv_power': kw(live.pv),
    'sensor.sigen_plant_consumed_power': kw(live.home), 'sensor.sigen_plant_battery_power': kw(live.bat),
    'sensor.sigen_plant_battery_state_of_charge': { state: String(SOC), attributes: { unit_of_measurement: '%' } },
    'sensor.sigen_plant_rated_energy_capacity': { state: String(CAP), attributes: { unit_of_measurement: 'kWh' } },
    'sensor.sigen_plant_charge_cut_off_soc': { state: '100', attributes: { unit_of_measurement: '%' } },
    'sensor.sigen_plant_discharge_cut_off_soc': { state: '0', attributes: { unit_of_measurement: '%' } },
    'number.sigen_plant_ess_backup_state_of_charge': { state: '20', attributes: { unit_of_measurement: '%' } },
    'sensor.sigen_plant_grid_import_power': kw(live.imp), 'sensor.sigen_plant_grid_export_power': kw(live.exp),
    'sensor.sigen_ac_charger_charging_power': kw(live.ac), 'sensor.sigen_ac_charger_system_state': { state: 'Charging', attributes: {} },
    'sensor.car_soc': { state: '64', attributes: { unit_of_measurement: '%' } }, 'sensor.car_range': { state: '301', attributes: { unit_of_measurement: 'km' } },
    'sensor.sigen_inverter_dc_charger_output_power': kw(0), 'sensor.sigen_inverter_active_power': kw(inverterAc(live)),
    'sensor.sigen_plant_daily_pv_energy': kwh(sum('pv')), 'sensor.sigen_plant_daily_grid_import_energy': kwh(sum('imp')),
    'sensor.sigen_plant_daily_grid_export_energy': kwh(sum('exp')), 'sensor.sigen_plant_daily_battery_charge_energy': kwh(sum('charge')),
    'sensor.sigen_plant_daily_battery_discharge_energy': kwh(sum('discharge')),
    'sensor.sigen_plant_total_pv_generation': kwh(STRINGS.reduce((a, s) => a + s[5], 0)),
    'sensor.sigen_plant_total_charged_energy_of_the_ess': kwh(5120.4), 'sensor.sigen_plant_total_discharged_energy_of_the_ess': kwh(4630.9),
    'sensor.sigen_plant_total_imported_energy': kwh(2210.7), 'sensor.sigen_plant_total_exported_energy': kwh(6930.2),
    'sensor.sigen_plant_total_charged_energy_of_the_evac': kwh(3911.0),
    'weather.forecast_home': { state: 'partlycloudy', attributes: { temperature: 24.3, temperature_unit: '°C', friendly_name: 'Forecast Home' } },
    'sensor.amber_general_price': { state: '0.2814', attributes: { unit_of_measurement: '$/kWh' } },
    'sensor.amber_feed_in_price': { state: '0.065', attributes: { unit_of_measurement: '$/kWh' } },
};
STRINGS.forEach(([, kwNow, , v, a, life], i) => Object.assign(states, {
    [`sensor.sigen_inverter_pv${i + 1}_power`]: kw(kwNow), [`sensor.sigen_inverter_pv${i + 1}_voltage`]: { state: String(v), attributes: { unit_of_measurement: 'V' } },
    [`sensor.sigen_inverter_pv${i + 1}_current`]: { state: a.toFixed(2), attributes: { unit_of_measurement: 'A' } },
    [`sensor.sigen_inverter_pv${i + 1}_daily_energy`]: kwh(stringDaily[i]), [`sensor.sigen_inverter_pv${i + 1}_accumulated_energy`]: kwh(life),
}));
LOADS.forEach(([id, name, kwNow]) => { states[id] = { state: String(Math.round(kwNow * 1000)), attributes: { unit_of_measurement: 'W', friendly_name: name } }; });

const history = {
    'sensor.sigen_plant_pv_power': samples.map(s => s.pv), 'sensor.sigen_plant_consumed_power': samples.map(s => s.home),
    'sensor.sigen_plant_battery_power': samples.map(s => s.bat), 'sensor.sigen_plant_grid_import_power': samples.map(s => s.imp),
    'sensor.sigen_plant_grid_export_power': samples.map(s => s.exp), 'sensor.sigen_ac_charger_charging_power': samples.map(s => s.ac),
    'sensor.sigen_inverter_dc_charger_output_power': samples.map(() => 0),
    'sensor.sigen_plant_battery_state_of_charge': stored.map(e => e / CAP * 100),
};
STRINGS.forEach((_, i) => { history[`sensor.sigen_inverter_pv${i + 1}_power`] = hours.map(h => stringKw(i, h)); });
// The last 24 hours of the inverter's three phases: the voltage rises as it exports, the current follows its output
// (shared unevenly between the phases), and the power factor stays near 1.
const PHASE_SHARE = [.36, .33, .31];
const phaseAt = (h, i) => {
    const p = at(((h % 24) + 24) % 24), output = Math.max(0, p.pv - p.bat);
    const volts = 229.5 + 1.4 * i + 4.5 * Math.max(0, p.exp) / 6 - 1.8 * p.imp / 6 + .6 * Math.sin(h * 2.7 + i);
    return { volts, amps: output * 1000 * PHASE_SHARE[i] / volts + .4 };
};
const times24 = [], grid24 = {};
for (let t = NOW - 86400e3; t <= NOW; t += 300e3) times24.push(t);
['a', 'b', 'c'].forEach((phase, i) => {
    const now = phaseAt(14.5, i);
    states[`sensor.sigen_inverter_phase_${phase}_voltage`] = { state: now.volts.toFixed(1), attributes: { unit_of_measurement: 'V' } };
    states[`sensor.sigen_inverter_phase_${phase}_current`] = { state: now.amps.toFixed(2), attributes: { unit_of_measurement: 'A' } };
    grid24[`sensor.sigen_inverter_phase_${phase}_voltage`] = times24.map(t => +phaseAt((t - MIDNIGHT) / 3600e3, i).volts.toFixed(1));
    grid24[`sensor.sigen_inverter_phase_${phase}_current`] = times24.map(t => +phaseAt((t - MIDNIGHT) / 3600e3, i).amps.toFixed(2));
    // The grid sensor's share of the import or export, positive while importing.
    const gridKw = h => { const p = at(((h % 24) + 24) % 24); return (p.imp - p.exp) * PHASE_SHARE[2 - i]; };
    states[`sensor.sigen_plant_grid_phase_${phase}_active_power`] = kw(gridKw(14.5));
    grid24[`sensor.sigen_plant_grid_phase_${phase}_active_power`] = times24.map(t => +gridKw((t - MIDNIGHT) / 3600e3).toFixed(3));
    // The grid sensor's voltage a little below the inverter's, and its current with no sign, as the firmware reports it.
    const gridAt = h => { const volts = phaseAt(h, i).volts - .9 - .3 * i; return { volts, amps: Math.abs(gridKw(h)) * 1000 / volts + .3 }; };
    states[`sensor.sigen_plant_grid_phase_${phase}_voltage`] = { state: gridAt(14.5).volts.toFixed(1), attributes: { unit_of_measurement: 'V' } };
    states[`sensor.sigen_plant_grid_phase_${phase}_current`] = { state: gridAt(14.5).amps.toFixed(2), attributes: { unit_of_measurement: 'A' } };
    grid24[`sensor.sigen_plant_grid_phase_${phase}_voltage`] = times24.map(t => +gridAt((t - MIDNIGHT) / 3600e3).volts.toFixed(1));
    grid24[`sensor.sigen_plant_grid_phase_${phase}_current`] = times24.map(t => +gridAt((t - MIDNIGHT) / 3600e3).amps.toFixed(2));
});
// The same 24 hours of the inverter's strings, battery and AC power, for the SigenStor dialog.
const inv24 = {};
const day24 = times24.map(t => at((((t - MIDNIGHT) / 3600e3) % 24 + 24) % 24));
STRINGS.forEach((_, i) => { inv24[`sensor.sigen_inverter_pv${i + 1}_power`] = times24.map(t => +stringKw(i, (((t - MIDNIGHT) / 3600e3) % 24 + 24) % 24).toFixed(3)); });
inv24['sensor.sigen_plant_battery_power'] = day24.map(p => +p.bat.toFixed(3));
inv24['sensor.sigen_inverter_active_power'] = day24.map(p => +inverterAc(p).toFixed(3));
states['sensor.sigen_inverter_power_factor'] = { state: '0.99' };
grid24['sensor.sigen_inverter_power_factor'] = times24.map((t, i) => +(.985 + .01 * Math.sin(i / 9)).toFixed(3));
// The mySigen add-on's five battery modules (CAP in all) under the inverter, with the plant's SOC give or take a little,
// cell temperatures that rise with the charge power, and their lifetime discharge. Each is a device; the entities are
// found by platform and translation key.
const MODULES = [[.1, .4, 2960], [.3, .9, 2950], [0, -.2, 2970], [.1, .2, 2960], [0, 1.1, 2950]];
const devices = { inverter: { name: 'Sigen Inverter' } }, moduleEntities = {};
const socAt = t => {
    const h = (t - MIDNIGHT) / 3600e3;
    if (h >= 0) return stored[Math.min(stored.length - 1, Math.round(h / STEP))] / CAP * 100;
    return h < -6 ? 79 + 6 * (h + 9.5) / 3.5 : stored[0] / CAP * 100 + (85 - stored[0] / CAP * 100) * -h / 6;
};
const cellTemp = (t, offset) => { const p = at((((t - MIDNIGHT) / 3600e3) % 24 + 24) % 24); return 22.6 + offset + .9 * Math.abs(p.bat) + .4 * Math.sin((t - MIDNIGHT) / 3600e3 / 3.8); };
MODULES.forEach(([socOffset, tempOffset, discharged], i) => {
    const n = i + 1, base = `sensor.sigen_battery_module_${n}_`, device = `module${n}`;
    devices[device] = { name: `Sigen battery module ${n}`, model: 'SigenStor BAT 8.0', serial_number: `BAT${n}`, via_device_id: 'inverter' };
    const soc = socAt(NOW) + socOffset, volts = s => 3.21 + .0019 * s + .002 * i;
    const add = (key, name, state, unit, series) => {
        const id = `${base}${name}_mysigen`;
        states[id] = { state, attributes: { unit_of_measurement: unit } };
        moduleEntities[id] = { entity_id: id, platform: 'sigen_mysigen', translation_key: `battery_module_${key}`, device_id: device };
        if (series) grid24[id] = series;
    };
    add('soc', 'state_of_charge', soc.toFixed(1), '%', times24.map(t => +(socAt(t) + socOffset).toFixed(1)));
    add('cell_temperature', 'average_cell_temperature', cellTemp(NOW, tempOffset).toFixed(1), '°C', times24.map(t => +cellTemp(t, tempOffset).toFixed(1)));
    add('cell_voltage', 'average_cell_voltage', volts(soc).toFixed(3), 'V', times24.map(t => +volts(socAt(t) + socOffset).toFixed(3)));
    add('discharged', 'total_energy_discharged', String(discharged), 'kWh', times24.map(t => discharged - (t < MIDNIGHT ? 10 : 0)));
    add('capacity', 'rated_capacity', (CAP / MODULES.length).toFixed(2), 'kWh');
});
const statistics = {
    'sensor.sigen_plant_total_pv_generation': 'pv', 'sensor.sigen_plant_total_discharged_energy_of_the_ess': 'discharge',
    'sensor.sigen_plant_total_imported_energy': 'imp', 'sensor.sigen_plant_total_charged_energy_of_the_ess': 'charge',
    'sensor.sigen_plant_total_exported_energy': 'exp', 'sensor.sigen_plant_total_charged_energy_of_the_evac': 'ac',
};
// The 7 days before, for the forecast's averages: 5-minute means of the PV and home power, the solar varying with
// each day's weather.
const means = { 'sensor.sigen_plant_pv_power': [], 'sensor.sigen_plant_consumed_power': [] };
// Each of those days' production, as daily statistics of the PV counter, and its solar forecast's states: the morning's,
// then the latest, revised towards the day's weather.
const FORECAST = 'sensor.energy_production_today', dailyPv = [], forecastStates = [];
const pvDay = Array.from({ length: 24 / STEP }, (_, i) => at(i * STEP + STEP / 2).pv * STEP).reduce((a, b) => a + b, 0);
const SUNS = [0.92, 1.04, 0.78, 1.08, 0.97, 0.88, 1.02];
SUNS.forEach((sun, i) => {
    const dayStart = MIDNIGHT - (7 - i) * 86400e3;
    for (let h = 0; h < 24; h += STEP) {
        const p = at(h + STEP / 2), start = dayStart + h * 3600e3;
        means['sensor.sigen_plant_pv_power'].push({ start, end: start + 300e3, mean: +(p.pv * sun).toFixed(3) });
        means['sensor.sigen_plant_consumed_power'].push({ start, end: start + 300e3, mean: +(p.home * (0.95 + 0.1 * ((i * 7) % 5) / 4)).toFixed(3) });
    }
    dailyPv.push({ start: dayStart, end: dayStart + 86400e3, change: +(pvDay * sun).toFixed(2) });
    forecastStates.push({ t: dayStart + 1800e3, v: +(pvDay * 0.97).toFixed(2) }, { t: dayStart + 13 * 3600e3, v: +(pvDay * (sun + 0.04)).toFixed(2) });
});
// The same days' energy, for the Week view: each hour's power from the day's solar (scaled by its weather) and home,
// the car charging after lunch on two days in three, the battery taking the surplus and supplying the evening and
// night until it runs low. Hourly and daily statistics of the lifetime counters and of the daily sensors; the daily
// ones include today.
const pastDay = (sun, car) => {
    let stored = 8;
    return Array.from({ length: 24 }, (_, h) => {
        const pv = STRINGS.reduce((a, _, i) => a + stringKw(i, h + .5), 0) * sun, ac = car && h >= 13 && h < 15 ? 7.2 : 0;
        const surplus = pv - homeKw(h + .5) - ac;
        let charge = 0, discharge = 0, imp = 0, exp = 0;
        if (surplus >= 0) { charge = Math.min(surplus, 2.5, CAP - stored); exp = surplus - charge; }
        else { discharge = h >= 17 || h < 6 ? Math.min(-surplus, stored - 4) : 0; imp = -surplus - discharge; }
        stored += charge - discharge;
        return { pv, ac, charge, discharge, imp, exp };
    });
};
const DAILY = { 'sensor.sigen_plant_daily_pv_energy': 'pv', 'sensor.sigen_plant_daily_grid_import_energy': 'imp', 'sensor.sigen_plant_daily_grid_export_energy': 'exp',
    'sensor.sigen_plant_daily_battery_charge_energy': 'charge', 'sensor.sigen_plant_daily_battery_discharge_energy': 'discharge' };
const pastHourly = {}, pastDaily = {};
for (const [id, key] of [...Object.entries(statistics), ...Object.entries(DAILY)]) {
    pastHourly[id] = [];
    pastDaily[id] = [];
    SUNS.forEach((sun, i) => {
        const dayStart = MIDNIGHT - (7 - i) * 86400e3, day = pastDay(sun, i % 3 !== 1);
        let total = 0;
        for (let h = 0; h < 24; h++) {
            const change = +day[h][key].toFixed(4);
            total += change;
            pastHourly[id].push({ start: dayStart + h * 3600e3, end: dayStart + (h + 1) * 3600e3, change });
        }
        // The solar is the day's production the forecast's figures use.
        pastDaily[id].push({ start: dayStart, end: dayStart + 86400e3, change: key === 'pv' ? dailyPv[i].change : +total.toFixed(3) });
    });
    pastDaily[id].push({ start: MIDNIGHT, end: MIDNIGHT + 86400e3, change: +sum(key).toFixed(3) });
}
// Today's forecast: a little above the day's production, hour by hour; tomorrow's, cloudier, as Forecast.Solar also
// gives the next day.
const FORECAST_TODAY = 1.06, FORECAST_TOMORROW = .81, whHours = {};
for (let h = 0; h < 48; h++) {
    const wh = Array.from({ length: 12 }, (_, i) => at(h % 24 + (i + .5) * STEP).pv * STEP).reduce((a, b) => a + b, 0) * (h < 24 ? FORECAST_TODAY : FORECAST_TOMORROW) * 1000;
    if (wh > 0) whHours[new Date(MIDNIGHT + h * 3600e3).toISOString()] = Math.round(wh);
}
states[FORECAST] = { state: (pvDay * FORECAST_TODAY).toFixed(2), attributes: { unit_of_measurement: 'kWh', device_class: 'energy' } };
forecastStates.push({ t: MIDNIGHT + 1800e3, v: +states[FORECAST].state });
const data = {
    // The Energy dashboard's grid connection, with a retailer's buy and sell price entities, shown under GRID.
    prefs: { energy_sources: [{ type: 'grid', stat_energy_from: 'sensor.sigen_plant_total_imported_energy', stat_energy_to: 'sensor.sigen_plant_total_exported_energy',
        stat_cost: null, entity_energy_price: 'sensor.amber_general_price', number_energy_price: null,
        stat_compensation: null, entity_energy_price_export: 'sensor.amber_feed_in_price', number_energy_price_export: null, cost_adjustment_day: 0 }], device_consumption: [] },
    states, devices, entities: { ...Object.fromEntries(Object.keys(states).map(id => [id, { entity_id: id }])), ...moduleEntities },
    times: samples.map(s => s.t), means, times24, grid24, inv24, dailyPv, forecastStates, whHours, pastHourly, pastDaily,
    history: Object.fromEntries(Object.entries(history).map(([id, v]) => [id, v.map(x => +x.toFixed(3))])),
    statistics: Object.fromEntries(Object.entries(statistics).map(([id, key]) => [id, intervals.map(r => ({ start: r.t, end: r.t + 300e3, change: +(r[key] * STEP).toFixed(4) }))])),
};
const config = {
    home_entities: LOADS.map(([id]) => id), pv_strings: STRINGS.map(s => s[0]),
    ac_charger_soc: 'sensor.car_soc', ac_charger_range: 'sensor.car_range', show_grid_voltage: true,
};

// [tag] is the card's element, [extra] its config beyond the shared one.
async function mount(page, style, tag = 'sigenergy-flow-card', extra = {}) {
    await page.setContent('<html><head><meta name="viewport" content="width=device-width,initial-scale=1"></head><body style="margin:0;padding:var(--pad);background:#0b0f14"></body></html>');
    await page.addScriptTag({ path: card, type: 'module' });
    await page.evaluate(({ data, config, style, tag }) => {
        const hass = {
            states: data.states, entities: data.entities, devices: data.devices, language: 'en', locale: { language: 'en', time_zone: 'server' }, themes: {},
            config: { currency: 'AUD', latitude: -33.87, longitude: 151.21, time_zone: 'Australia/Sydney', unit_system: { temperature: '°C' } },
            callApi: async (method, query) => {
                const ids = decodeURIComponent(query.split('filter_entity_id=')[1].split('&')[0]).split(',');
                const day = Date.parse(decodeURIComponent(query.split('history/period/')[1].split('?')[0])) < data.times[0] - 60e3;
                const rows = id => id === 'sensor.energy_production_today' ? [data.forecastStates.map(p => p.v), data.forecastStates.map(p => p.t)]
                    : data.grid24[id] ? [data.grid24[id], data.times24] : day && data.inv24[id] ? [data.inv24[id], data.times24] : [data.history[id], data.times];
                return ids.filter(id => rows(id)[0]).map(id => rows(id)[0].map((v, i) => ({ ...(i ? {} : { entity_id: id }), state: String(v), last_changed: new Date(rows(id)[1][i]).toISOString() })));
            },
            // A solar forecast integration (Forecast.Solar) for today's solar; the home's forecast uses the 7-day averages.
            callWS: async msg => {
                if (msg.type === 'energy/solar_forecast') return { 1: { wh_hours: data.whHours } };
                if (msg.type === 'energy/get_prefs') return data.prefs;
                // Today's lifetime counters have 5-minute statistics; the days before, hourly and daily ones.
                const hourly = Object.fromEntries(Object.keys(data.pastHourly).map(id => [id, [...data.pastHourly[id], ...(data.statistics[id] ?? [])]]));
                // The month's statistics, from the days'; the card finds each counter's first day from them.
                const monthly = Object.fromEntries(Object.entries(data.pastDaily).map(([id, days]) => [id, [{ start: Date.parse('2026-10-01T00:00:00+10:00'), change: days.reduce((sum, day) => sum + day.change, 0) }]]));
                const rows = msg.types.includes('mean') ? data.means : msg.period === 'day' ? data.pastDaily : msg.period === 'hour' ? hourly : msg.period === '5minute' ? data.statistics : msg.period === 'month' ? monthly : {};
                // As Home Assistant does, the period starting at the end is returned too.
                return Object.fromEntries(msg.statistic_ids.filter(id => rows[id]).map(id => [id, rows[id].filter(r => r.start >= Date.parse(msg.start_time) && r.start <= Date.parse(msg.end_time))]));
            },
        };
        const el = document.createElement(tag);
        el.setConfig({ ...config, ...(style ? { style } : {}) });
        el.hass = hass;
        document.body.append(el);
    }, { data, config: { ...config, ...extra }, style, tag });
    await page.waitForTimeout(1500);
}
async function hoverChart(page, time) {
    const p = await page.evaluate(({ time }) => {
        const svg = document.querySelector('sigenergy-flow-card').shadowRoot.getElementById('chart'), r = svg.getBoundingClientRect(), c = svg._chart;
        return { x: r.left + c.x(time) * r.width / c.width, y: r.top + r.height / 2 };
    }, { time });
    await page.mouse.move(p.x, p.y);
    await page.waitForTimeout(200);
}
async function hoverBar(page, index) {
    const p = await page.evaluate(({ index }) => {
        const svg = document.querySelector('sigenergy-flow-card').shadowRoot.getElementById('chart'), r = svg.getBoundingClientRect(), c = svg._chart;
        return { x: r.left + (c.left + c.slotWidth * (index + .5)) * r.width / c.width, y: r.top + r.height / 2 };
    }, { index });
    await page.mouse.move(p.x, p.y);
    await page.waitForTimeout(200);
}
async function openDialog(page, button) {
    // showModal() focuses the close button; the focus ring is left out of the screenshot.
    await page.evaluate(id => { const root = document.querySelector('sigenergy-flow-card').shadowRoot; root.getElementById(id).click(); root.activeElement?.blur(); }, button);
    await page.waitForTimeout(900);
}
async function selectStat(page, side, index) {
    await page.evaluate(({ side, index }) => document.querySelector('sigenergy-flow-card').shadowRoot.querySelector(`#statChart [data-side="${side}"][data-index="${index}"]`).dispatchEvent(new MouseEvent('click', { bubbles: true })), { side, index });
    await page.waitForTimeout(300);
}
async function statClip(page, pad) {
    const r = await page.evaluate(() => { const b = document.querySelector('sigenergy-flow-card').shadowRoot.getElementById('statPanel').getBoundingClientRect(); return { top: b.top + scrollY, height: b.height }; });
    const width = page.viewportSize().width;
    return { x: 0, y: r.top - pad, width, height: r.height + 2 * pad };
}

// A browser context whose GitHub requests (the cars, the double garage's overlays and the weather photos) are served from the repository.
async function newContext(browser, options) {
    const context = await browser.newContext(options);
    await context.route('https://raw.githubusercontent.com/**', route => {
        const file = path.join(ROOT, route.request().url().split('/main/')[1]);
        return fs.existsSync(file) ? route.fulfill({ path: file, contentType: 'image/avif' }) : route.fulfill({ status: 404 });
    });
    return context;
}

(async () => {
    const browser = await webkit.launch(process.env.WEBKIT ? { executablePath: process.env.WEBKIT } : {});
    const device = (width, height, pad, scale) => ({ viewport: { width, height }, deviceScaleFactor: scale, locale: 'en-AU', timezoneId: 'Australia/Sydney', pad });
    const shots = [
        { name: 'desktop', ...device(1000, 625, 11, 1.6) },
        { name: 'iphone', ...device(390, 844, 12, 2), mobile: true },
    ];
    for (const shot of shots) {
        for (const night of [false, true]) {
            const context = await newContext(browser, { viewport: shot.viewport, deviceScaleFactor: shot.deviceScaleFactor, locale: shot.locale, timezoneId: shot.timezoneId, isMobile: !!shot.mobile, hasTouch: !!shot.mobile });
            await context.clock.setFixedTime(NOW);
            const page = await context.newPage();
            page.on('pageerror', e => console.log('PAGEERROR', e.message));
            page.on('console', m => m.type() === 'error' && console.log('CONSOLE', m.text()));
            await mount(page, night ? 'night' : null);
            await page.evaluate(pad => document.body.style.setProperty('--pad', `${pad}px`), shot.pad);
            await page.waitForTimeout(500);
            const suffix = night ? '-night' : '';
            // The whole page fits in the viewport, so the pointer can reach the chart.
            const fullHeight = await page.evaluate(() => document.documentElement.scrollHeight);
            await page.setViewportSize({ width: shot.viewport.width, height: fullHeight });
            await page.waitForTimeout(400);
            if (shot.name === 'desktop') await hoverChart(page, Date.parse(process.env.HOVER || '2026-10-19T18:00:00+11:00'));
            await page.screenshot({ path: `${out}/${shot.name}-main${suffix}.png`, fullPage: true });
            await page.mouse.move(0, 0);
            await page.setViewportSize(shot.viewport);
            await page.waitForTimeout(400);
            // Energy statistics: desktop day SOLAR, desktop night LOAD, phone day GRID (export), phone night none.
            const pick = { 'desktop': night ? ['snk', 2] : ['src', 0], 'iphone': night ? null : ['snk', 4] }[shot.name];
            if (pick) await selectStat(page, ...pick);
            const statName = `stat-${shot.name === 'desktop' ? 'desk' : 'phone'}-${night ? 'night' : 'day'}`;
            await page.screenshot({ path: `${out}/${statName}.png`, clip: await statClip(page, shot.pad), fullPage: true });
            if (!night) {
                for (const [file, button] of [['solar', 'pvButton'], ['grid', 'gridButton'], ['home', 'homeButton'], ['energy', 'capacity'], ['battery', 'batteryButton']]) {
                    await page.evaluate(() => scrollTo(0, 0));
                    await openDialog(page, button);
                    await page.screenshot({ path: `${out}/${shot.name}-${file}.png` });
                    await page.evaluate(() => document.querySelector('sigenergy-flow-card').shadowRoot.querySelectorAll('dialog[open]').forEach(d => d.close()));
                }
                // The battery modules, from the SigenStor in the photo.
                await page.evaluate(() => { const root = document.querySelector('sigenergy-flow-card').shadowRoot; root.getElementById('modulesHit')?.dispatchEvent(new MouseEvent('click', { bubbles: true })); root.activeElement?.blur(); });
                await page.waitForTimeout(900);
                await page.screenshot({ path: `${out}/${shot.name}-modules.png` });
                await page.evaluate(() => document.querySelector('sigenergy-flow-card').shadowRoot.querySelectorAll('dialog[open]').forEach(d => d.close()));
                // The week before, its energy metrics bars, with the desktop's tip on its third day.
                await page.evaluate(() => {
                    const root = document.querySelector('sigenergy-flow-card').shadowRoot, range = root.getElementById('statRange');
                    range.value = 'Week';
                    range.dispatchEvent(new Event('change'));
                    root.getElementById('statPrev').click();
                });
                await page.waitForTimeout(900);
                await page.setViewportSize({ width: shot.viewport.width, height: await page.evaluate(() => document.documentElement.scrollHeight) });
                await page.waitForTimeout(400);
                if (shot.name === 'desktop') await hoverBar(page, 2);
                await page.screenshot({ path: `${out}/${shot.name}-week.png`, fullPage: true });
            }
            await context.close();
        }
    }
    // The standalone cards, as a dashboard column would show them, and on a phone.
    const solo = [
        ['scene', 'sigenergy-flow-scene', {}],
        ['battery', 'sigenergy-flow-battery', {}],
        ['statistics', 'sigenergy-flow-statistics', {}],
        ['statistics-month', 'sigenergy-flow-statistics', { period: 'month', show_period_picker: false }],
        ['metrics', 'sigenergy-flow-metrics', { period: 'week' }],
        ['sankey', 'sigenergy-flow-sankey', { period: 'last_7_days' }],
    ];
    for (const shot of [{ name: 'column', ...device(520, 400, 11, 1.6) }, shots[1]]) {
        for (const [file, tag, extra] of solo) {
            const context = await newContext(browser, { viewport: shot.viewport, deviceScaleFactor: shot.deviceScaleFactor, locale: shot.locale, timezoneId: shot.timezoneId, isMobile: !!shot.mobile, hasTouch: !!shot.mobile });
            await context.clock.setFixedTime(NOW);
            const page = await context.newPage();
            page.on('pageerror', e => console.log('PAGEERROR', file, e.message));
            page.on('console', m => m.type() === 'error' && console.log('CONSOLE', file, m.text()));
            await mount(page, null, tag, extra);
            await page.evaluate(pad => document.body.style.setProperty('--pad', `${pad}px`), shot.pad);
            await page.waitForTimeout(500);
            const height = Math.ceil(await page.evaluate(({ tag, pad }) => document.querySelector(tag).getBoundingClientRect().bottom + pad, { tag, pad: shot.pad }));
            await page.setViewportSize({ width: shot.viewport.width, height: Math.max(height, shot.viewport.height) });
            await page.waitForTimeout(400);
            await page.screenshot({ path: `${out}/${shot.name}-solo-${file}.png`, clip: { x: 0, y: 0, width: shot.viewport.width, height } });
            await context.close();
        }
    }
    // The double garage, with both chargers in use.
    {
        const context = await newContext(browser, { viewport: { width: 1000, height: 625 }, deviceScaleFactor: 1.6, locale: 'en-AU', timezoneId: 'Australia/Sydney' });
        await context.clock.setFixedTime(NOW);
        const page = await context.newPage();
        page.on('pageerror', e => console.log('PAGEERROR', 'double', e.message));
        const dc = 'sensor.sigen_inverter_dc_charger_output_power', idle = data.states[dc];
        data.states[dc] = kw(6.5);
        await mount(page, null, 'sigenergy-flow-scene', { garage: 'double', car: 'byd-atto3-orange', car_2: 'model-y-glacier-blue' });
        data.states[dc] = idle;
        await page.evaluate(pad => document.body.style.setProperty('--pad', `${pad}px`), 11);
        await page.waitForTimeout(1500);
        const height = Math.ceil(await page.evaluate(() => document.querySelector('sigenergy-flow-scene').getBoundingClientRect().bottom + 11));
        await page.screenshot({ path: `${out}/desktop-double-garage.png`, clip: { x: 0, y: 0, width: 1000, height } });
        await context.close();
    }
    // The weather's scene, snowing.
    {
        const context = await newContext(browser, { viewport: { width: 1000, height: 625 }, deviceScaleFactor: 1.6, locale: 'en-AU', timezoneId: 'Australia/Sydney' });
        await context.clock.setFixedTime(NOW);
        const page = await context.newPage();
        page.on('pageerror', e => console.log('PAGEERROR', 'weather', e.message));
        const id = 'weather.forecast_home', clear = data.states[id];
        data.states[id] = { state: 'snowy', attributes: { ...clear.attributes, temperature: -1.5 } };
        await mount(page, null, 'sigenergy-flow-scene');
        data.states[id] = clear;
        await page.evaluate(pad => document.body.style.setProperty('--pad', `${pad}px`), 11);
        await page.waitForTimeout(1500);
        const height = Math.ceil(await page.evaluate(() => document.querySelector('sigenergy-flow-scene').getBoundingClientRect().bottom + 11));
        await page.screenshot({ path: `${out}/desktop-weather-snowy.png`, clip: { x: 0, y: 0, width: 1000, height } });
        await context.close();
    }
    await browser.close();
    console.log(`${out}: today's totals (kWh)`, JSON.stringify({ pv: sum('pv').toFixed(2), imp: sum('imp').toFixed(2), exp: sum('exp').toFixed(2), charge: sum('charge').toFixed(2), discharge: sum('discharge').toFixed(2), ac: sum('ac').toFixed(2) }));
})().catch(error => { console.error(error.message); process.exit(1); });
