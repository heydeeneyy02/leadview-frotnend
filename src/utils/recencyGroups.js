/**
 * Groups leads by a field ("category" or "city"), tracking count and newest
 * activity timestamp, sorted descending by most recent first.
 */
export function getRecentGroups(leads = [], field = 'category', limit = 7) {
  const groups = new Map();

  leads.forEach((lead, index) => {
    const rawValue = lead?.[field];
    const key = rawValue ? String(rawValue).trim() : '';
    if (!key) return;

    const rawDate = lead.createdAt || lead.created_at;
    const parsedMs = rawDate ? new Date(rawDate).getTime() : NaN;
    const fallbackOrder = typeof lead.id === 'number' ? lead.id : index;
    const activityTs = Number.isFinite(parsedMs) ? parsedMs : fallbackOrder;

    const existing = groups.get(key);
    if (existing) {
      existing.count += 1;
      if (activityTs > existing.latestTimestamp) {
        existing.latestTimestamp = activityTs;
      }
    } else {
      groups.set(key, {
        name: key,
        count: 1,
        latestTimestamp: activityTs,
      });
    }
  });

  const sorted = Array.from(groups.values()).sort(
    (a, b) => b.latestTimestamp - a.latestTimestamp || b.count - a.count
  );

  return {
    sorted,
    visible: sorted.slice(0, limit),
    hidden: sorted.slice(limit),
  };
}
