# Changelog

## 1.6.0 - 2027-01-02

### Features
- **Interruptions of a device**: its popup tells how many times it dropped out over 24 hours and 7 days, for how long in all and when it last came back, from Home Assistant's history. A silent battery sensor or a restart of Home Assistant is not one, and *History unavailable* is said when nothing can tell (#40).

## 1.5.0 - 2027-01-01

### Features
- **`animations: false`**: stops everything that moves in one card, its animations and its transitions, and keeps its states and its buttons. In YAML and in the visual editor, for the full card and the mini card. Nothing changes without it, and the reduced motion setting of the system still stops them everywhere.

### Performance
- The JavaScript files of the release are minified: they are about a quarter smaller, so dashboards download and read them faster. Nothing else changes.

## 1.4.1 - 2026-12-27

### Fixes
- With the classic header (`illustration: false`), a page scrolled to its end no longer moves up when the card is drawn again.

## 1.4.0 - 2026-12-21

### Features
- `offline_grace_hours`: a device offline and last seen less than this many hours ago stays amber, under « Recently offline », and is not counted as an issue. `0` (the default) keeps the present behaviour; the coordinator is always reported at once.

## 1.3.2 - 2026-12-10

### Fixes
- **The cards no longer stay in English on the first opening of the app**: only English ships in the bundle, every other language is fetched when a card first needs it, and the cards are redrawn once it is in. That redraw only reached the cards attached to the page, while Home Assistant builds a view's cards and gives them their state before attaching them (one by one in the masonry view, and a cached view keeps them detached): a card drawn in English meanwhile kept English until the page was reloaded. Every card and visual editor configured so far is now redrawn, attached or not; the visual editor sets its labels and lists again once the translations are in; the language picked in Home Assistant's profile is fetched at start-up even when the page does not show it yet; and a language file that fails to load (a cold start, a network hiccup) is fetched again a few times, with a growing delay.
- **Device page button follows the ha-* charter**: the popup's main action is outlined in the card's accent on a see-through face, its icon in the accent and its hover tinted, like the other ha-* cards; it keeps its size.

## 1.3.1 - 2026-12-10

### Fixes
- Status pill: placed again whenever the card's width changes, even by a fraction of a pixel. The width was rounded, so a card crossing a CSS breakpoint by a quarter of a pixel kept the old placement, the title cut beside the label.
- Status pill: a title or a label cut by less than a pixel is now seen — their whole widths are measured from their text (fractional), not from the whole-pixel scroll and client widths.

## 1.3.0 - 2026-11-29

### Features
- A `columns` option (`1` to `6`, `2` by default, also in the visual editors): the number of device tile columns in the Devices tab, for a wide card with many devices; above 2, a narrower card shows fewer so a tile keeps about 150 px (#20).

## 1.2.5 - 2026-11-27

### Fixes
- Tiles have the 10 px corner radius shared by the ha-* cards.

## 1.2.4 - 2026-11-24

### Maintenance
- The card source is split into ES modules: `src/strings/` (entry `src/strings/index.js`), `src/zigbee-card/` (entry `src/zigbee-card/index.js`), cut at its sections, with the translations in one file per language (`i18n/<lang>.js`). `scripts/bundle.mjs` concatenates them back, in their original order, into the same single file and per-language files as before; the tests evaluate that bundle.

## 1.2.3 - 2026-11-22

### Performance
- Card picker: the previews are back (`preview: true`), and light. Each card's preview is drawn only once it scrolls into view of Home Assistant's card picker, which otherwise builds the preview of every card at once: until then it holds Home Assistant's state (no render, no history request, no animation). On a dashboard or in the card editor the card is drawn as before.

## 1.2.2 - 2026-11-22

### Performance
- Card picker: the cards no longer ask Home Assistant for a live preview (`preview: false` in `window.customCards`). The picker drew every card at once (history requests, animations), which made the list slow to open; it now shows each card's description instead.

## 1.2.1 - 2026-11-20

### Fixes
- A click elsewhere on the page folds the « Show all » device list back, as the other collapsible sections do; the pending status-pill fit is dropped when the card leaves the page.
- Map tab: the **Needs attention** list starts folded and folds back on a click elsewhere, as every collapsible section of the ha-* cards.

### Performance
- Zigbee2MQTT: the cards subscribe to the topics they read (four bridge topics, `<base_topic>/+`, `<base_topic>/+/availability`, and the exact topics of devices named with a slash) instead of the whole `<base_topic>/#`: the bridge's logs, events, groups and definitions and the `set` / `get` requests no longer reach every browser.

## 1.2.0 - 2026-11-20

### Features
- **Zigbee2MQTT** support ([#8](https://github.com/juju35/ha-zigbee-card/issues/8)): the same cards on a Zigbee2MQTT network, read from its MQTT topics through Home Assistant (`mqtt/subscribe` on `<base_topic>/#`): devices, channel and PAN id, availability, link quality and last seen, live; the mesh map from a raw network map scan asked when the card loads and every `networkmap_interval` (3600 s, `0` never); battery, area and device page from the Home Assistant device.
- New options `integration` (`auto`, `zha`, `zigbee2mqtt`; `auto` takes ZHA when it is loaded, else Zigbee2MQTT when MQTT is), `base_topic` (`zigbee2mqtt`) and `networkmap_interval`, in the visual editor; the header reads « Zigbee2MQTT · Channel 15 · 42 devices ».
- The browsers of a home share the network map scans: each asks after a random delay, and not when another client's request or answer went by; HA devices are matched from the device registry by their `zigbee2mqtt_<ieee>` identifier.
- New messages when no Zigbee2MQTT answers under the base topic or the MQTT integration is missing, in every language.

## 1.1.1 - 2026-11-18

### Fixes
- Illustrated header: `auto` now follows the Home Assistant theme alone — a light theme keeps the day picture after sunset, a dark theme still shows the night one.

## 1.1.0 - 2026-11-17

### Features
- Illustrated header, 90 px on the full card and on the mini card: the title on the left over the amber gradient, on the right a house with the Zigbee coordinator in its middle and six devices around it (bulb, plug, thermometer, motion sensor, lock, blind), packets running along their links, and a 10 px amber mesh strip edge to edge at the bottom, dots running along it (day and night looks).
- The scene follows the network: all well, a weak link (amber, dashed) when a device needs attention, a device offline (the lock red, blinking, its link lost).
- The round `mdi:zigbee` icon takes the status colour on the full and the mini card, day and night: green when all is well, amber with an issue, red with a device offline or an error, grey while loading.
- Automatic night look when the sun is down (`sun.sun`) or with the dark theme of Home Assistant; `illustration_theme: day | night` still forces it. `prefers-reduced-motion` stops the packets, the ping and the strip.
- The mini card shows the same banner with « 42 devices » on its sky and its expand button (`mdi:arrow-expand` / `mdi:arrow-collapse`, 24 px, frosted) in the top right corner, then its chips or health bar; `illustration: false` keeps the one-line layout.
- Status pill right after the title on every header (full and mini card, illustrated or classic): Healthy, « 3 issues », Loading or Unavailable, in the colour of the icon, frosted on the banner day and night; placed by measurement in every language: right after the title only when the whole title and the whole label fit there, otherwise on its own line under the statistics (then kept to one line); when the label would still be cut or leave the banner above its strip, and at 200 px or less, its dot alone. Below 380 px the mesh picture is drawn smaller (about 70 %), so that the title stays whole and the pill keeps its label. New strings in every language.

## 1.0.0 - 2026-11-16

### Features
- **Zigbee Card** (`custom:zigbee-card`): the Zigbee network of the [ZHA integration](https://www.home-assistant.io/integrations/zha/), read from its websocket API (`zha/devices`, `zha/network/settings`), shared by every card of the page and read again every `refresh_interval` seconds.
- Animated banner: an amber gradient with the mesh flowing from the coordinator to its routers and end devices, its far node blinking amber or red when a device needs attention, and packets running along the bottom strip; night look with the dark theme or `illustration_theme: night`; `illustration: false` for a classic header. `prefers-reduced-motion` is honoured.
- **Devices** tab: status chips (online, offline, low battery, last update), filters `All`, `Routers`, `End devices`, `Attention` with their counts, and a two-column grid of 56 px tiles: the device's icon from its main entity, its name, a state line (« Router · LQI 230 », « LQI 156 · battery 82% », « Offline · 3 h », « Weak signal · LQI 61 », « Battery 12% »), four signal bars from the LQI and a status dot. Healthy tiles stay neutral, only issues are coloured. `max_devices` with a folding « Show all » row.
- **Map** tab: the coordinator in the centre, the routers on an inner ring, the end devices outside next to their parent, the links from the neighbor tables coloured by link quality (green, amber dashed when weak, red dashed when lost), a legend, the channel and PAN id, and a folding « Needs attention » list.
- Device popup at the top of the card, from a tile, a map node or a row: model, manufacturer, LQI, RSSI, battery, power source, last seen, parent and its link quality, area, IEEE and network addresses, a folding list of neighbors and a link to the device page; closed by a click elsewhere, Escape, or when the card leaves the page.
- Configurable thresholds: `weak_lqi` (80) and `low_battery` (20 %); `exclude` (YAML only) hides devices by IEEE address or name.
- **Zigbee Mini Card** (`custom:zigbee-mini-card`): a 40 px badge, the network's status and a zoom button that unfolds the full card (folded back by a click elsewhere), with chips (routers, offline, low battery, or online, routers and average LQI on a healthy network) or a health bar (`mini_layout: bar`).
- Visual editors for both cards, the mini card's with the full card's options; 22 languages, with only English in the bundle and each other language loaded on demand.
