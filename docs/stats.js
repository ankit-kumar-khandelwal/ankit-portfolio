const endpoint = 'https://tracernest.info/api/stats.json';
const number = new Intl.NumberFormat('en-US');
const shortDate = new Intl.DateTimeFormat('en-US', {
  month: 'short', day: 'numeric', timeZone: 'UTC'
});
const fullDate = new Intl.DateTimeFormat('en-US', {
  month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC'
});
const baseline = { date: '2026-12-03', count: 8112, start: '2026-11-16' };
const totalDate = document.getElementById('downloads-date');

function parseDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const date = new Date(value + 'T00:00:00Z');
  return Number.isFinite(+date) && date.toISOString().startsWith(value) ? date : null;
}

function validCount(value) {
  return Number.isSafeInteger(value) && value >= 0;
}

function showDate(element, date) {
  element.dateTime = date.toISOString().slice(0, 10);
  element.textContent = fullDate.format(date);
}

function refreshDownloads(downloads) {
  if (downloads?.timeZone !== 'UTC') return;
  const { total, weekly } = downloads;
  const end = parseDate(total?.end);
  const start = parseDate(total?.start);
  const weekStart = parseDate(weekly?.start);
  const weekEnd = parseDate(weekly?.end);
  const sevenDays = weekStart && weekEnd && weekEnd - weekStart === 6 * 86400000;
  if (!start || !end || start > end || end < parseDate(totalDate.dateTime)) return;
  if (!validCount(total.count) || !sevenDays || +weekEnd !== +end || !validCount(weekly.count)) return;

  document.getElementById('downloads-total').textContent = number.format(total.count);
  document.getElementById('downloads-week').textContent = number.format(weekly.count);
  document.getElementById('downloads-period').textContent = fullDate.formatRange(weekStart, weekEnd) + ' UTC';
  showDate(totalDate, end);

  const growth = document.getElementById('downloads-growth');
  const comparable = total.start === baseline.start && total.end > baseline.date && total.count > baseline.count;
  growth.hidden = !comparable;
  if (comparable) {
    const since = end.getUTCFullYear() === 2026 ? shortDate : fullDate;
    growth.textContent = '+' + number.format(total.count - baseline.count) + ' since ' + since.format(parseDate(baseline.date));
  }
}

async function refresh() {
  const response = await fetch(endpoint, { credentials: 'omit', signal: AbortSignal.timeout(5000) });
  if (!response.ok) return;
  const snapshot = await response.json();
  if (snapshot?.schemaVersion !== 1 || snapshot.package !== 'tracernest-logger') return;
  refreshDownloads(snapshot.metrics?.npmDownloads?.value);
}

refresh().catch(() => {
  // The page already includes a dated, verified snapshot.
});
