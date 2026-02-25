const HISTORY_KEY = "placement.readiness.history";
const LATEST_ID_KEY = "placement.readiness.latestId";

function readHistoryRaw() {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeHistoryRaw(entries) {
  localStorage.setItem(HISTORY_KEY, JSON.stringify(entries));
}

function createId() {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `entry-${Date.now()}`;
}

export function saveAnalysisEntry(payload) {
  const entry = {
    id: createId(),
    createdAt: new Date().toISOString(),
    ...payload
  };

  const history = readHistoryRaw();
  const next = [entry, ...history];
  writeHistoryRaw(next);
  localStorage.setItem(LATEST_ID_KEY, entry.id);
  return entry;
}

export function getHistoryEntries() {
  return readHistoryRaw();
}

export function getLatestEntry() {
  const history = readHistoryRaw();
  if (history.length === 0) return null;
  const latestId = localStorage.getItem(LATEST_ID_KEY);
  if (!latestId) return history[0];
  return history.find((entry) => entry.id === latestId) || history[0];
}

export function getEntryById(id) {
  if (!id) return null;
  const history = readHistoryRaw();
  return history.find((entry) => entry.id === id) || null;
}

export function updateHistoryEntry(id, updater) {
  if (!id) return null;
  const history = readHistoryRaw();
  const index = history.findIndex((entry) => entry.id === id);
  if (index === -1) return null;

  const current = history[index];
  const updated = typeof updater === "function" ? updater(current) : { ...current, ...updater };
  history[index] = updated;
  writeHistoryRaw(history);
  localStorage.setItem(LATEST_ID_KEY, updated.id);
  return updated;
}
