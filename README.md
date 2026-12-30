# Sigenergy Flow Card

[![hacs][hacs-badge]][hacs-url]
[![release][release-badge]][release-url]
[![total downloads][downloads-badge]][release-url]
![Latest release downloads][downloads-latest-badge]
[![maintained][maintained-badge]][commits-url]
[![activity][activity-badge]][commits-url]
[![license][license-badge]][license-url]

A standalone Home Assistant Lovelace card for a Sigenergy installation. It recreates the SigenCloud / mySigen power-flow dashboard: solar, SigenStor battery, Sigen Gateway, grid, and optional AC and DC EV chargers.

- Live power flow over a photo of the house. It has day and night versions, and follows Home Assistant's light or dark mode.
- The scene changes with the weather forecast: cloud, rain, snow and more (see [Weather forecast](#weather-forecast)).
- Readings for solar, home, SigenStor (with charge level and remaining time), grid, and the AC and DC chargers, plus the current weather.
- One date and range picker at the top: Day, Week, Month, Year, Lifetime. It drives the energy totals, the chart and the energy flow diagram.
- Tap a reading for its details: PV strings, grid phases, home power usage, the battery and inverter, the solar forecast.
- A car in the garage while it's plugged in. You can swap it for your own model and colour (see [Changing the car](#changing-the-car)).
- It's made for Sigenergy, but it can be set up for any brand of battery (or none) and solar system.

No other custom cards (button-card, card-mod, Mushroom) are needed.

## Contents

- [Screenshots](#screenshots)
- [Features](#features)
- [Requirements](#requirements)
- [Installation](#installation)
  - [Sensors to enable](#sensors-to-enable)
- [Configuration](#configuration)
  - [Metrics options](#metrics-options)
  - [Standalone cards](#standalone-cards)
- [PV strings](#pv-strings)
- [Home power usage](#home-power-usage)
- [Grid details](#grid-details)
- [Electricity prices](#electricity-prices)
- [AC and DC car chargers](#ac-and-dc-car-chargers)
  - [Two AC chargers](#two-ac-chargers)
  - [Double garage](#double-garage)
  - [Which car is on which charger](#which-car-is-on-which-charger)
- [Solar production forecast](#solar-production-forecast)
- [Weather forecast](#weather-forecast)
- [Inverter efficiency](#inverter-efficiency)
- [Energy statistics](#energy-statistics)
- [Battery modules](#battery-modules)
- [Power limits](#power-limits)
- [Style](#style)
- [Language](#language)
- [Custom entities](#custom-entities)
- [sigenergy2mqtt](#sigenergy2mqtt)
- [Using the card with a third-party charger](#using-the-card-with-a-third-party-charger)
- [Changing the car](#changing-the-car)
- [Changing the artwork](#changing-the-artwork)
- [Utilities](#utilities)
- [License](#license)
- [Acknowledgements](#acknowledgements)

## Screenshots

The screenshots show the day style. [Night](#night) shows the dark one.

### Desktop

The main view. Hovering over the chart shows the power metrics at that time:

![Desktop main view](docs/screenshots/desktop-main.png)

The previous week, chosen at the top. It shows the week's totals and each day's energy, hovered on the 14th:

![Desktop week view](docs/screenshots/desktop-week.png)

The Energy statistics panel, with SOLAR selected to show where its energy went:

![Energy statistics](docs/screenshots/stat-desk-day.png)

Tapping **SOLAR**:

![Desktop PV strings](docs/screenshots/desktop-solar.png)

Tapping **GRID**:

![Desktop grid details](docs/screenshots/desktop-grid.png)

Tapping **HOME**:

![Desktop home power usage](docs/screenshots/desktop-home.png)

Tapping the stored energy under **Battery level**:

![Desktop battery energy](docs/screenshots/desktop-energy.png)

Tapping **SigenStor**:

![Desktop SigenStor details](docs/screenshots/desktop-battery.png)

Tapping the SigenStor in the photo, with the battery modules from mySigen:

![Desktop battery modules](docs/screenshots/desktop-modules.png)

### iPhone (portrait)

<table>
  <tr>
    <th>Main view</th>
    <th>Week</th>
    <th>Energy statistics</th>
    <th>SOLAR</th>
    <th>GRID</th>
    <th>HOME</th>
    <th>Battery energy</th>
    <th>SigenStor</th>
    <th>Battery modules</th>
  </tr>
  <tr>
    <td><img src="docs/screenshots/iphone-main.png" alt="iPhone main view" width="200"></td>
    <td valign="top"><img src="docs/screenshots/iphone-week.png" alt="iPhone week view" width="200"></td>
    <td valign="top"><img src="docs/screenshots/stat-phone-day.png" alt="iPhone energy statistics, GRID selected" width="200"></td>
    <td valign="top"><img src="docs/screenshots/iphone-solar.png" alt="iPhone PV strings" width="200"></td>
    <td valign="top"><img src="docs/screenshots/iphone-grid.png" alt="iPhone grid details" width="200"></td>
    <td valign="top"><img src="docs/screenshots/iphone-home.png" alt="iPhone home power usage" width="200"></td>
    <td valign="top"><img src="docs/screenshots/iphone-energy.png" alt="iPhone battery energy" width="200"></td>
    <td valign="top"><img src="docs/screenshots/iphone-battery.png" alt="iPhone SigenStor details" width="200"></td>
    <td valign="top"><img src="docs/screenshots/iphone-modules.png" alt="iPhone battery modules" width="200"></td>
  </tr>
</table>

### Night

Between sunset and sunrise, or with `style: night`, the card shows the night photo. Here it is with Home Assistant in dark mode:

<table>
  <tr>
    <th>Desktop</th>
    <th>iPhone (portrait)</th>
  </tr>
  <tr>
    <td valign="top"><img src="docs/screenshots/desktop-main-night.png" alt="Desktop main view at night" width="720"></td>
    <td valign="top"><img src="docs/screenshots/iphone-main-night.png" alt="iPhone main view at night" width="200"></td>
  </tr>
  <tr>
    <td valign="top"><img src="docs/screenshots/stat-desk-night.png" alt="Desktop energy statistics at night, LOAD selected" width="720"></td>
    <td valign="top"><img src="docs/screenshots/stat-phone-night.png" alt="iPhone energy statistics at night" width="200"></td>
  </tr>
</table>

## Features

**The scene**

- Animated power flows between the solar panels, SigenStor, gateway, home and grid, over a photo of the house. They move faster at higher power, and stop when idle.
- Day and night photos. The colours follow Home Assistant's light or dark mode (see [Style](#style)).
- The photo follows the weather forecast (see [Weather forecast](#weather-forecast)). The current weather shows at the top left: tap it for the forecast.
- Readings for solar, home, SigenStor, grid and the chargers.
- Under SigenStor, how long the battery lasts at the current power, e.g. "Discharging (3h20m to 20%)". While idle, how long it would run the home in a power cut.
- Off grid, GRID is hidden and the title ends with "(Off Grid)".
- While a generator on the Gateway runs, GRID shows **GENERATOR** instead, as in Sigenergy's app.

**The period**

- The date and range picker at the top picks a day, week, month, year or the lifetime. The totals, the chart and the Energy statistics diagram follow it. The scene and the battery level always show now.
- The totals: solar produced and forecast, grid imported and exported, battery charged and discharged. Tap one for its history.
- **Power metrics**, for a day: solar, battery, grid, home and the chargers from midnight to midnight, with the battery's charge level. The rest of today shows the forecast, dashed. Hover or tap the chart for the values.
- **Energy metrics**, for longer periods: a bar per day, month or year. The current week or month adds dashed forecast bars.
- The **Energy statistics** diagram: where the period's energy came from and went (see [Energy statistics](#energy-statistics)).
- A ⚠ marks a time with no data recorded in Home Assistant. Hover or tap it for the dates.

**Details on tap**

- **SOLAR**: each PV string (see [PV strings](#pv-strings)).
- **SigenStor**: the battery and the inverter's efficiency (see [Inverter efficiency](#inverter-efficiency)).
- **The SigenStor in the photo**: each battery module (see [Battery modules](#battery-modules)).
- **HOME**: what uses power now (see [Home power usage](#home-power-usage)).
- **GRID**: each phase (see [Grid details](#grid-details)).
- **DC CHARGER**: its maximum charging power.
- **The stored energy** under Battery level: the energy in the battery today.

**More**

- A car in the garage while it's plugged in, in your model and colour (see [Changing the car](#changing-the-car)).
- Each part also works as a card of its own (see [Standalone cards](#standalone-cards)).

## Requirements

The card reads its data locally from the [Sigenergy ESS](https://github.com/TypQxQ/Sigenergy-Local-Modbus) integration (repository Sigenergy-Local-Modbus). Install it through Marketplace ([open it in Marketplace](https://my.home-assistant.io/redirect/hacs_repository/?owner=TypQxQ&repository=Sigenergy-Local-Modbus&category=integration)) and set it up first.

- The card finds its entities by itself, also on renamed devices, devices in an area, and entity IDs in another language.
- With [sigenergy2mqtt](https://github.com/seud0nym/sigenergy2mqtt) instead, set `sigenergy_backend: sigenergy2mqtt` (see [sigenergy2mqtt](#sigenergy2mqtt)).
- Optional: the [Sigenergy ESS – mySigen cloud](https://github.com/TypQxQ/Sigenergy-Local-Modbus-mySigen) add-on, or sigenergy2mqtt's cloud access, for the battery modules.

The house photos are AVIF images. They show on iOS and iPadOS 16 or later, Safari on macOS 13 or later, current Chrome, Edge and Firefox, and Android with an up-to-date Chrome or Android System WebView. On older systems, the card works without the photo.

## Installation

Marketplace (formerly HACS) is in Home Assistant's **Settings**. The card is in its default list.

[![Open your Home Assistant instance and open this repository in Marketplace.](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=jyavenard&repository=sigenergy-flow-card&category=plugin)

The button opens the card in your own Home Assistant's Marketplace. Or by hand:

1. In Home Assistant, open **Settings → Marketplace** and search for **Sigenergy Flow Card**.
2. Open it and select **Download**.
3. Reload the browser when asked.
4. Add the card to a dashboard (**Edit dashboard → Add card → Manual**):

   ```yaml
   type: custom:sigenergy-flow-card
   ```

Marketplace offers each new release as an update (see [CHANGELOG.md](CHANGELOG.md)).

Moving from a manual install: remove the `/local/sigenergy-flow-card.js` resource and delete `/config/www/sigenergy-flow-card.js` and `/config/www/Sigenergy/`.

### Sensors to enable

Both integrations create some of the sensors the card reads disabled. The card works without them, but the parts that need them stay empty or less accurate.

- Enable them in **Settings → Devices & services → Entities**: search for the entity, open it, then ⚙ → **Enabled**.
- Home Assistant keeps statistics only from when a sensor is enabled, so enable the energy counters early.

**Sigenergy ESS (formerly Sigenergy Local Modbus):**

| Enable | For |
| --- | --- |
| `sensor.sigen_plant_charge_cut_off_soc`, `sensor.sigen_plant_discharge_cut_off_soc`, `number.sigen_plant_ess_backup_state_of_charge` | The battery's remaining time. Without them, it counts to 100% and 0%. |
| `sensor.sigen_plant_grid_phase_a_voltage`, `…_current`, `…_active_power` (and phases B, C), `sensor.sigen_inverter_power_factor` | The grid details, when you tap GRID. Without the grid sensor's voltage and current, enable the inverter's: `sensor.sigen_inverter_phase_a_voltage`, `…_current` (and phases B, C). |
| `sensor.sigen_plant_third_party_pv_power`, `sensor.sigen_plant_total_generation_of_third_party_inverter` | A third-party inverter: its row under SOLAR, and its solar in past periods. |
| `switch.sigen_plant_independent_phase_power_control` | The phase power mode under GRID, with `show_phase_mode: true`. |
| `sensor.sigen_plant_total_charged_energy_of_the_evdc`, `…_discharged_energy_of_the_evdc` | Energy statistics with DC chargers on several inverters. With one, the charger's own totals are enough. |

**sigenergy2mqtt** creates most sensors disabled:

| Enable | For |
| --- | --- |
| `sensor.sigen_0_plant_rated_energy_capacity` | The stored energy and the battery's remaining time. |
| `sensor.sigen_0_dc_charger_1_output_power`, `…_vehicle_soc`, `…_total_charging_capacity`, `…_total_discharging_capacity`, `sensor.sigen_0_evdc_total_charge_energy`, `…_discharge_energy` | A DC charger: its power, the car's SOC, and EVDC in Energy statistics. |
| `sensor.sigen_0_inverter_1_active_power` | The inverter's efficiency and the SigenStor details. |
| `sensor.sigen_0_inverter_1_pv1_voltage`, `…_pv1_current` (and each string) | The strings' voltage and current, when you tap SOLAR. |
| `sensor.sigen_0_general_load_power` | HOME as measured. Without it, the card calculates HOME. |
| `sensor.sigen_0_plant_grid_phase_a_voltage`, `…_current`, `…_active_power` (and phases B, C), `sensor.sigen_0_inverter_1_power_factor` | The grid details, when you tap GRID. Without the grid sensor's voltage and current, enable the inverter's: `sensor.sigen_0_inverter_1_phase_a_voltage`, `…_current` (and phases B, C). |
| `sensor.sigen_0_third_party_pv_power`, `sensor.sigen_0_third_party_pv_lifetime_production` | A third-party inverter's row under SOLAR. |

#### Battery modules dialog

The dialog that opens when you tap the SigenStor in the photo (see [Battery modules](#battery-modules)).

- **Sigenergy ESS with the [mySigen cloud add-on](https://github.com/TypQxQ/Sigenergy-Local-Modbus-mySigen):** nothing to enable. The add-on enables the module readings the card uses.
- **sigenergy2mqtt:** the modules come from its Cloud access, which must be set up.

| Enable | For |
| --- | --- |
| `sensor.sigen_0_cloud_4_<serial>_rated_battery_capacity` (each module, from the cloud) | Each module's cycles. |
| `sensor.sigen_0_inverter_1_active_power` (Modbus) | The inverter's power, at the top of the stack. |

## Configuration

All options are optional.

| Option | Default | Description |
| --- | --- | --- |
| `sigenergy_backend` | `sigenergy_local_modbus` | The integration the default entities come from: `sigenergy_local_modbus` ([Sigenergy ESS](https://github.com/TypQxQ/Sigenergy-Local-Modbus)) or `sigenergy2mqtt` ([sigenergy2mqtt](https://github.com/seud0nym/sigenergy2mqtt)). See [sigenergy2mqtt](#sigenergy2mqtt). |
| `entities` | Sigenergy entities | Replaces the entities the card reads, for other inverter brands or integrations. See [Custom entities](#custom-entities). |
| `battery_present` | `true` | `false` for a system without a battery: everything battery-related is hidden. |
| `battery_power_invert` | `false` | `true` if your battery power sensor is positive while **discharging**. The card expects positive while charging. |
| `pv_strings` | `[PV1, PV2, PV3, PV4]` | The PV strings' names, in order, or objects with their own entities (see [PV strings](#pv-strings)). Without it, Sigenergy ESS's device names. |
| `home_entities` | Energy dashboard devices | The power entities listed when tapping **HOME**. `false` turns the list off (see [Home power usage](#home-power-usage)). |
| `ac_charger_soc` | none | A car's battery level, shown under the AC charger. |
| `ac_charger_range` | none | That car's range, shown with its battery level. |
| `show_lifetime` | `true` | Show the AC charger's energy consumed, and the DC charger's lifetime energy charged and discharged. |
| `title` | `Sigenergy` | The first part of the card's heading. |
| `name` | `My Home` | The second part of the heading: your home's name. An empty value hides it. |
| `show_phase_mode` | `false` | Show the phase power mode under **GRID**. |
| `show_grid_voltage` | `false` | Show the voltage beside **GRID**, e.g. **GRID (231V)** (see [Grid details](#grid-details)). |
| `flow_line_scale` | `1` | The flow lines' thickness, as a multiple of the default, from 0.25 to 4. |
| `metrics` | none | The Power metrics chart's options (see [Metrics options](#metrics-options)). |
| `show_inverter_efficiency` | `false` | Show the inverter's efficiency beside SigenStor's power, e.g. **553 W (η 68%)** (see [Inverter efficiency](#inverter-efficiency)). |
| `battery_remaining_target` | `auto` | The SOC the battery's remaining time counts down to. `auto`: the Backup SOC on grid, the discharge cut-off SOC off grid. `backup_soc` or `discharge_cut_off_soc`: always that one. |
| `home_includes_ac_charger` | `false` | `true` when the home consumption includes the AC charger, e.g. a third-party one (see [Using the card with a third-party charger](#using-the-card-with-a-third-party-charger)). |
| `car_shown` | `auto` | Show the car in the garage. `auto`: while it's plugged in. `true`: always. `false`: never. A `binary_sensor` or `input_boolean`: while it's on. A `device_tracker`: while it's home. |
| `car` | none | A different car for the garage, by name from the card's `cars/` folder, or an entity whose state is that name (see [Changing the car](#changing-the-car)). |
| `car_image` | none | The URL of your own car overlay, instead of `car`. |
| `car_image_night` | `car_image` | The same car at night. |
| `weather_scene` | `true` | Show the photo of the current weather, rather than the clear day or night (see [Weather forecast](#weather-forecast)). |
| `garage` | `auto` | `auto`: a second bay while there are two chargers. `double`: always. `single`: never (see [Double garage](#double-garage)). |
| `car_shown_2`, `car_2`, `car_image_2`, `car_image_night_2` | as the first car's | The second car, in the double garage. |
| `grid_phases` | detected | The number of phases (1, 2 or 3) in the grid details, when detection gets it wrong. |
| `show_energy_statistics` | `true` | Show the **Energy statistics** panel (see [Energy statistics](#energy-statistics)). |
| `show_forecast` | `true` | Draw the dashed solar and home forecast (see [Solar production forecast](#solar-production-forecast)). |
| `debug_energy_statistics` | `false` | List the sensors and the energy the Energy statistics panel used, to check them against another source. |
| `style` | `auto` | The photo: `day`, `night`, or `auto` (see [Style](#style)). |
| `theme` | `auto` | The colours: `light`, `dark`, or `auto` (see [Style](#style)). |
| `date_format` | `auto` | The period picker's date format, e.g. `DD/MM/YYYY`. `auto` follows your Home Assistant profile. |
| `translations` | none | A language such as `nl`, instead of your profile's, or your own text (see [Language](#language)). |
| `time_format` | `auto` | `12` or `24` hours, or a locale's format, e.g. `en-AU`. `auto` follows your Home Assistant profile. |
| `tap_action` | none | A Home Assistant action, e.g. to open another dashboard, run on a tap on the title or the house. |

```yaml
type: custom:sigenergy-flow-card
pv_strings: [NE, NW, S, W]
ac_charger_soc: sensor.my_car_battery_level
ac_charger_range: sensor.my_car_battery_range
```

### Metrics options

The Power metrics chart's options go under `metrics:`.

| Option | Default | Description |
| --- | --- | --- |
| `chart_height` | `270` | The chart's height, in pixels, from 120 to 800, for Power metrics and Energy metrics. |
| `fill` | `true` | Shade each Power metrics line down to zero. `false` draws lines only. |
| `load_positive` | `false` | Draw the loads above zero. See below. |
| `soc` | `true` | Draw the battery's state of charge. `false` hides it. |
| `average` | `1` | Minutes averaged into each Power metrics point: 1, 2, 5, 10, 15, 30 or 60. `0` draws every reading. |

With `load_positive: true`, Home and the chargers are drawn above zero. Each Energy metrics bar then shows what the home used, split by where it came from, and below zero what charged the battery or was exported.

```yaml
type: custom:sigenergy-flow-card
metrics:
  chart_height: 300
  load_positive: true
```

### Standalone cards

Each part of the card is also a card of its own, so you can lay out a dashboard yourself. They take the same options as the main card (`entities`, `sigenergy_backend`, `battery_present`, `theme`…).

| Card | Shows |
| --- | --- |
| `custom:sigenergy-flow-scene` | The house with its live power flows, and the SOLAR, HOME, GRID and SigenStor details. |
| `custom:sigenergy-flow-battery` | The battery level and stored energy. |
| `custom:sigenergy-flow-statistics` | The Energy statistics totals: solar produced and forecast, grid, battery. |
| `custom:sigenergy-flow-metrics` | Power metrics for a day, Energy metrics bars for longer periods. |
| `custom:sigenergy-flow-sankey` | The Energy statistics diagram. |

The tiles, metrics and Sankey cards have two more options:

| Option | Default | Description |
| --- | --- | --- |
| `period` | `day` | The period the card opens on: `day`, `last_7_days` (today and the 6 days before), `week`, `month`, `year` or `lifetime`. A current period moves on with the clock. The main card takes it too, except `last_7_days`. |
| `show_period_picker` | `true` | Show the date and range picker. With `false`, the card stays on `period` and only shows its dates. |

- `title` sets the card's heading.
- The metrics card takes the [metrics options](#metrics-options) at the root, e.g. `chart_height: 300`.
- Each card has its own period picker.

```yaml
type: custom:sigenergy-flow-sankey
period: last_7_days
```

```yaml
type: custom:sigenergy-flow-statistics
period: month
show_period_picker: false
```

On a summary dashboard, `tap_action` can open a more detailed one:

```yaml
type: custom:sigenergy-flow-scene
tap_action:
  action: navigate
  navigation_path: /dashboard-energy/details
```

## PV strings

Tapping **SOLAR** shows each string's voltage, current, power and energy, with a chart of today.

- `pv_strings` names the strings, in order. The card finds their entities by itself.
- Without `pv_strings`, a string takes its device's name in Sigenergy ESS: the one you gave it, or the one set by `sigen.set_pv_string_names`. Else it shows as PV1, PV2…
- A string without entities is hidden, so the default four names suit 2, 3 or 4 strings.
- A **Third-party PV** row shows when a third-party inverter reports power or energy.
- The **Total** row is the system's solar. The integration counts each string's lifetime energy itself, so the strings may not add up to it.

A string can take its own entities instead. A column it leaves out shows `—`:

```yaml
pv_strings:
  - name: East
    power: sensor.east_power
    voltage: sensor.east_voltage
    current: sensor.east_current
    daily_energy: sensor.east_energy_today
    accumulated_energy: sensor.east_energy_total
  - PV2   # name only: found by itself
```

## Home power usage

Tapping **HOME** lists what uses power now, highest first. **Measured** adds them up against the home consumption, and the rest shows as **Other (unmeasured)**. Tap an entry for its details.

- By default, the list is the Energy dashboard's individual devices that have a power sensor (Home Assistant 2025.12 or later). A device with an **Upstream device** shows under it.
- `home_entities` lists your own instead: entity IDs, or objects with `entity`, `name` and `icon`. A power-flow-card-plus `individual` list works as is.
- `home_entities: false` turns the list off.

Don't list a sensor along with one that already includes it, e.g. a circuit and the meter that feeds it: it would count twice. A ⚠ shows when the loads add up to more than the home.

## Grid details

Tapping **GRID** shows each phase's voltage, current, apparent power and grid power, and the power factor. Tap a value to chart its last 24 hours.

- The voltage and current are the grid sensor's, on SigenStor and Sigen Hybrid systems (Sigenergy ESS 2.1.0, or sigenergy2mqtt 2026.11.26 or later). Otherwise, they are the inverter's.
- These entities are disabled by default (see [Sensors to enable](#sensors-to-enable)). Without any, GRID can't be tapped.
- `grid_phases` sets the number of phases, when detection gets it wrong.
- `show_grid_voltage: true` shows the voltage beside GRID, e.g. **GRID (231V)**.
- `show_phase_mode: true` shows the phase power mode under GRID. **Power Per Phase Mode** balances each phase on its own. **Total Power Mode** balances their sum.

## Electricity prices

GRID shows the current price beside its direction, e.g. **Importing · 28.1¢/kWh** or **Exporting · 6.5¢/kWh**.

- The prices come from the Energy dashboard's grid connection: its **Cost tracking** and **Grid compensation**.
- With one connection per tariff, the card uses the tariff collecting now.
- Prices per kWh in dollars, euros, pounds or crowns show in cents, pence or øre.

Other sensors, or `false` to hide a price:

```yaml
entities:
  grid_import_price: sensor.amber_general_price
  grid_export_price: sensor.amber_feed_in_price
```

## AC and DC car chargers

A charger shows when the integration has it: its power, state and energy, the charger on the garage wall, and its line in the chart. `show_lifetime: false` hides the energy.

The car in the garage:

- By default, it shows while a vehicle is connected to its charger, the charger has power, or the `car_charging` entity says so.
- `car_shown` changes this: always, never, or from an entity such as a `device_tracker`.
- While it's connected, the cable runs to the car and the charger's light is green. It glows and pulses while charging.

### Two AC chargers

A second Sigenergy AC charger shows as **AC CHARGER 2**, in the double garage's other bay. The card finds it by itself. To pick another, set the `_2` keys:

```yaml
entities:
  ac_charger_power_2: sensor.sigen_ac_charger_3_charging_power
  ac_charger_state_2: sensor.sigen_ac_charger_3_system_state
  ac_charger_total_energy_2: sensor.sigen_ac_charger_3_total_energy_consumed
  ac_charger_vehicle_soc_2: sensor.second_car_battery_level
```

With two AC chargers and a DC charger, the garage holds the two AC chargers' cars.

### Double garage

With two chargers, the garage gets a second bay on the left, when the card is wide enough. `garage` changes this.

- The left bay holds the AC charger's car.
- The right bay holds the other charger's car: the second AC charger's, else the DC charger's.
- On a phone in portrait, the card keeps the single garage, with the car that's charging.

![Double garage](docs/screenshots/desktop-double-garage.png)

`car_2`, `car_shown_2`, `car_image_2` and `car_image_night_2` set the second car, like the first car's options:

```yaml
garage: double
car: byd-atto3-orange
car_2: input_select.second_car
car_shown_2: binary_sensor.second_car_home
```

### Which car is on which charger

With two cars and the double garage, an automation can tell the card which car is in each bay. Then the garage shows the right car at each charger, plugged in or not, and each car parked in its bay while it's home.

- The car integration knows where each car is, whether it's plugged in, and how much power it takes.
- The Sigenergy integration knows whether a vehicle is connected to each charger, and how much power it delivers.
- An automation matches the two. For each bay, it writes the car into a text helper, and whether a car is there into a toggle helper. The card reads both.

The example below uses [Tessie](https://www.home-assistant.io/integrations/tessie/). Its entities for a car named "car_a" are `sensor.car_a_charger_power`, `sensor.car_a_charging`, `binary_sensor.car_a_charge_cable` and `device_tracker.car_a_location`. Other car integrations work the same with their own entities: a charging power in kW, a charge cable sensor (on while plugged in), a charging state and a location.

When it's home and not charging, car A parks in the DC charger's bay and car B in the AC charger's.

1. **Create four helpers**: Settings → Devices & services → Helpers → Create helper.
   - Text: "Garage AC car" and "Garage DC car".
   - Toggle: "Garage AC car present" and "Garage DC car present".

   Check their entity IDs: `input_text.garage_ac_car`, `input_text.garage_dc_car`, `input_boolean.garage_ac_car_present` and `input_boolean.garage_dc_car_present`.
2. **Create the automation**: Settings → Automations & scenes → Create automation → ⋮ → Edit in YAML, and paste the YAML below. Then replace:
   - `car_a` and `car_b` with your cars' names in their entity IDs (e.g. `sensor.glacier_charger_power`, `device_tracker.glacier_location`);
   - `model-y-glacier-blue` and `model-3-stealth-grey` with your cars from the [list above](#changing-the-car), car A's and car B's;
   - the Sigenergy entities, if yours differ from Sigenergy ESS's defaults. With sigenergy2mqtt, they are `sensor.sigen_0_ac_charger_1_charging_power`, `sensor.sigen_0_ac_charger_1_running_state`, `sensor.sigen_0_dc_charger_1_output_power`, `sensor.sigen_0_dc_charger_1_running_state` and `sensor.sigen_0_dc_charger_1_vehicle_soc`.

   Check every entity ID against yours: Developer tools → States, filter on `charger` and on your cars' names. The card finds the Sigenergy entities by itself, but the automation doesn't. Sigenergy ESS's IDs can differ from the defaults:

   - Since 2026.8, Home Assistant puts the device's area in front of new entity IDs, e.g. `sensor.bedroom_sigen_ac_charger_charging_power` for a charger in the Bedroom area.
   - An install upgraded from Sigenergy ESS 1.x can have `sensor.sigen_inverter_dc_charger_dc_charger_output_power` for the DC charger's power.

   A missing entity reads as 0, not connected or away, with no error. The automation then shows the wrong cars. Check again after updating Home Assistant or the integrations.

   Save it, then run it once from its ⋮ menu.
3. **Point the card at the helpers**:

   ```yaml
   car: input_text.garage_ac_car
   car_shown: input_boolean.garage_ac_car_present
   car_2: input_text.garage_dc_car
   car_shown_2: input_boolean.garage_dc_car_present
   ```

How the automation decides, whenever any of its entities changes, and at start-up.

Which car is on a charger that reports a vehicle:

- A car that's charging is on the charger whose power is closest to its own.
- Say one car is plugged in but not charging (charging complete, or waiting for solar), and the other isn't plugged in. That car is on the only charger that reports a vehicle:
  - the AC charger, while its state is Reserving, Preparing, EV Ready or Charging;
  - the DC charger, while it reports the vehicle's SOC or a connected state.
- The other car is then on the other charger.
- With both cars plugged in and neither charging, each charger keeps the car it had.

What each bay shows:

- A charger that reports a vehicle: its car, plugged in. The card lights the charger while it delivers power.
- Otherwise, a car that's home and on neither charger, parked in its own bay. If the other car is connected there, it parks in the free bay.
- Otherwise, nothing.

```yaml
alias: Garage cars follow the chargers
mode: queued
triggers:
  - trigger: state
    entity_id:
      - sensor.car_a_charger_power
      - sensor.car_b_charger_power
      - binary_sensor.car_a_charge_cable
      - binary_sensor.car_b_charge_cable
      - sensor.car_a_charging
      - sensor.car_b_charging
      - device_tracker.car_a_location
      - device_tracker.car_b_location
      - sensor.sigen_ac_charger_charging_power
      - sensor.sigen_inverter_dc_charger_output_power
      - sensor.sigen_ac_charger_system_state
      - sensor.sigen_inverter_dc_charger_running_state
      - sensor.sigen_inverter_dc_charger_vehicle_soc
  # Every input above triggers it as it changes; once more at start-up,
  # for a change missed while Home Assistant was down.
  - trigger: homeassistant
    event: start
variables:
  ac: >-
    {{ states('sensor.sigen_ac_charger_charging_power')
       | float(0) | abs }}
  dc: >-
    {{ states('sensor.sigen_inverter_dc_charger_output_power')
       | float(0) | abs }}
  car_a: "{{ states('sensor.car_a_charger_power') | float(0) }}"
  car_b: "{{ states('sensor.car_b_charger_power') | float(0) }}"
  # A car is plugged in while its charge cable is (on: Connected);
  # without that sensor, unless its charging state is disconnected.
  car_a_in: >-
    {%- set cable = states('binary_sensor.car_a_charge_cable') -%}
    {%- if cable in ['on', 'off'] -%} {{ cable == 'on' }}
    {%- else -%}
      {{ states('sensor.car_a_charging')
         not in ['disconnected', 'unknown', 'unavailable'] }}
    {%- endif -%}
  car_b_in: >-
    {%- set cable = states('binary_sensor.car_b_charge_cable') -%}
    {%- if cable in ['on', 'off'] -%} {{ cable == 'on' }}
    {%- else -%}
      {{ states('sensor.car_b_charging')
         not in ['disconnected', 'unknown', 'unavailable'] }}
    {%- endif -%}
  # A charger with a vehicle connected. Sigenergy ESS 2.0
  # stores keys (ev_ready), 1.x labels (EV Ready), sigenergy2mqtt longer
  # labels (Occupied (Charging Gun plugged in...)): all read as keys.
  ac_in: >-
    {{ states('sensor.sigen_ac_charger_system_state')
       | lower | regex_replace(' \\(.*', '') | replace(' ', '_')
       in ['reserving', 'preparing', 'ev_ready', 'charging',
           'charger_and_ev_not_ready', 'charger_ready;_ev_not_ready',
           'charger_not_ready;_ev_ready'] }}
  # The DC charger reads the vehicle's SOC while its gun is in, charging
  # or not.
  dc_in: >-
    {{ states('sensor.sigen_inverter_dc_charger_vehicle_soc')
       | float(0) > 0
       or states('sensor.sigen_inverter_dc_charger_running_state')
       | lower | regex_replace(' \\(.*', '') | replace(' ', '_')
       in ['occupied', 'preparing_comm', 'charging', 'scheduled',
           'ended', 'discharging', 'preparing_insulation',
           'preparing'] }}
  # A charging car goes with the charger whose power is closest to
  # its own.
  car_a_on: >-
    {%- if car_a < 0.5 -%} none
    {%- elif (car_a - ac) | abs <= (car_a - dc) | abs -%} ac
    {%- else -%} dc
    {%- endif -%}
  car_b_on: >-
    {%- if car_b < 0.5 -%} none
    {%- elif (car_b - ac) | abs <= (car_b - dc) | abs -%} ac
    {%- else -%} dc
    {%- endif -%}
  # Nothing charging: a car that's plugged in, alone, goes with the
  # only charger that has a vehicle connected.
  plugged: >-
    {%- if car_a_in and not car_b_in -%} model-y-glacier-blue
    {%- elif car_b_in and not car_a_in -%} model-3-stealth-grey
    {%- endif -%}
  plugged_on: >-
    {%- if ac_in and not dc_in -%} ac
    {%- elif dc_in and not ac_in -%} dc
    {%- endif -%}
  ac_car: >-
    {%- if car_a_on == 'ac' -%} model-y-glacier-blue
    {%- elif car_b_on == 'ac' -%} model-3-stealth-grey
    {%- elif car_a_on == 'dc' -%} model-3-stealth-grey
    {%- elif car_b_on == 'dc' -%} model-y-glacier-blue
    {%- elif plugged and plugged_on == 'ac' -%} {{ plugged }}
    {%- elif plugged == 'model-y-glacier-blue' and plugged_on == 'dc' -%}
      model-3-stealth-grey
    {%- elif plugged and plugged_on == 'dc' -%} model-y-glacier-blue
    {%- elif not car_a_in and not car_b_in -%} model-3-stealth-grey
    {%- endif -%}
  dc_car: >-
    {%- if ac_car == 'model-y-glacier-blue' -%} model-3-stealth-grey
    {%- elif ac_car -%} model-y-glacier-blue
    {%- endif -%}
  # The car on each charger that reports a vehicle. Both plugged in,
  # neither charging: the car it already had.
  ac_now: >-
    {%- if not ac_in -%}
    {%- elif ac_car -%} {{ ac_car }}
    {%- else -%} {{ states('input_text.garage_ac_car') }}
    {%- endif -%}
  dc_now: >-
    {%- if not dc_in -%}
    {%- elif dc_car -%} {{ dc_car }}
    {%- elif ac_now == 'model-y-glacier-blue' -%} model-3-stealth-grey
    {%- elif ac_now -%} model-y-glacier-blue
    {%- else -%} {{ states('input_text.garage_dc_car') }}
    {%- endif -%}
  # A car that's home and on neither charger is parked.
  car_a_free: >-
    {{ is_state('device_tracker.car_a_location', 'home')
       and 'model-y-glacier-blue' not in [ac_now, dc_now] }}
  car_b_free: >-
    {{ is_state('device_tracker.car_b_location', 'home')
       and 'model-3-stealth-grey' not in [ac_now, dc_now] }}
  # A parked car takes its own bay (car A: DC, car B: AC), else the
  # free one.
  ac_bay: >-
    {%- if ac_now -%} {{ ac_now }}
    {%- elif car_b_free -%} model-3-stealth-grey
    {%- elif car_a_free and dc_now -%} model-y-glacier-blue
    {%- endif -%}
  dc_bay: >-
    {%- if dc_now -%} {{ dc_now }}
    {%- elif car_a_free -%} model-y-glacier-blue
    {%- elif car_b_free and ac_now -%} model-3-stealth-grey
    {%- endif -%}
actions:
  # An empty bay keeps its last car, hidden.
  - if: "{{ ac_bay != '' }}"
    then:
      - action: input_text.set_value
        target:
          entity_id: input_text.garage_ac_car
        data:
          value: "{{ ac_bay }}"
  - action: "input_boolean.turn_{{ 'on' if ac_bay else 'off' }}"
    target:
      entity_id: input_boolean.garage_ac_car_present
  - if: "{{ dc_bay != '' }}"
    then:
      - action: input_text.set_value
        target:
          entity_id: input_text.garage_dc_car
        data:
          value: "{{ dc_bay }}"
  - action: "input_boolean.turn_{{ 'on' if dc_bay else 'off' }}"
    target:
      entity_id: input_boolean.garage_dc_car_present
```

## Solar production forecast

Today's Power metrics show the rest of the day dashed: the solar and the home consumption expected.

- **Solar:** Home Assistant's solar forecast, set in the **Energy** dashboard (e.g. [Forecast.Solar](https://www.home-assistant.io/integrations/forecast_solar/), Open-Meteo Solar Forecast or Solcast). Without one, the average of the last 7 days.
- **Home:** the average of the last 7 days.
- A previous day shows the solar forecast recorded that day, for as long as Home Assistant keeps the history (10 days by default).
- `show_forecast: false` hides the forecast.

The **Solar forecast** tile shows today's forecast, with:

- **(Perf today: N%)**: the solar produced so far, against the forecast up to now. Tap the tile for a chart.
- **(Perf 7 days: N%)**: the previous 7 days, against their forecasts.

Without a forecast, the tile shows the last 7 days' average. `solar_forecast_today` sets another entity, or `false` hides the tile.

Forecast.Solar's figures are wrong away from UTC (Australia, Asia, the Americas) until Home Assistant ships the fixed library ([forecast_solar#427](https://github.com/home-assistant-libs/forecast_solar/pull/427)). The tile is wrong with them.

## Weather forecast

The scene shows the weather: cloud, fog, rain, storms, hail, snow or wind, by day and at night. `weather_scene: false` keeps the clear photos.

It reads `weather.forecast_home`, which Home Assistant sets up for your home. To use another weather entity:

```yaml
entities:
  weather: weather.my_station
```

![Snowy weather](docs/screenshots/desktop-weather-snowy.png)

## Inverter efficiency

Tapping **SigenStor** shows the battery and the inverter:

- the inverter's intake (solar, the battery, a car on the DC charger, or the grid), its AC output, loss and efficiency;
- the whole system's efficiency;
- the battery's round trip over the last 30 days: **AC** (what you get back for what you put in, the inverter's losses included) and **DC** (the battery alone);
- a chart of the last 24 hours.

The inverter's own consumption is about constant, so its efficiency drops at low power. With several inverters, the figures cover all of them. `show_inverter_efficiency: true` also shows the efficiency beside SigenStor's power.

## Energy statistics

The **Energy statistics** diagram shows where the period's energy came from (solar, battery, EVDC, grid) and where it went (battery, EVDC, load, EVAC, grid).

- Select a source or a consumer to see its share. Select it again to go back.
- Home Assistant records only totals, so the split between sources and consumers is an estimate.
- It reads the statistics of the lifetime energy counters, so it needs Home Assistant's recorder. A part without its sensor is left out.
- `show_energy_statistics: false` hides it.

## Battery modules

With the [mySigen cloud add-on](https://github.com/TypQxQ/Sigenergy-Local-Modbus-mySigen) (Sigenergy ESS) or sigenergy2mqtt's Cloud access, tap the SigenStor in the photo for each battery module:

- its charge level;
- its average cell temperature and voltage;
- its energy discharged, and its cycles.

Tap a reading to chart it for every module over the last 24 hours. There is nothing to configure. With several inverters and the add-on, **‹** and **›** pick the inverter.

## Power limits

While the battery or PV limits are in force (Remote EMS, or **Apply ESS and PV limits in all EMS modes**), a gauge shows beside SigenStor or SOLAR. It turns amber once the power reaches the limit. A gauge also shows beside GRID while the grid export or import limit is reached. Tap the reading for the limit.

Both integrations create these entities disabled. Enable the plant's **ESS maximum charging power limit**, **ESS maximum discharging power limit**, **PV maximum power limit**, **Apply ESS and PV limits in all EMS modes**, **Remote EMS**, **Grid export power limit** and **Grid import power limit**.

## Style

- `style`: the photo. `auto` (default) shows the day photo between sunrise and sunset, the night photo otherwise. `day` or `night` keeps one.
- `theme`: the colours. `auto` (default) follows Home Assistant's light or dark mode. `light` or `dark` keeps one.

```yaml
type: custom:sigenergy-flow-card
style: day
theme: dark
```

## Language

The card shows in your Home Assistant profile's language when it has a translation, else in English:

- English
- French
- German
- Dutch
- Spanish

Translations are welcome: see [`translations/`](translations/README.md).

- Entity names and states come from Home Assistant, in your language.
- Times follow your profile's **Time format**, and the period's dates its **Date format**. `time_format` and `date_format` change them.

`translations` changes the language or the text:

- a language, e.g. `translations: nl`, whatever your profile's;
- a file's URL, e.g. a translation you're writing (see [`translations/`](translations/README.md));
- a mapping that replaces single texts:

  ```yaml
  translations:
    Grid imported: Bought
    SOLAR: PV
  ```

## Custom entities

`entities:` replaces any entity the card reads, e.g. for another brand of inverter.

- **Not set:** the card's default, below. Where a plant and an inverter sensor both exist, the plant's comes first: it covers every inverter.
- **An entity ID:** that entity.
- **`false`:** hides that item.

Power and energy can be in W, kW or MW and Wh, kWh or MWh.

The solar keys (`pv_power`, `daily_pv_energy`, `stat_pv`) cover all PV, a third-party inverter's included. With a third-party inverter on Sigenergy ESS, enable **Total Generation of Third Party Inverter**: the integration creates it disabled.

| Key | Default | Used for |
| --- | --- | --- |
| `pv_power` | `sensor.sigen_plant_pv_power` | SOLAR value, solar wire, chart. All PV, the third-party inverter's included. |
| `home_power` | `sensor.sigen_plant_consumed_power` | HOME value, home wire, chart, home usage dialog |
| `battery_power` | `sensor.sigen_plant_battery_power`, fallback `sensor.sigen_inverter_battery_power` | Battery value and status, wire, chart. Positive while charging (see `battery_power_invert`). |
| `battery_soc` | `sensor.sigen_plant_battery_state_of_charge`, fallback `sensor.sigen_inverter_battery_state_of_charge` | SOC label, tile, bar and stored-energy history |
| `battery_capacity` | `sensor.sigen_plant_rated_energy_capacity` | Stored energy (SOC × capacity), battery remaining time |
| `battery_charge_cut_off_soc` | `sensor.sigen_plant_charge_cut_off_soc`, fallback `number.sigen_plant_ess_charge_cut_off_state_of_charge` | Remaining time while charging. Without it, the time counts to 100%. |
| `battery_discharge_cut_off_soc` | `sensor.sigen_plant_discharge_cut_off_soc`, fallback `number.sigen_plant_ess_discharge_cut_off_state_of_charge` | Remaining time while discharging off grid, and the idle power-cut estimate. Without it, the time counts to 0%. |
| `battery_backup_soc` | `number.sigen_plant_ess_backup_state_of_charge` | Remaining time while discharging on grid, down to this SOC (see `battery_remaining_target`). |
| `grid_status` | `sensor.sigen_plant_grid_connection_status` | On or off grid. Off grid, GRID is hidden and the title ends with "(Off Grid)". Also the remaining time's target. Without it, or with `false`, the card assumes on grid. |
| `grid_import_power` | `sensor.sigen_plant_grid_import_power` | GRID value and status, wire, chart. Positive while importing. |
| `grid_export_power` | `sensor.sigen_plant_grid_export_power` | GRID value and status, wire, chart. Positive while exporting. |
| `generator_power` | none (computed) | The generator's power while it runs, shown in GRID's place. Without it, the card computes it from the other flows. |
| `stat_generator` | `sensor.sigen_plant_total_energy_output_of_oil_fueled_generator` | The generator's lifetime energy. While it rises, GRID shows the generator. |
| `phase_mode` | `switch.sigen_plant_independent_phase_power_control` | Phase power mode line under GRID |
| `ess_charge_limit` | `number.sigen_plant_ess_maximum_charging_power_limit`, fallback `number.sigen_plant_ess_max_charging_limit` | The battery charge limit, beside SigenStor and in the battery modules dialog while limits are in force (see [Battery modules](#battery-modules)). |
| `ess_discharge_limit` | `number.sigen_plant_ess_maximum_discharging_power_limit`, fallback `number.sigen_plant_ess_max_discharging_limit` | The battery discharge limit, likewise. |
| `pv_power_limit` | `number.sigen_plant_pv_maximum_power_limit`, fallback `number.sigen_plant_pv_max_power_limit` | The PV limit, likewise. |
| `power_limits_switch` | `switch.sigen_plant_apply_ess_and_pv_limits_in_all_ems_modes` | On: the limits are in force (Modbus V2.10). |
| `remote_ems` | `switch.sigen_plant_remote_ems_controlled_by_home_assistant` | On: the limits are in force. |
| `grid_export_limit`, `grid_import_limit` | `number.sigen_plant_grid_export_power_limit`, `…_grid_import_power_limit`; fallback `number.sigen_plant_grid_export_limitation`, `…_grid_import_limitation` | An amber gauge beside GRID while the grid export or import reaches its limit. |
| `grid_voltage` | none (the phases' average voltage) | Value beside GRID with `show_grid_voltage` |
| `grid_phase_a_voltage`, `grid_phase_b_voltage`, `grid_phase_c_voltage` | `sensor.sigen_inverter_phase_a_voltage`, `…_b_…`, `…_c_…` | The inverter's voltage on each phase, in the grid details. Also phase detection and the GRID voltage. |
| `grid_phase_a_current`, `grid_phase_b_current`, `grid_phase_c_current` | `sensor.sigen_inverter_phase_a_current`, `…_b_…`, `…_c_…` | The inverter's current on each phase, in the grid details. With the voltage, it gives the apparent power. |
| `grid_sensor_phase_a_voltage`, `grid_sensor_phase_b_voltage`, `grid_sensor_phase_c_voltage` | `sensor.sigen_plant_grid_phase_a_voltage`, `…_b_…`, `…_c_…` | The grid sensor's voltage on each phase, in the grid details instead of the inverter's. Also phase detection and the GRID voltage. |
| `grid_sensor_phase_a_current`, `grid_sensor_phase_b_current`, `grid_sensor_phase_c_current` | `sensor.sigen_plant_grid_phase_a_current`, `…_b_…`, `…_c_…` | The grid sensor's current on each phase, in the grid details instead of the inverter's. |
| `grid_power_factor` | `sensor.sigen_inverter_power_factor` | The inverter's power factor, in the grid details. |
| `grid_import_price`, `grid_export_price` | the Energy dashboard's | Your electricity retailer's buy and sell prices, under GRID while importing or exporting. `false` hides them (see [Electricity prices](#electricity-prices)). |
| `grid_phase_a_active_power`, `grid_phase_b_active_power`, `grid_phase_c_active_power` | `sensor.sigen_plant_grid_phase_a_active_power`, `…_b_…`, `…_c_…` | The grid sensor's power on each phase, positive while importing, in the grid details. Also phase detection. |
| `ac_charger_power` | `sensor.sigen_ac_charger_charging_power` | AC charger value, chart. The AC charger only appears if this exists. |
| `ac_charger_state` | `sensor.sigen_ac_charger_system_state` | AC charger state text |
| `ac_charger_total_energy` | `sensor.sigen_ac_charger_total_energy_consumed` | AC charger energy consumed |
| `ac_charger_vehicle_soc` | none | Vehicle battery level on the AC charger |
| `ac_charger_vehicle_range` | none | Vehicle range on the AC charger |
| `ac_charger_power_2`, `ac_charger_state_2`, `ac_charger_total_energy_2` | found (see [Two AC chargers](#two-ac-chargers)) | A second AC charger's power, state and energy consumed |
| `ac_charger_vehicle_soc_2`, `ac_charger_vehicle_range_2` | none | Vehicle battery level and range on the second AC charger |
| `dc_charger_power` | `sensor.sigen_inverter_dc_charger_output_power` | DC charger value, chart. The DC charger only appears if this exists. |
| `dc_charger_state` | `sensor.sigen_inverter_dc_charger_running_state` | DC charger state. A vehicle shows in the garage while it's connected: Occupied, Preparing, Charging, Scheduled, Ended or Discharging. |
| `dc_charger_vehicle_soc` | `sensor.sigen_inverter_dc_charger_vehicle_soc` | Vehicle battery level on the DC charger. It's above 0 while a vehicle is plugged in, which shows it in the garage. |
| `dc_charger_limit` | `number.sigen_inverter_dc_charger_max_charging_power_limit`, fallback `number.sigen_inverter_dc_charger_maximum_charging_power_limit` (Sigenergy ESS 2.0 installs) | Opens when you tap the DC charger (⚙) |
| `car_charging` | none | Shows the car in the garage while on, `charging` or above 0, e.g. a car's or third-party charger's charging sensor |
| `car_charging_2` | none | With the double garage, shows the second car while on, `charging` or above 0 |
| `dc_charger_lifetime_charged_energy` | `sensor.sigen_plant_total_charged_energy_of_the_evdc`, fallback `sensor.sigen_inverter_dc_charger_total_charging_capacity`, then `sensor.sigen_inverter_dc_charger_total_charging_energy` (Sigenergy ESS 2.0 installs) | DC charger lifetime line (↓ charged) |
| `dc_charger_lifetime_discharged_energy` | `sensor.sigen_plant_total_discharged_energy_of_the_evdc`, fallback `sensor.sigen_inverter_dc_charger_total_discharging_capacity`, then `sensor.sigen_inverter_dc_charger_total_discharging_energy` (Sigenergy ESS 2.0 installs) | DC charger lifetime line (↑ discharged, hidden while 0) |
| `pv_strings_power` | `sensor.sigen_plant_sigen_pv_power` | PV Strings **Total** power, for the Sigenergy PV inputs. The Total row adds `third_party_pv_power`. |
| `pv_strings_lifetime_energy` | `sensor.sigen_plant_total_generation_of_self_pv`, fallback `sensor.sigen_plant_total_pv_generation`, then `sensor.sigen_inverter_total_pv_energy` | PV Strings **Total** lifetime energy, for the Sigenergy PV inputs. The Total row adds `third_party_pv_lifetime_energy`. Systems with only Sigenergy PV usually have just `sensor.sigen_plant_total_pv_generation` enabled. |
| `third_party_pv_power` | `sensor.sigen_plant_third_party_pv_power` | PV Strings **Third-party PV** row and chart line |
| `third_party_pv_daily_energy` | `sensor.sigen_plant_daily_third_party_inverter_energy` | PV Strings **Third-party PV** row (Today). Added to a Sigenergy-only `daily_pv_energy` default. |
| `third_party_pv_lifetime_energy` | `sensor.sigen_plant_total_generation_of_third_party_inverter` | PV Strings **Third-party PV** row (Lifetime). Added to a Sigenergy-only `stat_pv` default. |
| `inverter_active_power` | `sensor.sigen_inverter_active_power` | The inverter's AC power, for its loss and efficiency (see [Inverter efficiency](#inverter-efficiency)). With several inverters, the card adds up each one's unless this is set. |
| `inverter_loss_power` | none (computed) | The inverter's loss, when an entity gives it. Otherwise the card computes it. |
| `daily_pv_energy` | `sensor.sigen_plant_daily_pv_energy`, fallback `sensor.sigen_inverter_daily_pv_energy` (the Sigenergy PV, plus `third_party_pv_daily_energy`) | Solar produced tile, PV Strings **Total** (Today). All PV, the third-party inverter's included. |
| `daily_grid_import_energy` | `sensor.sigen_plant_daily_grid_import_energy` | Grid imported tile |
| `daily_grid_export_energy` | `sensor.sigen_plant_daily_grid_export_energy` | Grid exported tile |
| `daily_battery_charge_energy` | `sensor.sigen_plant_daily_battery_charge_energy`, fallback `sensor.sigen_inverter_daily_charge_energy` | Battery charged tile |
| `daily_battery_discharge_energy` | `sensor.sigen_plant_daily_battery_discharge_energy`, fallback `sensor.sigen_inverter_daily_discharge_energy` | Battery discharged tile |
| `solar_forecast_today` | the Energy dashboard's solar forecast (Forecast.Solar or Solcast) | Solar forecast tile: today's forecast for all PV, in energy (see [Solar production forecast](#solar-production-forecast)) |
| `stat_pv` | `sensor.sigen_plant_total_pv_generation` (the Sigenergy PV, plus `third_party_pv_lifetime_energy`) | Energy statistics' solar, PV Strings **Total** (Lifetime). All PV, the third-party inverter's included. |
| `stat_battery_discharge` | `sensor.sigen_plant_total_discharged_energy_of_the_ess` | Energy statistics: the battery as a source |
| `stat_battery_charge` | `sensor.sigen_plant_total_charged_energy_of_the_ess` | Energy statistics: the battery as a consumer |
| `stat_grid_import` | `sensor.sigen_plant_total_imported_energy` | Energy statistics: the grid as a source |
| `stat_grid_export` | `sensor.sigen_plant_total_exported_energy` | Energy statistics: the grid as a consumer |
| `stat_evac_charge` | `sensor.sigen_plant_total_charged_energy_of_the_evac`, fallback `sensor.sigen_ac_charger_total_energy_consumed` | Energy statistics: the AC charger |
| `weather` | `weather.forecast_home`, fallback `weather.home` | Weather icon and temperature at the top left of the scene. Hidden when the entity doesn't exist. Tap it to open the forecast. |

An example for another brand:

```yaml
type: custom:sigenergy-flow-card
battery_power_invert: true
entities:
  pv_power: sensor.inverter_pv_power
  home_power: sensor.inverter_load_power
  battery_power: sensor.inverter_battery_power
  battery_soc: sensor.inverter_battery_soc
  battery_capacity: sensor.battery_capacity
  grid_import_power: sensor.grid_import_power
  grid_export_power: sensor.grid_export_power
  daily_pv_energy: sensor.pv_energy_today
  daily_grid_import_energy: sensor.grid_import_today
  daily_grid_export_energy: sensor.grid_export_today
  daily_battery_charge_energy: sensor.battery_charge_today
  daily_battery_discharge_energy: sensor.battery_discharge_today
  phase_mode: false
  ac_charger_power: false
  dc_charger_power: false
pv_strings:
  - name: East
    power: sensor.pv1_power
    voltage: sensor.pv1_voltage
    current: sensor.pv1_current
    daily_energy: false
    accumulated_energy: false
  - name: West
    power: sensor.pv2_power
    voltage: sensor.pv2_voltage
    current: sensor.pv2_current
    daily_energy: false
    accumulated_energy: false
```

## sigenergy2mqtt

With `sigenergy_backend: sigenergy2mqtt`, the card reads the entities [sigenergy2mqtt](https://github.com/seud0nym/sigenergy2mqtt) publishes. It assumes the default prefix `sigen`, plant `0`, and the inverter and DC charger at Modbus address 1. Otherwise, set the keys under `entities:`.

```yaml
type: custom:sigenergy-flow-card
sigenergy_backend: sigenergy2mqtt
```

| Key | sigenergy2mqtt default |
| --- | --- |
| `pv_power` | `sensor.sigen_0_total_pv_power`, fallback `sensor.sigen_0_plant_pv_power` |
| `home_power` | `sensor.sigen_0_general_load_power`; without it, calculated (see below) |
| `battery_power` | `sensor.sigen_0_plant_battery_power`, fallback `sensor.sigen_0_inverter_1_charge_discharge_power` |
| `battery_soc` | `sensor.sigen_0_plant_battery_soc`, fallback `sensor.sigen_0_inverter_1_battery_soc` |
| `battery_capacity` | `sensor.sigen_0_plant_rated_energy_capacity`, fallback `sensor.sigen_0_inverter_1_rated_battery_capacity` |
| `battery_charge_cut_off_soc` | `number.sigen_0_plant_ess_charge_cut_off_soc` |
| `battery_discharge_cut_off_soc` | `number.sigen_0_plant_ess_discharge_cut_off_soc` |
| `battery_backup_soc` | `number.sigen_0_plant_ess_backup_soc` |
| `grid_status` | `sensor.sigen_0_plant_grid_status` |
| `grid_import_power` | `sensor.sigen_0_grid_sensor_import_power` |
| `grid_export_power` | `sensor.sigen_0_grid_sensor_export_power` |
| `generator_power` | none (computed) |
| `stat_generator` | `sensor.sigen_0_plant_total_generator_output_energy`, fallback `sensor.sigen_0_si_total_generator_output_energy` |
| `phase_mode` | `switch.sigen_0_plant_independent_phase_power_control` |
| `ess_charge_limit` | `number.sigen_0_plant_max_charging_limit` |
| `ess_discharge_limit` | `number.sigen_0_plant_max_discharging_limit` |
| `pv_power_limit` | `number.sigen_0_plant_pv_max_power_limit` |
| `power_limits_switch` | `switch.sigen_0_plant_remote_ems_power_limit_global_enable` |
| `remote_ems` | `switch.sigen_0_plant_remote_ems` |
| `grid_export_limit`, `grid_import_limit` | `number.sigen_0_plant_grid_max_export_limit`, `…_grid_max_import_limit` |
| `grid_voltage` | none (the phases' average voltage) |
| `grid_phase_a_voltage`, `…_b_…`, `…_c_…` | `sensor.sigen_0_inverter_1_phase_a_voltage`, `…_b_…`, `…_c_…` |
| `grid_phase_a_current`, `…_b_…`, `…_c_…` | `sensor.sigen_0_inverter_1_phase_a_current`, `…_b_…`, `…_c_…` |
| `grid_sensor_phase_a_voltage`, `…_b_…`, `…_c_…` | `sensor.sigen_0_plant_grid_phase_a_voltage`, `…_b_…`, `…_c_…` |
| `grid_sensor_phase_a_current`, `…_b_…`, `…_c_…` | `sensor.sigen_0_plant_grid_phase_a_current`, `…_b_…`, `…_c_…` |
| `grid_power_factor` | `sensor.sigen_0_inverter_1_power_factor` |
| `grid_import_price`, `grid_export_price` | the Energy dashboard's |
| `grid_phase_a_active_power`, `…_b_…`, `…_c_…` | `sensor.sigen_0_plant_grid_phase_a_active_power`, `…_b_…`, `…_c_…` |
| `ac_charger_power` | `sensor.sigen_0_ac_charger_1_charging_power`, fallback `sensor.sigen_0_ac_charger_2_charging_power`, then `sensor.sigen_0_ac_charger_1_rated_charging_power`, then `sensor.sigen_0_ac_charger_2_rated_charging_power` |
| `ac_charger_state` | `sensor.sigen_0_ac_charger_1_running_state`, fallback `sensor.sigen_0_ac_charger_2_running_state` |
| `ac_charger_total_energy` | `sensor.sigen_0_ac_charger_1_total_energy_consumed`, fallback `sensor.sigen_0_ac_charger_2_total_energy_consumed` |
| `ac_charger_vehicle_soc` | none |
| `ac_charger_vehicle_range` | none |
| `ac_charger_power_2`, `ac_charger_state_2`, `ac_charger_total_energy_2` | found (see [Two AC chargers](#two-ac-chargers)) |
| `ac_charger_vehicle_soc_2`, `ac_charger_vehicle_range_2` | none |
| `dc_charger_power` | `sensor.sigen_0_dc_charger_1_output_power` |
| `dc_charger_state` | `sensor.sigen_0_dc_charger_1_running_state` |
| `dc_charger_vehicle_soc` | `sensor.sigen_0_dc_charger_1_vehicle_soc` |
| `dc_charger_limit` | `number.sigen_0_dc_charger_1_max_charging_power_limit` |
| `car_charging` | none |
| `car_charging_2` | none |
| `dc_charger_lifetime_charged_energy` | `sensor.sigen_0_evdc_total_charge_energy`, fallback `sensor.sigen_0_si_evdc_total_charge_energy`, then `sensor.sigen_0_dc_charger_1_total_charging_capacity` |
| `dc_charger_lifetime_discharged_energy` | `sensor.sigen_0_evdc_total_discharge_energy`, fallback `sensor.sigen_0_si_evdc_total_discharge_energy`, then `sensor.sigen_0_dc_charger_1_total_discharging_capacity` |
| `pv_strings_power` | `sensor.sigen_0_plant_pv_power`, fallback `sensor.sigen_0_inverter_1_pv_power` |
| `pv_strings_lifetime_energy` | `sensor.sigen_0_si_total_self_pv_generation`, fallback `sensor.sigen_0_plant_lifetime_pv_energy`, then `sensor.sigen_0_inverter_1_lifetime_pv_energy` |
| `third_party_pv_power` | `sensor.sigen_0_third_party_pv_power` |
| `third_party_pv_daily_energy` | none |
| `third_party_pv_lifetime_energy` | `sensor.sigen_0_third_party_pv_lifetime_production`, fallback `sensor.sigen_0_si_total_third_party_pv_generation` |
| `inverter_active_power` | `sensor.sigen_0_inverter_1_active_power` |
| `inverter_loss_power` | `sensor.sigen_0_inverter_1_self_consumed_power` |
| `daily_pv_energy` | `sensor.sigen_0_total_daily_pv_energy`, fallback `sensor.sigen_0_daily_pv_energy`, then `sensor.sigen_0_inverter_1_daily_pv_energy` |
| `daily_grid_import_energy` | `sensor.sigen_0_grid_sensor_daily_import_energy` |
| `daily_grid_export_energy` | `sensor.sigen_0_grid_sensor_daily_export_energy` |
| `daily_battery_charge_energy` | `sensor.sigen_0_daily_charge_energy`, fallback `sensor.sigen_0_inverter_1_daily_charge_energy` |
| `stat_pv` | `sensor.sigen_0_lifetime_pv_energy`, fallback `sensor.sigen_0_plant_lifetime_pv_energy`, then `sensor.sigen_0_si_total_self_pv_generation`, then `sensor.sigen_0_inverter_1_lifetime_pv_energy` (the first inverter alone) |
| `stat_battery_charge` | `sensor.sigen_0_accumulated_charge_energy`, fallback `sensor.sigen_0_si_total_charged_energy` |
| `stat_battery_discharge` | `sensor.sigen_0_accumulated_discharge_energy`, fallback `sensor.sigen_0_si_total_discharged_energy` |
| `stat_grid_import` | `sensor.sigen_0_grid_sensor_lifetime_import_energy`, fallback `sensor.sigen_0_si_total_imported_energy` |
| `stat_grid_export` | `sensor.sigen_0_grid_sensor_lifetime_export_energy`, fallback `sensor.sigen_0_si_total_exported_energy` |
| `stat_evac_charge` | `sensor.sigen_0_si_total_ev_ac_charged_energy`, fallback `sensor.sigen_0_ac_charger_1_total_energy_consumed`, then `sensor.sigen_0_ac_charger_2_total_energy_consumed` |
| `daily_battery_discharge_energy` | `sensor.sigen_0_daily_discharge_energy`, fallback `sensor.sigen_0_inverter_1_daily_discharge_energy` |
| `solar_forecast_today` | the Energy dashboard's solar forecast: `sensor.energy_production_today` (Forecast.Solar) or `sensor.solcast_pv_forecast_forecast_today` (Solcast) |

- Without General Load Power (some systems don't have it), HOME is calculated from the other flows.
- sigenergy2mqtt has no daily energy for a third-party inverter, so today's **Solar produced** can count only the Sigenergy PV.
- On installs from before July 2025, the solar statistics can jump that month. Developer Tools → Statistics can fix it.

## Using the card with a third-party charger

A charger from another brand can take the AC charger's place: point the AC charger's keys at its entities.

- Sigenergy doesn't know about it, so its home consumption (`sensor.sigen_plant_consumed_power`) includes the charger's power.
- `home_includes_ac_charger: true` deducts it from HOME, the Power metrics' Home line and the home's forecast.
- Energy statistics and Energy metrics need nothing. Their Load is what's left once the other flows, the charger included, are counted.

```yaml
home_includes_ac_charger: true
entities:
  ac_charger_power: sensor.wallbox_charging_power          # W or kW
  ac_charger_total_energy: sensor.wallbox_total_energy     # the lifetime reading
  stat_evac_charge: sensor.wallbox_total_energy            # the EVAC in Energy statistics and Energy metrics
  car_charging: binary_sensor.wallbox_cable_connected      # the car and its plugged-in cable while a car is connected
```

- `ac_charger_state` only knows Sigenergy's states. So `car_charging` takes the charger's (or the car's) plugged-in sensor instead.
- With sigenergy2mqtt and General Load Power disabled (its default), HOME is the balance of the other flows, which already leaves the charger out. The option has no effect then.

**A charger on the Gateway's smart port:** Sigenergy sees it as a smart load and counts its power in the home's consumption. It's set up like any other third-party charger, with the smart load's sensors.

1. Enable the smart load's power and total consumption sensors. Both integrations create them disabled. The number is the smart port's slot.
   - Sigenergy ESS: `sensor.sigen_plant_smart_load_1_power` and `sensor.sigen_plant_smart_load_1_total_consumption`.
   - sigenergy2mqtt: `sensor.sigen_0_smart_load_01_power` and `sensor.sigen_0_smart_load_01_total_consumption`.
2. Point the AC charger's keys at them:

   ```yaml
   home_includes_ac_charger: true
   entities:
     ac_charger_power: sensor.sigen_plant_smart_load_1_power
     ac_charger_total_energy: sensor.sigen_plant_smart_load_1_total_consumption
     stat_evac_charge: sensor.sigen_plant_smart_load_1_total_consumption
     car_charging: binary_sensor.garage_tesla_wall_connector_vehicle_connected
   ```

- The smart port reports only power and energy. `car_charging` takes the charger's own "vehicle connected" sensor, so the car and its cable show while it's plugged in, charging or not. The example is a Tesla Wall Connector named Garage, through Home Assistant's Tesla Wall Connector integration.
- The charger reads as charging while the smart load draws power. Its "contactor closed" sensor isn't needed.
- Home Assistant keeps statistics only from when a sensor is enabled, so EVAC in past periods starts then.

## Changing the car

`car` replaces the car in the garage with one from the card's [`cars/`](cars) folder, listed in [`cars/cars.json`](cars/cars.json), by name:

```yaml
car: byd-atto3-orange
```

Or name an entity whose state is the car's name, such as an `input_select`, or a template sensor that says which car is plugged in. The garage follows its state:

```yaml
car: input_select.garage_car
```

While the entity is unknown or unavailable, or its state isn't a car's name, the card shows the built-in car.

<!-- cars: generated from cars/cars.json by tools/make-car.py -->
- `audi-q4-etron-black`: Audi Q4 e-tron, Black
- `byd-atto1-arctic-blue`: BYD Atto 1, Arctic Blue
- `byd-atto3-orange`: BYD Atto 3, Orange
- `byd-seal-indigo-grey`: BYD Seal, Indigo Grey
- `hyundai-kona-electric-red`: Hyundai Kona Electric, Red
- `leapmotor-b10-starry-night-blue`: Leapmotor B10, Starry Night Blue
- `lotus-eletre-red`: Lotus Eletre, Red
- `mazda-cx80-machine-grey`: Mazda CX-80 PHEV, Machine Grey Metallic
- `mg-zsev-diamond-red`: MG ZS EV Excite, Diamond Red
- `mg4-camden-grey`: MG4, Camden Grey
- `mg4-urban-stone-green`: MG4 Urban, Stone Green
- `peugeot-e3008-ingaro-blue`: Peugeot E-3008, Ingaro Blue
- `polestar-2-storm`: Polestar 2, Storm
- `taycan-dolomite-grey`: Porsche Taycan, Dolomite Grey
- `model-3-stealth-grey`: Tesla Model 3, Stealth Grey
- `model-y-glacier-blue`: Tesla Model Y, Glacier Blue
- `model-y-stealth-grey`: Tesla Model Y, Stealth Grey
- `volvo-ex90-black`: Volvo EX90, Black
<!-- end cars -->

- The card loads the car from GitHub, so a car added there is available without updating the card.
- A name that doesn't load leaves the built-in car. The browser's console says which image is missing.
- The cars are overlays made by `tools/make-car.py`: small transparent images of the garage's inside. The card draws them at a fixed place over its own photo, so they can't move the house, the battery or the flows.
- `car_image` and `car_image_night` take your own overlay instead, by URL. A file in `/config/www/` works as `/local/<name>-day.avif`.

To make another car:

1. Set up Python for the image tools once (see [Python for the image tools](#python-for-the-image-tools)). Then run `python3 tools/make-car.py --write-sources DIR`. It writes `car-source-day.png` and `car-source-night.png` into `DIR`: the card's photos without the charger.
2. Ask an image generator (ChatGPT and Gemini work) to edit them, with the request in [`cars/PROMPT.md`](cars/PROMPT.md). Attach a photo of the real car as a reference. The request asks it to:
   - replace the car in the garage with your model and colour;
   - park it in the same place, at the same size and angle;
   - change nothing else, and keep the images at 1676 × 469.
3. Run `python3 tools/make-car.py car-day.png car-night.png cars/<name> --model "<model>" --colour "<colour>"`. It:
   - aligns each result to the card's photo, and refuses it if the house was reframed or redrawn;
   - writes `cars/<name>-day.avif`, `cars/<name>-night.avif` and `cars/<name>-preview.png`;
   - adds the car to `cars/cars.json` and to the list above.

   Check the preview: a car that the generator scaled or moved inside the garage still looks wrong.

Made a car that isn't listed? Please share it so others can use it too:

- Open a pull request with what step 3 wrote for a `<model>-<colour>` name: the two images, `cars/cars.json` and the README. Put the preview in its description.
- If you can't run the tool, open an issue with the two images from the generator, and the car's model and colour.

## Changing the artwork

The images:

- `images/house_day.png` and `images/house_night.png` are the scene photos. They show the house without a car charger.
- `images/garage_day.png` and `images/garage_night.png` are the same photos with the car removed, in the first photo's frame (1676 pixels wide). The tool keeps only the garage's inside from them, cut at the pillar the photos keep. The card draws that patch over the car to hide it.
- `images/charger_day.png` and `images/charger_night.png` are the charger on the garage wall: a separate transparent image of the same size. The card draws it only when an AC or DC charger is present.
- `images/charger_day_plugged.png` and `images/charger_night_plugged.png` show the charger plugged into the car.
- `images/charger_day_led.png` and `images/charger_night_led.png` are its light's glow while charging.
- `tools/make-plugged.py` makes the plugged and light images from the other two. It paints out the connector, turns the light green, and draws the cable into the dark under the car's front.

`tools/embed-artwork.py` embeds the images in the card:

- It places each photo in the card's coordinates, with a scale and offset measured against the first photo and kept in the tool.
- It adds a short band above and below for the readings.
- It scales each charger to the wall position.

After changing any image, regenerate the embedded copy. If a new photo is framed differently, update its entry in `REGISTRATION` first.

```sh
python3 tools/embed-artwork.py
```

The weather photos are made from the renders in `images/weather/`: `<condition>.jpg`, `<condition>-empty.jpg` without the car, and `<condition>-night.jpg`.

```sh
python3 tools/make-weather.py [condition ...]
```

### Python for the image tools

The tools in `tools/` that make images need Python 3.9 or later and two packages:

- [Pillow](https://python-pillow.org) 11.3 or later, for AVIF;
- [NumPy](https://numpy.org).

`tools/requirements.txt` lists them. Install them in a virtual environment, so your system's Python is left alone. From the repository's folder, once:

```sh
python3 -m venv .venv
.venv/bin/pip install -r tools/requirements.txt
```

On Windows:

```bat
py -m venv .venv
.venv\Scripts\pip install -r tools\requirements.txt
```

Then activate it in each new terminal before running a tool:

```sh
source .venv/bin/activate
```

On Windows, run `.venv\Scripts\activate` instead. While it is active, `python3` (`python` on Windows) uses these packages, so the commands above work as written. `deactivate` leaves it.

An error such as `No module named 'numpy'` means the environment isn't active.

## Utilities

Small Python scripts in `tools/` query the system directly over Modbus TCP (port 502). They need [pymodbus](https://github.com/pymodbus-dev/pymodbus). Each takes the Sigenergy system's address as its only argument, e.g. `tools/sigen_soc.py 192.168.1.50`.

- `tools/sigen_soc.py`: prints the battery state of charge.
- `tools/sigen_powermode.py`: reports whether Independent Phase Control is active.
- `tools/sigen_evac.py`: scans Modbus device IDs to find the AC charger (EVAC), and prints its total energy consumed.

The card itself reads everything from Home Assistant entities, battery level, phase power mode and AC charger energy included. It doesn't need these scripts: they're for use outside Home Assistant.

`tools/check-translations.js` collects the card's English text into `translations/en.json` and checks each translation against it (see [`translations/README.md`](translations/README.md)).

`tools/screenshots.js` regenerates the screenshots in `docs/screenshots/`. It renders one simulated day and the week before it, so the tiles, charts and statistics agree. It uses WebKit through [Playwright](https://playwright.dev), and needs Node.js (see the comment at its top).

## License

Copyright 2025-2026 Jean-Yves Avenard. Licensed under the [Apache License, Version 2.0](LICENSE).

## Acknowledgements

The original YAML version of this dashboard came from [this gist](https://gist.github.com/fbradyirl/08fef90bd11d7bdddf588a56e668d879).

<!-- Badges -->

[hacs-url]: https://my.home-assistant.io/redirect/hacs_repository/?owner=jyavenard&repository=sigenergy-flow-card&category=plugin
[hacs-badge]: https://img.shields.io/badge/hacs-default-orange.svg?style=flat-square
[release-badge]: https://img.shields.io/github/v/release/jyavenard/sigenergy-flow-card?style=flat-square&color=green
[downloads-badge]: https://img.shields.io/github/downloads/jyavenard/sigenergy-flow-card/total?style=flat-square&label=total%20downloads
[downloads-latest-badge]: https://img.shields.io/github/downloads/jyavenard/sigenergy-flow-card/latest/total?style=flat-square&label=latest%20downloads
[maintained-badge]: https://img.shields.io/badge/maintained-yes-brightgreen?style=flat-square
[activity-badge]: https://img.shields.io/github/commit-activity/y/jyavenard/sigenergy-flow-card?style=flat-square
[license-badge]: https://img.shields.io/github/license/jyavenard/sigenergy-flow-card?style=flat-square
[release-url]: https://github.com/jyavenard/sigenergy-flow-card/releases
[commits-url]: https://github.com/jyavenard/sigenergy-flow-card/commits/main
[license-url]: https://github.com/jyavenard/sigenergy-flow-card/blob/main/LICENSE
