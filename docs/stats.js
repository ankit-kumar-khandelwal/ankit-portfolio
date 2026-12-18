const repo = 'https://github.com/ankit-kumar-khandelwal/tracernest-logger';
const profile = 'https://github.com/ankit-kumar-khandelwal';
const number = new Intl.NumberFormat('en-US');
const day = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeZone: 'UTC' });

function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text != null) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function link(text, url) {
  const node = element('a', text, 'text-link');
  node.href = url;
  return node;
}

async function read(name) {
  const response = await fetch(new URL('data/' + name + '.json', document.baseURI), {
    signal: AbortSignal.timeout(7000)
  });
  if (!response.ok) throw new Error('Snapshot unavailable');
  return response.json();
}

function updateHomepage(data) {
  if (data.repository) {
    document.querySelector('#tracernest-stars').textContent = number.format(data.repository.stars);
    document.querySelector('#tracernest-forks').textContent = number.format(data.repository.forks);
  }
  if (data.release) {
    const release = document.querySelector('#tracernest-release');
    release.textContent = data.release.tag;
    release.href = repo + '/releases/tag/' + encodeURIComponent(data.release.tag);
  }
  const { total, weekly } = data.downloads ?? {};
  if (!total || !weekly) return;
  const time = document.querySelector('#downloads-date');
  if (total.end < time.dateTime) return;
  document.querySelector('#downloads-total').textContent = number.format(total.count);
  document.querySelector('#downloads-week').textContent = number.format(weekly.count);
  document.querySelector('#downloads-period').textContent =
    day.formatRange(new Date(weekly.start), new Date(weekly.end)) + ' UTC';
  document.querySelector('#impact-downloads').textContent = total.count >= 11000
    ? Math.floor(total.count / 1000) + 'K+'
    : total.count >= 10500 ? '~11K' : number.format(total.count);
  time.dateTime = total.end;
  time.textContent = day.format(new Date(total.end));
  const growth = document.querySelector('#downloads-growth');
  const baseline = data.history?.find(point => point.date === '2026-12-03');
  growth.hidden = !baseline || total.count <= baseline.count;
  if (!growth.hidden) growth.textContent = '+' + number.format(total.count - baseline.count) + ' since Dec 3';
}

function drawHistory(host, history) {
  if (!history.length) return;
  host.append(element('h3', 'Cumulative npm download growth'));
  if (history.length > 1) {
    const canvas = element('canvas', null, 'chart');
    canvas.width = 640;
    canvas.height = 220;
    canvas.setAttribute('aria-hidden', 'true');
    host.append(canvas);
    const context = canvas.getContext('2d');
    if (context) {
      const ceiling = Math.max(1, Math.ceil(Math.max(...history.map(point => point.count)) / 1000) * 1000);
      const first = Date.parse(history[0].date);
      const duration = Date.parse(history.at(-1).date) - first;
      const left = 84;
      const right = 615;
      const top = 22;
      const bottom = 182;
      context.font = '14px monospace';
      for (const fraction of [0, 0.5, 1]) {
        const y = bottom - fraction * (bottom - top);
        context.fillStyle = '#b9b2aa';
        context.fillText(number.format(Math.round(ceiling * fraction)), 10, y + 4);
        context.strokeStyle = '#36332f';
        context.beginPath();
        context.moveTo(left, y);
        context.lineTo(right, y);
        context.stroke();
      }
      context.strokeStyle = '#ff9865';
      context.lineWidth = 3;
      context.beginPath();
      for (const [index, point] of history.entries()) {
        const x = left + (Date.parse(point.date) - first) / duration * (right - left);
        const y = bottom - point.count / ceiling * (bottom - top);
        if (index === 0) context.moveTo(x, y);
        else context.lineTo(x, y);
      }
      context.stroke();
      const last = day.format(new Date(history.at(-1).date));
      context.fillText(day.format(new Date(first)), left, 205);
      context.fillText(last, right - context.measureText(last).width, 205);
    }
  }
  const details = element('details');
  details.append(element('summary', 'View download history as a table'));
  const table = element('table', null, 'chart-table');
  const headings = table.createTHead().insertRow();
  for (const name of ['Through (UTC)', 'Total downloads']) {
    const heading = element('th', name);
    heading.scope = 'col';
    headings.append(heading);
  }
  const body = table.createTBody();
  for (const point of history) {
    const row = body.insertRow();
    row.insertCell().textContent = day.format(new Date(point.date));
    row.insertCell().textContent = number.format(point.count);
  }
  details.append(table);
  host.append(details);
}

function showProject(host, data) {
  const { total, weekly } = data.downloads ?? {};
  const metrics = element('dl', null, 'metrics');
  const unavailable = 'Unavailable';
  const rows = [
    ['npm downloads since launch', total ? number.format(total.count) : unavailable],
    ['npm downloads in seven days', weekly ? number.format(weekly.count) : unavailable],
    ['Documented runtime integrations', '4'],
    ['GitHub stars', data.repository ? number.format(data.repository.stars) : unavailable],
    ['GitHub forks', data.repository ? number.format(data.repository.forks) : unavailable],
    ['Latest GitHub release', data.release?.tag ?? unavailable]
  ];
  for (const [label, value] of rows) {
    const row = element('div');
    const detail = element('dd');
    detail.append(element('strong', value));
    row.append(element('dt', label), detail);
    metrics.append(row);
  }
  host.append(metrics);
  if (total) host.append(element('p', 'Download figures through ' + day.format(new Date(total.end)) + ' UTC.'));
  if (data.repository) host.append(element('p', 'GitHub stars and forks checked ' + day.format(new Date(data.repository.checked)) + ' UTC.'));
  const notes = element('section');
  notes.className = 'stats-details';
  drawHistory(notes, data.history ?? []);

  notes.append(element('h3', 'Supported frameworks and runtimes'));
  notes.append(element('p', 'Node.js (Express, Fastify, NestJS, native HTTP), PHP (Laravel), Python (Flask, Django, FastAPI, Starlette, native HTTP), and Go (net/http).'));
  notes.append(element('h3', 'Contributors'));
  if (data.contributors?.length) {
    const list = element('ul');
    for (const person of data.contributors) {
      const item = element('li');
      item.append(link(person.login, 'https://github.com/' + encodeURIComponent(person.login)));
      list.append(item);
    }
    notes.append(list);
  } else notes.append(element('p', 'Contributor data is unavailable.'));
  notes.append(link('All contributors on GitHub', repo + '/graphs/contributors'));

  notes.append(element('h3', 'Latest release notes'));
  if (data.release) {
    const { tag, title, date, notes: releaseNotes } = data.release;
    notes.append(element('p', (title || tag) + (date ? ' · ' + day.format(new Date(date)) : '')));
    if (releaseNotes) {
      const details = element('details');
      details.append(element('summary', 'Read the release notes'), element('pre', releaseNotes));
      notes.append(details);
    }
    notes.append(link('Open release on GitHub', repo + '/releases/tag/' + encodeURIComponent(tag)));
  } else notes.append(link('View releases on GitHub', repo + '/releases'));
  host.append(notes);
}

const actionLabels = {
  PushEvent: 'Pushed commits to', CreateEvent: 'Created a branch, tag, or repository in',
  DeleteEvent: 'Deleted a branch or tag in', WatchEvent: 'Starred',
  PullRequestEvent: 'Updated a pull request in', IssuesEvent: 'Updated an issue in',
  IssueCommentEvent: 'Commented on an issue or pull request in', ReleaseEvent: 'Published a release in',
  ForkEvent: 'Forked'
};

function showActivity(host, snapshot, describe) {
  if (!snapshot) {
    host.textContent = 'The GitHub snapshot is unavailable.';
    return;
  }
  const list = element('ul');
  for (const item of snapshot.items) {
    const [before, title, url, after] = describe(item);
    const row = element('li', before);
    row.append(link(title, url), document.createTextNode(after));
    list.append(row);
  }
  host.append(element('p', 'Checked ' + day.format(new Date(snapshot.checked)) + ' UTC.'));
  host.append(snapshot.items.length ? list : element('p', 'No recent public entries.'));
}

const home = document.querySelector('#downloads-date');
const project = document.querySelector('[data-project-stats]');
if (home || project) {
  read('tracernest').then(data => {
    if (home) updateHomepage(data);
    if (project) showProject(project, data);
  }).catch(() => {
    if (project) project.textContent = 'The statistics snapshot is unavailable.';
  });
}

const events = document.querySelector('[data-github-events]');
const repositories = document.querySelector('[data-github-repos]');
if (events && repositories) {
  read('activity').then(data => {
    showActivity(events, data.events, item => [
      (actionLabels[item.type] ?? 'Recorded activity in') + ' ', item.repository,
      'https://github.com/' + item.repository.split('/').map(encodeURIComponent).join('/'),
      ' · ' + day.format(new Date(item.date))
    ]);
    showActivity(repositories, data.repositories, item => [
      '', item.name, profile + '/' + encodeURIComponent(item.name),
      (item.description ? ' · ' + item.description : '') + ' · ' + day.format(new Date(item.pushed))
    ]);
  }).catch(() => {
    events.textContent = repositories.textContent = 'The GitHub snapshot is unavailable.';
  });
}
