// Eligibility is evaluated at the recorded snapshot, including the current day.
// The charts use a different period of 28 complete UTC days.
export const ACTIVE_DAYS = 30;
const DAY = 86_400_000;

export function eligible(tool, checkedAt) {
  const age = Date.parse(checkedAt) - Date.parse(tool.metrics?.commit);
  return (
    tool.sourceAvailable === true &&
    tool.audit?.method === 'source-inspection' &&
    /^[a-f0-9]{40}$/.test(tool.audit.commit) &&
    age >= 0 &&
    age <= ACTIVE_DAYS * DAY
  );
}

export function reviewedTools(catalog) {
  return [...catalog.tools, ...(catalog.dormant ?? [])];
}

export function snapshot(catalog, checkedAt) {
  if (!Number.isFinite(Date.parse(checkedAt))) throw new Error('Missing activity check timestamp');
  const tools = [],
    dormant = [],
    verified = new Set();
  let facts = 0;
  for (const tool of reviewedTools(catalog)) {
    if (!eligible(tool, checkedAt)) {
      dormant.push(tool);
      continue;
    }
    tools.push(tool);
    for (const [id, entries] of Object.entries(tool.capabilities)) {
      facts += entries.length;
      if (entries.some((entry) => entry.status === 'yes')) verified.add(id);
    }
  }
  const byName = (a, b) => a.name.localeCompare(b.name, 'en');
  return {
    ...catalog,
    activityCheckedAt: checkedAt,
    activityWindowDays: ACTIVE_DAYS,
    capabilityAudit: { ...catalog.capabilityAudit, facts, populated: verified.size },
    tools: tools.sort(byName),
    dormant: dormant.sort(byName)
  };
}

// Keep dormant evidence for future refreshes, never ship it in public downloads.
export function publishedCatalog(catalog) {
  const { dormant, ...visible } = snapshot(catalog, catalog.activityCheckedAt);
  return visible;
}
