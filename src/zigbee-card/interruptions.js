// ---------------------------------------------------------------------------
// The interruptions of a device (#40): when Home Assistant held it unavailable, over 24 hours and 7 days
// ---------------------------------------------------------------------------
import { HOUR_MS, entitiesOfDevice } from "./zha-data.js";

export const WEEK_MS = 7 * 24 * 3600000;

// The entity whose history tells: one of the Zigbee integration itself, the one that writes the least first. An entity
// that is always there (an event, a button, an update) tells nothing.
const QUIET_FIRST = ["binary_sensor", "switch", "light", "lock", "cover", "fan", "siren", "climate", "select", "number", "sensor"];
export const historyEntity = (hass, deviceId) =>
  entitiesOfDevice(hass, deviceId)
    .filter((id) => ["zha", "mqtt"].includes(hass.entities[id]?.platform) && QUIET_FIRST.includes(id.split(".")[0]) && hass.states?.[id])
    .map((id) => [QUIET_FIRST.indexOf(id.split(".")[0]), id])
    .sort((a, b) => a[0] - b[0] || a[1].localeCompare(b[1]))[0]?.[1] ?? null;

// The stretches « unavailable » of a history, oldest first: [{ start, end }], `end` null for one going on. Only that state
// counts: an unknown value, or a battery sensor that says nothing for a while, is no interruption. Nor is a restart of Home
// Assistant, which writes its entities unavailable with `restored` until their integration is back.
export const interruptionsOf = (rows) => {
  const out = [];
  let cur = null;
  for (const r of rows || []) {
    const t = r.lc !== undefined || r.lu !== undefined ? (r.lc ?? r.lu) * 1000 : Date.parse(r.last_changed);
    if (!Number.isFinite(t)) continue;
    if ((r.s ?? r.state) === "unavailable") {
      cur ??= { start: t, restart: false };
      if ((r.a ?? r.attributes)?.restored === true) cur.restart = true;
    } else if (cur) {
      if (!cur.restart) out.push({ start: cur.start, end: t });
      cur = null;
    }
  }
  if (cur && !cur.restart) out.push({ start: cur.start, end: null });
  return out;
};

// Those since `from`: their number, their time added up, and the last time the device came back.
export const interruptionsSince = (list, from, now) => {
  const of = list.filter((x) => (x.end ?? now) > from);
  return {
    count: of.length,
    total: of.reduce((sum, x) => sum + (x.end ?? now) - Math.max(x.start, from), 0),
    back: of.reduce((last, x) => (x.end && x.end > (last ?? 0) ? x.end : last), null),
  };
};

// Reads the week of a device: { since, list }, `since` being what the history goes back to; null without one to read.
export const readInterruptions = async (hass, entity, now) => {
  if (!entity || typeof hass?.callWS !== "function") return null;
  const from = now - WEEK_MS;
  const res = await hass.callWS({
    type: "history/history_during_period",
    start_time: new Date(from).toISOString(),
    end_time: new Date(now).toISOString(),
    entity_ids: [entity],
    include_start_time_state: true,
    significant_changes_only: true,
    minimal_response: false,
    no_attributes: false,
  });
  const rows = res?.[entity];
  if (!Array.isArray(rows) || !rows.length) return null;
  const first = rows[0];
  const at = first.lc !== undefined || first.lu !== undefined ? (first.lu ?? first.lc) * 1000 : Date.parse(first.last_updated ?? first.last_changed);
  return { since: Math.max(from, at || from), list: interruptionsOf(rows) };
};
