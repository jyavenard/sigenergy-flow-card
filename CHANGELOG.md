# Changelog

Each release is tagged `vN` on GitHub; HACS offers the newest release as the update.

## v92

- The card speaks Spanish ([#48](https://github.com/jyavenard/sigenergy-flow-card/pull/48)).
- German shows "Insgesamt" for Lifetime ([#49](https://github.com/jyavenard/sigenergy-flow-card/pull/49)).
- Without `pv_strings`, the PV strings take their names from Sigenergy ESS's devices.
  - A name you gave the device shows as is.
  - So does a name set by `sigen.set_pv_string_names`, e.g. from the mySigen app.
  - A string keeps PV1, PV2… while its device has its default name.
  - With several inverters, a string takes a name only when every inverter gives it the same one.
- The SigenStor dialog's inverter chart leaves a gap while a reading is unavailable.
  - It kept the last reading. While the AC or battery power was unavailable, all the solar showed as loss, at 0% efficiency.

## v91

- The card speaks Dutch ([#47](https://github.com/jyavenard/sigenergy-flow-card/pull/47)).
- A new translation no longer waits for a release.
  - The card takes its language's file from its own release, else from the main branch on GitHub.
  - A file from main, or the lack of one, is looked up again once a day. A merged translation or a correction shows within a day or so.
  - The release's own file is kept in the browser until the card's version changes, as before.
- `translations` takes a language, e.g. `translations: nl`, to show the card in it whatever your profile's language. `en` keeps it in English.
  - `NL`, `nl-nl` and `nl_NL` work too. A region without a file of its own falls back to its language.

## v90

- `car_shown` and `car_shown_2` accept an `input_boolean` helper.
- The README's garage automation shows each car in the right bay.
  - It used one car tracker per bay. Once the cars swapped chargers, a bay followed the other car's tracker. A car far from home could show in one bay while the car charging in the other was hidden.
  - The automation now reads both cars' trackers. It writes each bay's car into a text helper and whether a car is there into a toggle helper, which `car_shown` reads.
  - A car connected to a charger shows at that charger, plugged in. A car that's home and not connected parks in its own bay, or in the free one.
  - Update yours from the README: two toggle helpers, the new YAML, and `car_shown`/`car_shown_2` pointing at the toggles.
- The card finds PV strings that Sigenergy ESS 2.1.2 has renamed, e.g. with names from the mySigen app.
  - Once Home Assistant recreated their entity IDs from the new names (`sensor.ne_power`), the PV Strings dialog showed no string.
  - Each string is found through its inverter and number, so strings with the same name on two inverters stay apart.

## v89

- The card speaks German ([#46](https://github.com/jyavenard/sigenergy-flow-card/pull/46)).
- Times follow your Home Assistant profile's **Time format**: 12 or 24 hours, else your language's way. They followed the browser's locale.
  - This covers the update time, sunrise and sunset, the chart tip and the missing-data notes.
  - A profile set to System keeps the browser's format.
  - Home Assistant has no Australian English. With the profile in English, times read "2:30 PM", unless its Time format is System.
- New option `time_format`: `12`, `24`, or a locale such as `en-AU`, for the card's times. `auto`, the default, follows the profile.

## v88

- The card speaks French. Its text follows the language of your Home Assistant profile.
  - Each language is a file in `translations/`. The card fetches its file from GitHub once per version and keeps it in the browser.
  - Without a translation for your language, or without a connection to GitHub, the card stays in English.
  - Entity names and states come from Home Assistant, in your language.
  - Numbers and dates still follow the browser's locale.
- New option `translations`: the URL of a translation file, to try one before it is released, or a mapping of English text to your own.
- Translations are welcome. `translations/README.md` explains how to write one.
- `tools/check-translations.js` checks a translation: unknown keys, placeholders, forbidden characters. It warns about text likely too wide for its place on a desktop or a phone.

## v87

- The card finds Sigenergy ESS entities whatever language Home Assistant built their IDs in ([#44](https://github.com/jyavenard/sigenergy-flow-card/issues/44)).
  - With many server languages (German, French, Spanish, Dutch, Swedish and others), Home Assistant names new entity IDs in that language, e.g. `sensor.sigen_plant_pv_leistung`. The card found nothing.
  - It now finds each entity by its device and translation key. That needs Sigenergy ESS 2.0 or later.
  - Entity IDs you renamed are found too.
  - So are a second inverter and a second AC charger whose IDs no longer contain their device's name.
- While a generator on the Sigen Gateway runs, GRID shows **GENERATOR**, its power and "Running", as Sigenergy's app does ([#43](https://github.com/jyavenard/sigenergy-flow-card/issues/43)). This support is preliminary.
  - It shows while `grid_status` reports the generator: Sigenergy ESS 2.1.1's On Generator, or sigenergy2mqtt's "Unknown Status: 3".
  - It also shows while `generator_power` reads above 25 W, or while the generator's lifetime energy rises.
  - No integration reads the generator's power. The card shows what the home, the battery and the chargers take beyond the solar and the grid. `generator_power` sets an entity instead.
  - New `entities:` keys: `generator_power` and `stat_generator`.
  - The Energy statistics don't show the generator yet.
- With several inverters, the SigenStor dialog adds them all up ([#41](https://github.com/jyavenard/sigenergy-flow-card/issues/41)).
  - It read the first inverter's PV strings and AC power, but the whole plant's battery. Its intake, loss and efficiency mixed one inverter with every battery.
  - The intake adds up every inverter's PV strings, and the AC output their active power.
  - The live figures, the chart, the AC round trip and the scene's efficiency use the totals. The labels read "Inverters'".
  - A set `inverter_active_power` or `inverter_loss_power` still replaces the sum.
  - The battery modules dialog shows one inverter at a time. ‹ and › beside Real time info pick it.
- An `entities:` key at the root of the configuration, e.g. `inverter_active_power`, shows an error saying it goes under `entities:`. The card used to ignore it and read the default entity.
- New cars: a BYD Atto 1 in Arctic Blue, a Hyundai Kona Electric in Red ([#42](https://github.com/jyavenard/sigenergy-flow-card/issues/42)) and a Leapmotor B10 in Starry Night Blue. Cars load from GitHub, so they already show with v86.
- `tools/requirements.txt` lists what the image tools need: Pillow with AVIF, and NumPy. The README explains how to install them.

## v86

- The Power and Energy metrics chart takes a height ([#37](https://github.com/jyavenard/sigenergy-flow-card/issues/37)).
  - `metrics: { chart_height: 300 }` sets it in pixels, from 120 to 800.
  - The default is 270 px, 100 px more than before.
  - The curves and bars use the extra height. The labels keep their size.
  - The chart's options go under `metrics:`. The `sigenergy-flow-metrics` card takes them at the root.
- Power metrics draw 1-minute averages instead of every reading, so the lines are much less jagged.
  - `metrics: { average: 5 }` sets the minutes: 1, 2, 5, 10, 15, 30 or 60.
  - `0` draws every reading, as before.
  - Each reading counts for the time until the next one.
  - The forecasts and the hourly averages of older days are unchanged.
  - The SigenStor dialog's inverter chart uses the same `average`, at least 1 minute.
- Power metrics shade each line down to zero. `metrics: { fill: false }` draws lines only.
- `metrics: { load_positive: true }` draws the loads above zero ([#38](https://github.com/jyavenard/sigenergy-flow-card/issues/38)).
  - Home, EVAC and EVDC go above zero, with their forecast.
  - Battery charging and grid export stay below.
  - The SigenStor dialog's inverter chart follows the same option.
- With `load_positive`, the Energy metrics bars show what the home used, and where it came from.
  - Above zero: the energy Home, EVAC and EVDC used, split into From solar, From battery, From EVDC and From grid.
  - Below zero: what charged the battery (lighter), then what was exported (darker), each split by source, e.g. Solar → battery or Battery → grid.
  - Each colour is the source the energy came from.
  - The split is the same estimate as the Energy statistics diagram, from hourly data (daily for Year and Lifetime).
  - In the current week or month, a dashed frame shows the day's solar, recorded and forecast. While it tops the bar, solar is expected to cover the day's use.
- With a charger, a **Total load** line adds up Home, EVAC and EVDC. It's below zero with the other loads, or above with `load_positive`.
- HOME computed without a home sensor, or with `home_includes_ac_charger`, no longer climbs slowly before a charger starts ([#38](https://github.com/jyavenard/sigenergy-flow-card/issues/38)). Each recorded value holds until the next one.
- A line shows the battery's state of charge, on a right-hand axis from 0 to 100 %. `metrics: { soc: false }` hides it.
- The solar forecast covers the whole day.
  - Today's dashed solar line starts at midnight, behind the solar produced.
  - Before now, the tooltip shows it as **Solar forecast**.
  - A previous day shows its forecast too. It comes from the recorded history of the forecast's sensor for the current hour, from Forecast.Solar or Solcast.
  - That needs the recorder's history, kept 10 days by default.
- Grid is one line: import above zero, export below.
  - It was two lines, one per sensor.
  - The idle sensor's line could slope across a long time with no recorded change.
- EVDC shows only while a vehicle is connected.
  - A charger idling at a few watts no longer draws a line or counts in Total load.
  - "charging" and "discharging" show from 25 W instead of 5 W.
- The scale fits each side of zero separately, on Power metrics and on the Energy metrics bars. A day that stays mostly above zero uses most of the height.
  - The gridlines are 1, 2 or 5 × 10ⁿ kW apart.
  - Power metrics' scale only grows during the day.
- Home comes before EVAC in the legend and the tooltip.
- The chart tooltips:
  - show each period's average, and its peak (▲) when the peak stands out, so a short spike stays visible;
  - show a time range, e.g. "11:00–11:05", only for periods longer than a minute and wide enough to point at;
  - line up peaks and values in columns, with tighter line spacing;
  - highlight the row of the curve or bar segment under the pointer;
  - key forecast rows with a dash, as the chart draws them.
- A dialog chart with nothing to show, e.g. "Battery SOC not configured", no longer keeps the chart drawn before.
- When the recorder's history fails, the SigenStor dialog's inverter chart says "Recorder history unavailable", as the other charts do.
- The stored energy under Battery level and in the Battery energy dialog uses the browser's number format, like the card's other kWh values.

## v86-pre4

- Total load no longer climbs before a charger starts ([#38](https://github.com/jyavenard/sigenergy-flow-card/issues/38)).
  - A charger recorded at 0 overnight, then at 3.16 kW at 07:30, made Total load rise slowly to 3.2 kW over the night.
  - Each recorded value now holds until the next one.
  - The same fix applies to HOME computed without a home sensor, and to `home_includes_ac_charger`.
- The Total load line shows whenever there is a charger, not only with `load_positive`. By default it's below zero, with the other loads.

## v86-pre3

- With `load_positive`, the Energy metrics bars show what the home used, and where it came from.
  - Above zero: the energy Home, EVAC and EVDC used, split into From solar, From battery, From EVDC and From grid.
  - Below zero: what charged the battery (lighter), then what was exported (darker), each split by source, e.g. Solar → battery or Battery → grid.
  - Each colour is the source the energy came from.
  - The split is the same estimate as the Energy statistics diagram, from hourly data (daily for Year and Lifetime).
  - In the current week or month, a dashed frame shows the day's solar, recorded and forecast. While it tops the bar, solar is expected to cover the day's use.
- The Energy metrics bars fit each side of zero, as Power metrics do.
- Pointing at a curve, or at a bar segment, highlights its row in the tooltip.
- Forecast rows in the tooltips have a dashed key, as the chart draws them.
- The tooltip shows a time range only for periods longer than a minute, wide enough to point at.

## v86-pre2

- Power metrics draw 1-minute averages instead of every reading, so the lines are much less jagged.
  - `metrics: { average: 5 }` sets the minutes: 1, 2, 5, 10, 15, 30 or 60.
  - `0` draws every reading, as before.
  - Each reading counts for the time until the next one.
  - The forecasts and the hourly averages of older days are unchanged.
- The tooltip shows each period's average, and its peak (▲) when the peak stands out.
  - The peak keeps a short spike visible.
  - The time shows as a range, e.g. "11:00–11:05", only when a period is wider than a pixel.
- The SigenStor dialog's inverter chart uses the same `average`, at least 1 minute.
- The chart tooltips are more compact.
  - Peaks and values line up in columns.
  - The line spacing is tighter.

## v86-pre1

- The Power and Energy metrics chart takes a height ([#37](https://github.com/jyavenard/sigenergy-flow-card/issues/37)).
  - `metrics: { chart_height: 300 }` sets it in pixels, from 120 to 800.
  - The default is 270 px, 100 px more than before.
  - The curves and bars use the extra height. The labels keep their size.
  - The chart's options go under `metrics:`. The `sigenergy-flow-metrics` card takes them at the root.
- Power metrics shade each line down to zero. `metrics: { fill: false }` draws lines only.
- `metrics: { load_positive: true }` draws the loads above zero ([#38](https://github.com/jyavenard/sigenergy-flow-card/issues/38)).
  - Home, EVAC and EVDC go above zero, with their forecast.
  - Battery charging and grid export stay below.
  - With a charger, a **Total load** line adds them up.
  - The SigenStor dialog's inverter chart follows the same option.
- A line shows the battery's state of charge, on a right-hand axis from 0 to 100 %. `metrics: { soc: false }` hides it.
- The solar forecast covers the whole day.
  - Today's dashed solar line starts at midnight, behind the solar produced.
  - Before now, the tooltip shows it as **Solar forecast**.
  - A previous day shows its forecast too. It comes from the recorded history of the forecast's sensor for the current hour, from Forecast.Solar or Solcast.
  - That needs the recorder's history, kept 10 days by default.
- Grid is one line: import above zero, export below.
  - It was two lines, one per sensor.
  - The idle sensor's line could slope across a long time with no recorded change.
- EVDC shows only while a vehicle is connected.
  - A charger idling at a few watts no longer draws a line or counts in Total load.
  - "charging" and "discharging" show from 25 W instead of 5 W.
- The scale fits each side of zero separately. A day that stays mostly above zero uses most of the height.
  - The gridlines are 1, 2 or 5 × 10ⁿ kW apart.
  - The scale only grows during the day.
- Home comes before EVAC in the legend and the tooltip.

## v85

- The grid details show the grid sensor's voltage and current on each phase.
  - They come from Modbus protocol V2.10. Only SigenStor and Sigen Hybrid report them.
  - They need Sigenergy ESS 2.1.0, or sigenergy2mqtt 2026.11.26 or later. Enable the plant's grid phase voltage and current entities.
  - The columns are the grid voltage, grid current, apparent power and grid power.
  - Without them, the inverter's readings show, as before.
  - New `entities:` keys: `grid_sensor_phase_a_voltage`, `grid_sensor_phase_a_current`, and the same for phases B and C.
- The grid sensor reports the current without a direction. The card gives it the sign of the phase's grid power: positive while importing, negative while exporting.
- Tapping a value in the grid details charts its whole column, one line per phase.
- The phase count and the voltage beside GRID use the grid sensor's voltage when it exists.
- The card shows the power limits that apply.
  - Sigenergy ESS 2.1.0's "Apply ESS and PV limits in all EMS modes" switch (Modbus V2.10), or Remote EMS, puts the stored charge, discharge and PV limits in force.
  - While one is in force, a gauge shows beside SigenStor's power (charge and discharge) or SOLAR's (PV). It's green, and turns amber once the power reaches the limit.
  - The grid export and import limits apply in every EMS mode. A gauge beside GRID shows, in amber, when one is reached.
  - Each reading's dialog names the limit and its value, e.g. "Charge limit 2.50 kW (reached)".
  - The battery modules dialog lists the battery and PV limits in force.
  - Both integrations create these entities disabled. The README lists them.
  - New `entities:` keys: `ess_charge_limit`, `ess_discharge_limit`, `pv_power_limit`, `power_limits_switch`, `remote_ems`, `grid_export_limit` and `grid_import_limit`.
- The README's garage automation says to check each entity ID. Since Home Assistant 2026.8, new IDs can start with the device's area, and a missing entity silently stops the automation.

## v84

- Tap the SigenStor in the photo to see each battery module, as in the mySigen app, without tapping each module.
  - It draws the stack: the inverter, the DC charger, then each module filled to its charge level.
  - Above the stack: the solar, battery and grid power.
  - Beside each module: its state of charge, average cell temperature and voltage, total energy discharged, and cycles (energy discharged over rated capacity).
  - Tap a reading, other than cycles, to chart it for every module over the last 24 hours.
- The modules come from mySigen, through either:
  - the [Sigenergy ESS – mySigen cloud](https://github.com/TypQxQ/Sigenergy-Local-Modbus-mySigen) add-on;
  - sigenergy2mqtt with its Cloud access set up. Enable each module's Rated Battery Capacity sensor for the cycles, and the inverter's Active Power for its power.
- Without either, the photo isn't clickable. There is nothing to configure.
- The card finds Sigenergy ESS entities whose IDs don't start with the default name ([#34](https://github.com/jyavenard/sigenergy-flow-card/issues/34)).
  - Since 2026.8, Home Assistant puts a device's area in front of its new entity IDs, e.g. `sensor.garage_sigen_plant_pv_power`.
  - New installs with their devices in an area showed every reading empty.
  - Each device is found by itself. The plant, the inverter, each PV string and each charger can be in a different area.
  - A device you renamed is found too, whether or not you recreated its entity IDs.
  - An install upgraded from Sigenergy Local Modbus 1.x keeps the DC charger's old output power name, which recreated IDs carry. The card finds it.
  - Entities set under `entities:` are used as written.
- The README lists the sensors to enable for the battery modules dialog, for each integration.

## v84-pre2

Pre-release, for testing.

- The card finds Sigenergy ESS entities whose IDs start with the device's area ([#34](https://github.com/jyavenard/sigenergy-flow-card/issues/34)).
  - Since 2026.8, Home Assistant puts a device's area in front of its new entity IDs, e.g. `sensor.garage_sigen_plant_pv_power`.
  - New installs with their devices in an area showed every reading empty.
  - Each device is found by itself, with its own area. A device you renamed is found too.
  - Entities set under `entities:` are used as written.

## v84-pre1

Pre-release, for testing.

- Tap the SigenStor in the photo to see each battery module, as in the mySigen app, without tapping each module.
  - It draws the stack: the inverter, the DC charger, then each module filled to its charge level.
  - Beside each module: its state of charge, average cell temperature and voltage, total energy discharged, and cycles (energy discharged over rated capacity).
  - Tap a reading, other than cycles, to chart it for every module over the last 24 hours.
- The modules come from mySigen, through either:
  - the [Sigenergy ESS – mySigen cloud](https://github.com/TypQxQ/Sigenergy-Local-Modbus-mySigen) add-on;
  - sigenergy2mqtt with its Cloud access set up. Enable each module's Rated Battery Capacity sensor for the cycles.
- Without either, the photo isn't clickable. There is nothing to configure.

## v83

- A dialog opens again after you leave the view while it is open and come back ([#33](https://github.com/jyavenard/sigenergy-flow-card/issues/33)). Leaving the view by the browser's Back button, or by swiping in the Companion app, left it unable to reopen until a reload.
- New car: a Polestar 2 in Storm ([#32](https://github.com/jyavenard/sigenergy-flow-card/pull/32)). Cars load from GitHub, so it already shows with v82.
- The README is reorganised. It calls the integration Sigenergy ESS, its name in Marketplace.

## v82

- Off grid, GRID and its line are hidden, and the title ends with "(Off Grid)". This follows `grid_status`, which both integrations enable by default. Off grid, GRID used to read "0 W · Idle", like a balanced on-grid system.
- On a new Sigenergy ESS 2.0 install, the DC charger shows in Energy statistics and Energy metrics again, with its lifetime line, and tapping it opens its power limit ([#31](https://github.com/jyavenard/sigenergy-flow-card/issues/31)). 2.0 renamed three of its entities. The card now finds both the old and the new names.
- The README lists the sensors to enable for each integration, under Installation.

## v81

- Energy statistics greys out a source or consumer that wasn't used in the period, with 0 kWh beside it, like the mySigen app does ([#30](https://github.com/jyavenard/sigenergy-flow-card/issues/30)). An off-grid system's GRID no longer looks in use. A total that rounds to 0.00 kWh counts as unused.
- The battery's remaining time shows "over 99h" from 100 hours ([#29](https://github.com/jyavenard/sigenergy-flow-card/issues/29)). It was hidden, so a slow charge into a large battery showed just "Charging". In a narrow column, the time now wraps as a whole after the status.
- Power metrics and the dialogs' charts draw a day of 1-second readings ([#16](https://github.com/jyavenard/sigenergy-flow-card/pull/16)). With that many points, Chrome showed "Recorder history unavailable" although the history had loaded. A chart that fails to draw now logs the error to the browser console.
- New cars: a BYD Seal in Indigo Grey and a Peugeot E-3008 in Ingaro Blue ([#17](https://github.com/jyavenard/sigenergy-flow-card/pull/17)), an Audi Q4 e-tron in Black and a Tesla Model Y in Stealth Grey ([#19](https://github.com/jyavenard/sigenergy-flow-card/pull/19)), and a Mazda CX-80 PHEV in Machine Grey Metallic ([#23](https://github.com/jyavenard/sigenergy-flow-card/pull/23)). Cars load from GitHub, so they already show with v80.

## v80

- The SigenStor dialog shows two battery round trip calculations:
  1. **(AC)** is what you get back for what you put in, inverter included. It is lower than the DC figure, mostly because of the inverter's own consumption. That weighs most on a low-power discharge at night. Hours without the inverter's statistics are left out and marked ⚠.
  2. **(DC)** is the battery alone, as v79 showed it. It is typically in the high 90s.
- The dialog's summary shows the inverter's AC output, and where its intake comes from: solar DC, the battery, a car on the DC charger (V2X), or AC drawn. Several can feed it at once.
- The summary and the efficiency beside SigenStor show the current readings, like the battery's power. They were 5-minute means. The chart still shows 5-minute means, as its heading says.
- The chart's tip shows the 5-minute period under the pointer, e.g. 11:30–11:35. It used to show an interpolated value for every minute. It also lists the intake's solar DC and the car's V2X. A negative loss, when readings are briefly out of step, is labelled.
- The chart's tip no longer shows a value in a gap or after a line ends. Overnight, it kept showing the strings' last few watts and the efficiency's last value.

## v79

- Tapping SigenStor opens a **SigenStor** dialog ([#28](https://github.com/jyavenard/sigenergy-flow-card/issues/28)). It shows the battery's power and state of charge, the inverter's intake, loss and efficiency, and the battery's round trip over the last 30 days (from the lifetime counters, less the energy it gained; days without statistics are left out and marked ⚠). Its chart draws the last 24 hours as 5-minute means: the inverter's intake, its AC power (output, or drawn from the house and grid), the battery, the DC charger when it ran, the loss, and the efficiency on a right-hand axis; at any time the intake is the AC output plus what charges the battery and the vehicle plus the loss. Today's state of charge chart, which the percentage beside SigenStor used to open on its own, follows.
- The inverter's loss is what it takes in on its DC side (the PV strings, the battery and a vehicle on the DC charger) and any AC it draws, less what it delivers. Sigenergy's PV power and PV energy figures are measured after conversion and carry no loss, so the card reads the strings' power (voltage × current) from the `pv_strings` entities; the inverter's own consumption (fans, electronics, lights) makes the efficiency drop at low power. The new `show_inverter_efficiency: true` shows it beside SigenStor's power, e.g. **553 W (η 68%)**, as a 5-minute mean. The new `inverter_active_power` key is the inverter's AC power (`sensor.sigen_inverter_active_power` with Sigenergy Local Modbus); with sigenergy2mqtt, the new `inverter_loss_power` key takes its **Self-Consumed Power** sensor, which gives the loss. Only the first inverter is covered by default; the README explains how to cover several.
- `flow_line_scale` makes the flow lines and their moving highlights thicker or thinner, e.g. `1.5` for half as thick again ([#26](https://github.com/jyavenard/sigenergy-flow-card/issues/26)).
- With your own grid import and export sensors, GRID shows the import less the export ([#27](https://github.com/jyavenard/sigenergy-flow-card/issues/27)). It showed the import whenever it was above 0, so a three-phase meter importing on one phase while exporting on the other two read as importing.

## v78

- The charger readings sit in the bottom row, their tops level with SigenStor and GRID, whenever they fit there, on phones too ([#24](https://github.com/jyavenard/sigenergy-flow-card/issues/24)). Each one starts as close as it fits to its charger on the garage wall, with a line from the charger, as in Sigenergy's app; every line in the row ends at the same level, below the lowest reading. Whether they fit is decided from their longest form (charging, with the vehicle's SOC and range), so they don't move as the charger's state changes; the row rises a little to make room if needed. Readings that don't fit (e.g. two chargers on a narrow phone) stand at the left of the garage, which leaves the car in view; on a phone, a single charger's reading used to stand over the car. The double garage's readings line up by their tops too, and GRID's text keeps the same gap from its line as the others.
- GRID shows the current electricity price beside the direction, e.g. **Importing · 28.1¢/kWh**, and the sell price while exporting ([#22](https://github.com/jyavenard/sigenergy-flow-card/issues/22)). By default the prices are the Energy dashboard's (each grid connection's cost tracking and compensation, an entity or a static price); with one grid connection per tariff, the price is the utility meter tariff collecting now. The new `grid_import_price` and `grid_export_price` entities keys take other sensors, such as Amber's, or `false` to hide the price. Prices per kWh in dollars, euros, pounds or Scandinavian crowns show in cents, pence or øre.
- A second Sigenergy AC charger shows as **AC CHARGER 2** and takes the double garage's other bay, with its car, cable and charging light ([#21](https://github.com/jyavenard/sigenergy-flow-card/issues/21)). `garage: auto` gives the double garage for two AC chargers as well as AC + DC, and `car_2`, `car_shown_2` and `car_charging_2` drive the second charger's car. The card finds the second charger's entities with both integrations (they're numbered by its Modbus address); the new `ac_charger_power_2`, `ac_charger_state_2`, `ac_charger_total_energy_2`, `ac_charger_vehicle_soc_2` and `ac_charger_vehicle_range_2` keys set them instead. The Power metrics' EVAC line, HOME's balance and `home_includes_ac_charger` add both chargers' power; when the EVAC counter falls back to the first charger's energy consumed, Energy statistics and Energy metrics add the second's.
- The AC charger's vehicle range shows its sensor's unit, e.g. "242 mi", where it always said km ([#20](https://github.com/jyavenard/sigenergy-flow-card/issues/20)).
- With the DC charger hidden (`dc_charger_power: false`), a vehicle connected to it no longer shows the AC charger's cable plugged in and its light on.
- The double garage's added solar panels alternate like the existing ones instead of repeating one reflection, and sit at the same height; the weather photos no longer show a light band along the new bay's ridge, and the cloudy photo is lighter. These photos load from GitHub, so they already show with v77.

## v77

- The scene follows the weather: with the `weather` entity reporting cloud, fog, rain, storms, hail, snow or wind, the house is shown in that weather, by day and at night, the built-in car and the double garage included ([#15](https://github.com/jyavenard/sigenergy-flow-card/issues/15)). The photos are loaded from GitHub like the cars, when the weather changes; until one has loaded, or if it can't, the card keeps the photo it shows. Sunny and clear nights keep the usual photos, and the new `weather_scene: false` keeps them always.
- The grid details name what each column measures: Inverter voltage, Inverter current and Inverter power come from the first inverter's AC terminals, and Grid power from the grid sensor. The inverter's apparent power next to the meter's active power read as the grid's, and could look larger than it.

## v76

- The charger on the garage wall shows whether the car is plugged in. While the car shows and a vehicle is connected (the same tests that show the car, including `car_charging`), the holster is empty, the cable runs along the floor under the car and a green bar lights the top half of the charger's front. While the charger also has power or reads Charging, the bar runs the whole front and glows, pulsing (steady with reduced motion). Otherwise the cable hangs in a loop as before, including with `car_shown: true` and nothing connected.
- A third-party charger can take the AC charger's place: point the AC charger's keys at its entities, and set the new `home_includes_ac_charger: true`. Sigenergy counts a charger it doesn't manage as part of the home, so the option deducts its power from HOME, the Power metrics' Home line and the home's forecast. The README has a section with an example; a plug sensor goes in `car_charging`, since `ac_charger_state` only knows Sigenergy's states.
- `car_shown` and `car_shown_2` also take a `device_tracker`, such as the car's location: the car shows while it is home.
- The battery's remaining time counts down to the Backup SOC while discharging on grid, where the battery stops, and to the discharge cut-off SOC off grid (from the new `grid_status` entity), and names the SOC it counts to: with 20.8% left and a 20% Backup SOC, it reads "Discharging (0h03m to 20%)" where it read "Discharging (remaining time: 1h16m)" ([#14](https://github.com/jyavenard/sigenergy-flow-card/issues/14)). Charging and idle name theirs too, e.g. "Charging (5h48m to 100%)". **Enable the cut-off and backup SOC entities** for this: Sigenergy Local Modbus disables Charge Cut-Off SOC, Discharge Cut-Off SOC and ESS Backup State of Charge by default, and without them the time counts to 100% and 0% (sigenergy2mqtt enables its own). The new `battery_remaining_target` option keeps the old count (`discharge_cut_off_soc`) or always uses the Backup SOC (`backup_soc`). While idle, the power-cut estimate now counts down to the discharge cut-off SOC, since a power cut can use the reserve.

## v75

- **Required update for Sigenergy Local Modbus users upgrading to its 2.0**, which stores charger states as keys (`ev_ready`, `charging`) instead of English labels. With earlier versions of the card, a car plugged into an AC charger reporting EV Ready no longer shows in the garage, and the AC charger's status reads `charging` or `not_connected`. The card now reads both: 2.0's keys, with Home Assistant's labels in your language, and 1.x's labels.
- The card shows a two-car garage: with both an AC and a DC charger, the garage has a second bay on its left, under the main roof lengthened over it with more solar panels. The DC charger's car and wallbox are in the existing bay, the AC charger's in the new one, and the charger readings move onto the driveway, each under its car. This is the new default with both chargers; `garage: single` keeps the single garage, and `garage: double` shows two bays with one charger. On a phone in portrait, the card keeps the single garage, with whichever car is charging.
- The second car has the first one's options: `car_2` (a car's name, or an entity whose state is one), `car_shown_2`, `car_image_2`, `car_image_night_2` and a `car_charging_2` entity. Without them, it is the same car as the first. The README shows how an automation can tell the card which car is at which charger, with Tessie as the example.
- A car plugged into the DC charger shows in the garage while it is connected, charging or not (e.g. waiting for solar): the DC charger reports the vehicle's SOC for as long as its gun is in, and its new `dc_charger_state` entity says while a session is being prepared. Before, the car only showed once the charger delivered power.
- `car_shown` also takes a `binary_sensor` entity, such as the car's "at home" or "plugged in" sensor: the car shows while it is on.

## v74

- `tap_action` runs a Home Assistant action when the card is tapped, e.g. to open a more detailed dashboard from a summary one. It runs on a tap on the title, which then ends with ›, or anywhere on the card that isn't already tappable: the readings, tiles, charts and picker keep their own behaviour. On the full card, only the title and the house run it.

## v73

- `car` also takes an entity whose state is a car's name, e.g. `car: input_select.garage_car`, and the garage follows it as it changes. While the entity is unknown or unavailable, or its state isn't a car's name, the card shows the built-in car.
- The period picker's date follows the date format set in your Home Assistant profile, with your language's separator, and stays `YYYY-MM-DD` without one. The new `date_format` option sets it instead, e.g. `DD/MM/YYYY` or `MM-DD-YY` ([#12](https://github.com/jyavenard/sigenergy-flow-card/issues/12)).
- New cars: an MG4 in Camden Grey and an MG ZS EV in Diamond Red. The Lotus Eletre and MG4 Urban no longer show a halo around the car, and `tools/make-car.py` undoes an image generator's squashed or stretched result.

## v72.1

- `car` names a car from the card's `cars/` folder, e.g. `car: byd-atto3-orange`, instead of two URLs. The card loads it from GitHub, so cars added there are available without updating the card; a name that doesn't load leaves the built-in car. `car_image` and `car_image_night` still take your own.
- New cars: a red Lotus Eletre, and a better Porsche Taycan. `tools/make-car.py` is about ten times faster and keeps `cars/cars.json`, the list of cars, up to date.

## v72

- The car in the garage only shows while it is plugged in: while a vehicle is connected to the AC charger (Reserving, Preparing, EV Ready or Charging), either charger has power (the DC charger in either direction), or the new `car_charging` entity is on, `charging` or above 0. The new `car_shown` option shows it always (`true`) or never (`false`); the default is `auto`.
- `car_image` and `car_image_night` replace the car with another one. The repository's `cars/` folder has a Tesla Model Y and Model 3, a BYD Atto 3, a Volvo EX90, a Porsche Taycan and an MG4 Urban, and `tools/make-car.py` makes new ones from an image generator's edit of the card's photos, with the request in `cars/PROMPT.md`. See **Changing the car** in the README; shared cars are welcome.
- **(Perf today)** and its chart agree again: while Home Assistant's solar forecast has no missing entry, both compare the solar produced with that forecast up to now. Solcast's "remaining today" sensor runs about 15 minutes behind its own half-hourly forecast, which made the forecast so far about 2 kWh too low in the morning (117% on the tile against 92% on its chart). The day's forecast less its remaining sensor is still used while an hour is missing, as with Forecast.Solar.
- The card file is a fifth smaller (411 KB instead of 515 KB): the photos are stored at a lower quality, with no visible difference.

## v71.3

- The Solar forecast tile follows the solar forecast set in the Energy dashboard (Forecast.Solar or Solcast), so switching provider needs no change to the card. A `solar_forecast_today` set in the card's configuration still takes precedence.
- **(Perf today)** uses the forecast's "remaining today" sensor with Solcast too, and estimates the time since that sensor last changed, so it follows the forecast more closely through the day.

## v71.2

- An hour missing from the solar forecast is shown as a gap instead of no production: the forecast line on Power metrics no longer drops to zero, and the one in Solar performance no longer goes flat. Forecast.Solar currently loses one hour a day away from Europe (see v71.1).

## v71.1

- **(Perf today)** compares the solar produced with Forecast.Solar's latest forecast for the day so far, so it no longer swings when the forecast recorded a bad hour, and by the evening it matches what the day shows afterwards.
- Just after midnight, the Solar forecast tile no longer shows yesterday's forecast as today's while Forecast.Solar hasn't updated yet: it shows today's hourly forecast, or — without one.
- Forecast.Solar's figures are wrong away from UTC (Australia, Asia, the Americas) until Home Assistant ships a fixed `forecast-solar` library ([forecast_solar#427](https://github.com/home-assistant-libs/forecast_solar/pull/427)). The README explains.

## v71

- Each part of the card is also a card of its own, for laying out a dashboard yourself: `custom:sigenergy-flow-scene` (the house and its live flows), `custom:sigenergy-flow-battery` (Battery level), `custom:sigenergy-flow-statistics` (the energy totals), `custom:sigenergy-flow-metrics` (Power metrics, or Energy metrics bars) and `custom:sigenergy-flow-sankey` (the Energy statistics diagram). They take the main card's options, and each only fetches the data it shows. See **Standalone cards** in the README.
- The statistics, metrics and Sankey cards open on the new `period` option: `day`, `last_7_days` (today and the 6 days before), `week`, `month`, `year` or `lifetime`. `show_period_picker: false` keeps them on it, showing only its dates. The main card accepts `period` too, except `last_7_days`.
- Without `home_entities`, tapping **HOME** lists the individual devices of Home Assistant's Energy dashboard that have a power sensor (Home Assistant 2025.12 or later). A device whose **Upstream device** is set is shown under that device and not counted twice in **Measured**; the AC and DC chargers are left out, as the home consumption doesn't include them. A list set in `home_entities` is used as before, and `home_entities: false` keeps HOME a plain label. **Upgrading:** if your `home_entities` list repeats the devices of your Energy dashboard, you can delete it from the card's configuration.
- A ⚠ note in the HOME details warns when the listed loads add up to more than the home consumption, a sign that some are counted twice.
- A chart's tip no longer runs past the bottom of the card: a tall one (a bar with many series, or with a ⚠ line) moves up instead. This affected the main card's chart with `show_energy_statistics: false`.
- The solar forecast on Power metrics is no longer drawn at half its power with a forecast that reports half hours, such as Solcast: only the entries on the hour were read. The first hour after sunrise of a Forecast.Solar forecast is also no longer left out.

## v70.1

- With a third-party inverter, the Energy statistics diagram shows its solar even when the integration's **Total Generation of Third Party Inverter** sensor isn't enabled (Sigenergy Local Modbus creates it disabled): the card falls back to the statistics of **Daily Third Party Inverter Energy**. On a system whose only PV is third-party, the diagram showed no solar, and so no battery charging. Enabling the lifetime sensor is still better, as the daily sensor misses any time Home Assistant wasn't recording; the README explains how.

## v70

- The date and range picker (Day, Week, Month, Year, Lifetime) moves to the top of the card, and everything except the scene and the battery level follows it: the energy tiles, the chart and the Energy statistics diagram. The energy tiles' panel is now titled **Energy statistics**, and **Battery level** sits above it. Changing the period blanks the charts with a busy mark while the data loads.
- **Power metrics** for a past day shows that day's recorded history (its sunrise and sunset too), or, beyond the recorder's history, the hourly averages from the long-term statistics.
- For a week, month, year or the lifetime, the chart becomes **Energy metrics**: a bar per day, month or year, with the energy supplied above zero and consumed below, as in Sigenergy's app. In the current week or month, dashed bars add the solar and home forecast for the rest of today and the days Home Assistant's solar forecast covers. The battery and grid forecast of Sigenergy's app isn't available to Home Assistant.
- Totals for any period but today come from the lifetime counters, the same as the bars and the diagram, so all three agree, and energy produced while Home Assistant was down is no longer lost. Today's tiles still read the daily sensors.
- Fixed totals that counted the following day: Home Assistant's statistics include the period starting where a request ends, so today (or the day after a past period) was added in.
- A ⚠ marks periods for which Home Assistant recorded no statistics, on the totals, the bars, the diagram and as a shaded band on Power metrics. Hover or tap it for the dates.

## v69

- The panel beside the scene, now titled **Energy**, has a ‹ date › control, as Energy statistics has: the arrows step back to previous days. Each tile then shows that day's total, from the recorder's statistics of the same daily sensors. The **Solar forecast** tile shows that day's last recorded forecast and **(Perf: N%)**, the day's solar produced against it, as long as the recorder keeps the forecast entity's history (10 days by default); otherwise **Solar produced** takes the whole row.
- On phones, the Energy statistics date and its range (Day, Week…) sit on one line instead of two.

## v68

- The card's colours follow Home Assistant's light or dark mode, as set in your profile, rather than the time of day. The photo still changes with `style`. The new `theme` option forces the colours: `light`, `dark` or `auto` (the default, Home Assistant's mode).

## v67

- **(Perf today: N%)** is correct again late in the day. Forecast.Solar drops each hour from Home Assistant's solar forecast once it has passed, so by the evening only the afternoon was counted and the performance was overstated. Each past hour's forecast now comes from the history of the forecast's sensor for the current hour (Forecast.Solar's **Estimated energy production - this hour**), found on the same device as `solar_forecast_today`.
- Tapping the **Solar forecast** tile opens **Solar performance**: today's performance, the solar produced and the forecast up to now, and a chart of both, cumulative from midnight, with the forecast continuing dashed to the end of the day. Hovering shows the performance the tile showed at that time. The forecast entity's details, which the tile used to open, are linked from the dialog.

## v66

- New `battery_present` option. Set it to `false` on a system without a battery to hide everything battery-related: the SigenStor reading, the battery charged and discharged tiles, the battery level panel, and the battery in the Power metrics chart and the Energy statistics.
- PV Strings: a note shows when the strings' lifetime energy doesn't add up to the **Total**. The integrations count each string's lifetime themselves from its power, and can miss production; the Total is the inverter's own counter.

## v65

- Today's energy now has a **Solar forecast** tile beside **Solar produced**: today's solar forecast, from the new `solar_forecast_today` key (Forecast.Solar's `sensor.energy_production_today` by default; `false` hides the tile). Below it, **(Perf today: N%)** is the solar produced so far against Home Assistant's solar forecast up to now, and **(Perf 7 days: N%)** the previous 7 days' production against each day's last recorded forecast. Without the entity, the tile shows the total of Home Assistant's solar forecast, else the average daily production of the last 7 days.
- The panel beside the scene fills its height, with no empty space below Battery level.
- The layout switches to one column when the card, not the screen, is narrower than 800 px. A card in a narrow column on a wide screen (a sections view, cards side by side, the sidebar open) no longer squeezes the scene beside the panel.

## v64

- Solar on the main card is all PV, the third-party inverter's included: `pv_power`, `daily_pv_energy` and `stat_pv` are totals. The defaults that count only the Sigenergy PV (Sigenergy Local Modbus's daily and lifetime ones) have the third-party inverter's energy added when one is fitted, as before.
- With `sigenergy_backend: sigenergy2mqtt`, the Energy statistics show solar by default: `stat_pv` reads `sensor.sigen_0_lifetime_pv_energy`, which is enabled by default, instead of `sensor.sigen_0_plant_lifetime_pv_energy` and `sensor.sigen_0_si_total_self_pv_generation`, which sigenergy2mqtt creates disabled (they remain fallbacks, then the first inverter's `sensor.sigen_0_inverter_1_lifetime_pv_energy`). The **Solar produced** tile reads `sensor.sigen_0_total_daily_pv_energy`. Both include the third-party inverter, which they left out. On installs from before July 2025, `lifetime_pv_energy`'s statistics can jump that month, which shows as extra solar in a Year or Lifetime range spanning it.
- The PV Strings **Total** row shows the main card's solar.
- **Breaking:** an entity set for `daily_pv_energy` or `stat_pv` is now taken as all PV; the third-party inverter's energy is no longer added to it. With a third-party inverter, point it at an entity that includes it.

## v63

- Tapping GRID shows the grid details: each phase's voltage, current and apparent power (voltage × current, in kVA) from the inverter, its grid power from the grid sensor, and the inverter's power factor. Tapping a value charts its last 24 hours. The readings come from the new `grid_phase_{a,b,c}_voltage`, `grid_phase_{a,b,c}_current`, `grid_phase_{a,b,c}_active_power` and `grid_power_factor` keys (Sigenergy Local Modbus's `sensor.sigen_inverter_phase_a_voltage`, `…_current`, `sensor.sigen_plant_grid_phase_a_active_power` and `sensor.sigen_inverter_power_factor`, disabled by default; sigenergy2mqtt's `sensor.sigen_0_inverter_1_phase_a_voltage`, `sensor.sigen_0_plant_grid_phase_a_active_power`, …); any of them makes GRID tappable, and a column shows only when its entities exist. The phases shown are those whose voltage or grid power isn't 0; `grid_phases` sets them instead.
- New `show_grid_voltage` option (default `false`): GRID shows the phases' average voltage, e.g. GRID (231V), or the new `grid_voltage` key's entity.

## v62

- SigenStor's status shows the battery's remaining time: the time to the charge or discharge cut-off SOC at the current power, e.g. "Charging (remaining time: 2h19m)". The cut-offs come from the new `battery_charge_cut_off_soc` and `battery_discharge_cut_off_soc` keys (Sigenergy Local Modbus's `sensor.sigen_plant_charge_cut_off_soc` / `…_discharge_…`, disabled by default; sigenergy2mqtt's `number.sigen_0_plant_ess_charge_cut_off_soc` / `…_discharge_…`); without them it counts to 100% and 0%. While idle, it is how long the battery would run the home in a power cut, down to its Backup SOC, at the home's consumption plus the inverters' and system's base load, which the card learns while the battery alone supplies the home (kept in the browser; no idle time until learnt) (new `battery_backup_soc` key: `number.sigen_plant_ess_backup_state_of_charge`, disabled by default, or `number.sigen_0_plant_ess_backup_soc`). It is left out at the cut-off, without a reading, or beyond 99 hours.

## v61

- With `sigenergy_backend: sigenergy2mqtt`, HOME no longer includes EV charging. It reads `sensor.sigen_0_general_load_power` (the home without the EV chargers) instead of `sensor.sigen_0_consumed_power`, which copies Total Load Power, including the DC charger, by default. On a system without General Load Power, HOME, its chart line and its forecast are calculated as solar + grid import − grid export − battery charging − AC charger − DC charger. Sigenergy Local Modbus is unchanged.

## v60

- The Power metrics chart continues past now with dashed forecast lines, as in Sigenergy's app: solar from Home Assistant's solar forecast (Forecast.Solar, Open-Meteo, Solcast… as set up in the Energy dashboard) or, without one, the average over the last 7 days at each time of day, and the home's consumption from its 7-day average. Hovering past now reads the forecast. New `show_forecast` option (default `true`).
- EVDC appears in the Energy statistics, and the DC charger's lifetime line under DC CHARGER, without enabling anything: the card falls back to the inverter's DC charger totals (`sensor.sigen_inverter_dc_charger_total_charging_capacity` and `…_total_discharging_capacity`), which Sigenergy Local Modbus enables, when the plant's EVDC totals are disabled, as they are by default. Without either, the DC charger's energy was counted as Load.

## v59

- The Power metrics chart names the chargers EVAC and EVDC, as the Energy statistics do, instead of AC and DC.

## v58

- The Power metrics chart plots power as Sigenergy's app does: what is supplied to the home (solar, battery discharging, grid import, a vehicle supplying the DC charger) above zero, and what is consumed (home, battery charging, grid export, EV charging) below. The battery, home and both chargers were plotted the other way round.
- The chart's axis ends on a round value (1.5, 2, 2.5, 5, 7.5, 15… kW) instead of the day's peak, so its labels are exact: a 1.22 kW peak used to be labelled 1.
- The Today charts (Power metrics, PV power, stored energy, battery level) span the whole day, midnight to midnight, as in Sigenergy's app, with the lines running up to now; they used to stretch midnight to now across the full width. Past now, hovering shows the latest readings.
- The PV Strings dialog shows the Third-party PV row, legend and chart line only when a third-party inverter has recorded energy or power. They showed whenever a third-party sensor existed, and the integrations create them on systems without one: Sigenergy Local Modbus's daily third-party energy sensor reads 0 kWh, as do sigenergy2mqtt's third-party sensors.

## v57

- With `sigenergy_backend: sigenergy2mqtt`, the AC charger is also found under `rated_charging_power`, the name sigenergy2mqtt used before February 2026. Home Assistant keeps the entity ID it first registered, so installs from before then still have that name.
- README: the card is in HACS's default list, so installing it no longer needs a custom repository.

## v56

- New `sigenergy_backend` option: `sigenergy2mqtt` makes the card read [sigenergy2mqtt](https://github.com/seud0nym/sigenergy2mqtt)'s entities by default, PV strings included, instead of Sigenergy Local Modbus's (`sigenergy_local_modbus`, the default). Keys set under `entities:` still replace the defaults.
- The card file is about 40% smaller (405 KiB instead of 656 KiB): the house photos and charger overlays are embedded as AVIF instead of WebP, at the same visible quality. AVIF needs iOS / iPadOS 16 or later, or Safari on macOS 13 or later; Chrome, Edge, Firefox and the Android app show it on any current version. On older systems the card shows no photo.

## v55

- Times, today's sunrise and sunset, the day or night style, the charts' midnight and the Energy statistics' days, weeks, months and years follow Home Assistant's time zone instead of the browser's.
- The current weather is shown at the top left of the scene, as in Sigenergy's app: an icon for the condition and the temperature, from the new `weather` entities key (`weather.forecast_home`, then `weather.home`, by default). Tapping it opens the forecast.

## v54

- A third-party inverter is counted as solar alongside the Sigenergy PV. In the PV Strings dialog its row sits above the Total, which now adds it in, and shows today's energy (new `third_party_pv_daily_energy` entities key, `sensor.sigen_plant_daily_third_party_inverter_energy` by default); the chart draws its power too. Its daily energy counts towards the Solar produced tile, and its lifetime energy towards the Energy statistics' solar.
- The PV Strings Total lifetime no longer subtracts the third-party inverter's energy from `sensor.sigen_plant_total_pv_generation`, which covers only the Sigenergy PV.

## v53

- Clicking the battery percentage next to SigenStor opens a Battery level dialog with the current state of charge and today's history from the recorder.
- The flow pulses follow the timing of Sigenergy's app instead of each line running its own pulse at its own speed. They share one cycle at one speed: the SigenStor pulse starts once the previous home pulse has run into HOME, the grid's pulse into the gateway starts with it, lines out of the gateway start as the SigenStor pulse comes out of it so it appears to run on through, and the solar pulse is halfway into SigenStor as the SigenStor pulse leaves. Unlike the app, the speed follows the home power, so everything runs quicker as the house uses more.

## v52

- PV string names from `pv_strings` are inserted as text in the PV Strings table, its chart legend and the chart tooltip, so a name containing markup shows as typed instead of being parsed as HTML.

## v51

- The flow lines follow the house's perspective: their runs converge on the vanishing points of the roof ridge and eaves and of the window and door edges, with verticals kept vertical. The inverter line stops at the gateway's edge, the branch to the glass doors ends halfway across the window frame, and the HOME and GRID leaders meet the lines where they end.

## v50

- The Power metrics chart no longer refetches the day's history every minute. It loads once and then adds the current sensor values every 30 seconds, redrawing only the chart (skipped while the tab is hidden).
- New options `title` (default `Sigenergy`) and `name` (default `My Home`) set the two parts of the card heading; an empty value hides that part.

## v49

- The Power metrics chart refreshes every minute while the page is open (it only loaded once, so it needed a page reload to move on). The reload is skipped while the browser tab is hidden.

## v48

- The card heading reads "Sigenergy · My Home" (it said "SigenEnergy").
- The card is licensed under the Apache License 2.0 (`LICENSE`, and a header in `sigenergy-flow-card.js`).
- The repository is now named `sigenergy-flow-card`, matching the card file, so HACS installs it to `/hacsfiles/sigenergy-flow-card/`. If the old `/hacsfiles/Sigenergy_Card/` resource is still listed, remove it and let HACS add the new one.
- README: HACS install button, and refreshed screenshots.

## v47

- New **Energy statistics** panel: the portal's source-to-consumer diagram for a day, week, month, year or lifetime, with an estimated split of each flow, percentages on selection and the same values as text. It reads the lifetime energy counters through Home Assistant long-term statistics (new `stat_*` entities keys); consumers or sources without a sensor, such as EVDC, are left out. Hide it with `show_energy_statistics: false`. The split between sources and consumers is fitted to the Sigenergy app's own figures; `debug_energy_statistics: true` lists the recorded sensor totals and offers the recorded data to copy or download.
- The AC charger shows only its own energy consumed. The lifetime charged and discharged lines for the AC charger, which repeated it, are removed along with their `ac_charger_lifetime_charged_energy` and `ac_charger_lifetime_discharged_energy` keys. The DC charger keeps its lifetime line.

## v46

- Day style: the fades at the photo's edges are dark instead of white, so the white readings stay legible over the pale sky, foliage and pavement (the AC charger lines in particular), and the text shadow has a tighter dark edge. The small labels and status lines are slightly heavier.
- On a phone in portrait the AC and DC charger readings are no longer lined up with SigenStor; they are centred vertically like everywhere else.

## v45

Contributed by Justin (pull request 1), merged onto the photo scene and day/night styles.

- New `entities` option replaces any entity the card reads, or hides its item with `false`, so the card can work with other inverters and integrations. A wrong key or value is reported as a configuration error.
- Every reading and chart converts W, kW and MW (and Wh, kWh and MWh) to kW and kWh using the entity's unit.
- New `battery_power_invert` option for battery power sensors that are positive while discharging.
- Plant sensors are the primary source for battery power, battery level and today's totals, with the inverter sensors as the fallback.
- PV strings can be objects with their own entities. A string with none of its entities is hidden, the Total row uses the system PV sensors when present, and a Third-party PV row appears when those sensors exist.
- Optional lines: `show_lifetime` (on by default) adds the AC charger's energy consumed and both chargers' lifetime energy charged and discharged; `show_phase_mode` (off by default) shows the phase power mode under GRID. The DC charger's gear icon is hidden without a limit entity.
- Battery level is shown to one decimal.
- New photos with more sky above and more ground below the house, so less of the scene is a blurred extension. The photos no longer include the car charger on the garage wall. It is a separate overlay (day and night versions) that is drawn only when an AC or DC charger is present. With a single charger, its readings are level with the charger on the wall (and, on a phone in portrait, just to its right).
- When the scene is taller than the photo (a card beside the side panels, such as a phone in landscape), the SigenStor and GRID readings start where the photo ends (the blurred band), and their leaders lengthen to match.
- On narrow cards in portrait (under 560 px, such as a phone held upright) the photo is cropped from the garage to the right wall, dropping the trees on both sides, so the house is shown larger. The SOLAR and HOME readings sit left of their leaders and the charger readings sit over the garage, with the DC charger level with SigenStor and the AC charger above it.
- The SigenStor and GRID readings are aligned at the top, whatever their number of lines, and sit slightly higher; the grid line and the two leaders follow.
- Power readings pick their unit: W below 1 kW (for example 40 W), kW up to 1000 kW and MW above.
- The Modbus utility scripts stay in the repository.

## v44

- The scene is now a photo of the house (day and night versions, embedded in the card), with the readings placed around it. The card shows the photo at full size and crops its sides as it narrows, so the house always stays in view.
- Home flow redrawn as level and upright lines with small rounded corners: it runs level from the gateway, climbs beside the glass doors and follows the band above them to HOME's leader. A short branch crosses to the doors.
- The branch continues the home flow's animation from the fork, at the same speed, instead of animating on its own.
- Level and upright flow lines now glow like the diagonal ones (their blur area was empty).
- New `style` option: `auto` (default), `day` or `night`. The day style uses a light theme with pale aqua background, white panels and dark text, with light readings over the photo; night keeps the dark theme.
- Documentation screenshots regenerated, and the README describes the style option and the flow animation speed.

## v42

- Clicks keep working while Home Assistant updates the card: unchanged text is no longer rewritten, and the HOME list updates in place.

## v41

- Artwork embedded in the card, so it is a single file installable through HACS.
