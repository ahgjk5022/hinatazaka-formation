const $ = (selector) => document.querySelector(selector);
const elements = { search: $('#search'), year: $('#year'), sort: $('#sort'), results: $('#formations'), count: $('#result-count'), reset: $('#reset') };
const normalize = (text) => text.normalize('NFKC').replace(/\s+/gu, '').toLocaleLowerCase('ja');
let archive;
const openReleases = new Set();

function node(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text !== undefined) el.textContent = text;
  return el;
}

function songMatches(song, release, query) {
  return !query || [song.title, release.title, release.label, ...song.rows.flatMap(row => row.members)].some(value => normalize(value).includes(query));
}

function songCard(song, query) {
  const article = node('article', 'song');
  article.id = song.id;
  const heading = node('div', 'song-heading');
  const title = node('h4');
  const anchor = node('a', '', song.title);
  anchor.href = `#${song.id}`;
  title.append(anchor);
  heading.append(title, node('span', 'song-total', `${song.rows.reduce((sum, row) => sum + row.members.length, 0)} 人`));
  const scroller = node('div', 'formation-scroll');
  scroller.tabIndex = 0;
  scroller.setAttribute('role', 'region');
  scroller.setAttribute('aria-label', `${song.title} 站位圖，觀眾視角；窄螢幕可左右捲動`);
  const formation = node('div', 'formation');
  formation.style.setProperty('--max-members', Math.max(...song.rows.map(row => row.members.length)));
  song.rows.forEach((row) => {
    const rowElement = node('div', `formation-row${row.label === '1' ? ' front-row' : ''}`);
    rowElement.append(node('span', 'row-label', `第 ${row.label} 列`));
    const members = node('ul', 'members');
    members.setAttribute('aria-label', `第 ${row.label} 列，由左至右`);
    row.members.forEach(name => {
      const member = node('li', `member${query && normalize(name).includes(query) ? ' match' : ''}`, name);
      members.append(member);
    });
    rowElement.append(members);
    formation.append(rowElement);
  });
  formation.append(node('div', 'stage', 'STAGE FRONT'));
  scroller.append(formation);
  article.append(heading, scroller);
  if (song.note) article.append(node('p', 'song-footnote', song.note));
  return article;
}

function releaseCard(release, songs, query, index) {
  const section = node('section', 'release');
  const info = node('div', 'release-info');
  const title = node('h3', 'release-title', release.title);
  title.id = `release-${release.id}`;
  section.setAttribute('aria-labelledby', title.id);
  const date = node('p', 'release-date');
  const time = node('time', '', release.date.replaceAll('-', '.'));
  time.dateTime = release.date;
  date.append(time, ' RELEASE');
  const number = node('span', 'release-number', String(release.number).padStart(2, '0'));
  number.setAttribute('aria-hidden', 'true');
  const source = node('a', 'release-source', '官方 Formation');
  source.href = archive.source.url;
  source.target = '_blank';
  source.rel = 'noopener noreferrer';
  info.append(node('p', 'release-type', release.label), title, date, number, source);
  const details = node('details', 'release-body');
  const hashId = decodeHash();
  details.open = Boolean(query || elements.year.value !== 'all' || openReleases.has(release.id) || songs.some(song => song.id === hashId) || index === 0);
  const summary = node('summary', '', 'FORMATION');
  summary.append(node('small', '', `${songs.length} 組站位`));
  details.append(summary, ...songs.map(song => songCard(song, query)));
  details.addEventListener('toggle', () => {
    if (!details.isConnected) return;
    if (details.open) openReleases.add(release.id);
    else openReleases.delete(release.id);
  });
  section.append(info, details);
  return section;
}

function render() {
  const query = normalize(elements.search.value.trim());
  const selectedYear = elements.year.value;
  const releases = archive.releases.filter(release => selectedYear === 'all' || release.date.startsWith(selectedYear)).map(release => ({release, songs: release.songs.filter(song => songMatches(song, release, query))})).filter(entry => entry.songs.length);
  releases.sort((a,b) => (elements.sort.value === 'oldest' ? 1 : -1) * a.release.date.localeCompare(b.release.date));
  const fragment = document.createDocumentFragment();
  let currentYear;
  let yearSection;
  releases.forEach(({release, songs}, index) => {
    const year = release.date.slice(0,4);
    if (year !== currentYear) {
      currentYear = year;
      yearSection = node('section', 'year-section');
      const heading = node('h2', 'year-heading', year);
      heading.append(node('span', '', 'RELEASE YEAR'));
      yearSection.append(heading);
      fragment.append(yearSection);
    }
    yearSection.append(releaseCard(release, songs, query, index));
  });
  if (!releases.length) {
    const empty = node('div', 'message');
    empty.append(node('h3', '', '找不到符合的站位'), node('p', '', '試試其他歌曲、成員名字，或切換年份。'));
    const reset = node('button', '', '清除篩選');
    reset.type = 'button';
    reset.addEventListener('click', resetFilters);
    empty.append(reset);
    fragment.append(empty);
  }
  elements.results.replaceChildren(fragment);
  elements.count.textContent = `${releases.length} 部作品 · ${releases.reduce((sum, entry) => sum + entry.songs.length, 0)} 組站位`;
  elements.reset.hidden = !query && selectedYear === 'all';
}

function resetFilters() {
  elements.search.value = '';
  elements.year.value = 'all';
  render();
  elements.search.focus();
}

function decodeHash() {
  try { return decodeURIComponent(location.hash.slice(1)); } catch { return ''; }
}

function revealHash() {
  const id = decodeHash();
  if (!id || !archive.releases.some(release => release.songs.some(song => song.id === id))) return;
  elements.search.value = '';
  elements.year.value = 'all';
  render();
  requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({block:'start'}));
}

async function init() {
  try {
    const response = await fetch(new URL('./data/formations.json', import.meta.url));
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    archive = await response.json();
    if (!Array.isArray(archive.releases) || !archive.releases.length) throw new Error('Formation data is empty.');
    const years = [...new Set(archive.releases.map(release => release.date.slice(0,4)))].sort().reverse();
    years.forEach(year => {
      const option = node('option', '', `${year} 年`);
      option.value = year;
      elements.year.append(option);
    });
    $('#data-date').textContent = `資料整理 ${archive.source.checkedAt.replaceAll('-', '.')}`;
    $('#filters').addEventListener('submit', event => event.preventDefault());
    elements.search.addEventListener('input', render);
    elements.year.addEventListener('change', render);
    elements.sort.addEventListener('change', render);
    elements.reset.addEventListener('click', resetFilters);
    document.addEventListener('keydown', event => {
      if (event.key === '/' && !event.ctrlKey && !event.metaKey && !['INPUT','TEXTAREA','SELECT'].includes(document.activeElement?.tagName)) {
        event.preventDefault();
        elements.search.focus();
      }
    });
    window.addEventListener('hashchange', revealHash);
    render();
    revealHash();
  } catch (error) {
    console.error('Formation data could not be loaded:', error);
    elements.count.textContent = '資料載入失敗';
    const message = node('div', 'message');
    message.append(node('h3', '', '暫時無法讀取站位資料'), node('p', '', '請重新整理頁面；本機預覽請使用 HTTP 伺服器開啟。'));
    const retry = node('button', '', '重新整理');
    retry.type = 'button';
    retry.addEventListener('click', () => location.reload());
    message.append(retry);
    elements.results.replaceChildren(message);
  } finally {
    elements.results.setAttribute('aria-busy', 'false');
  }
}
init();
