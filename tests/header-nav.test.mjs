// The desktop header row. The sizing is CSS, so what a test can hold is the
// markup it needs: seven items in order, the two forms of the Academy and
// ICOST entries (standalone links above 1280px, one folded menu below), and
// the breakpoints they switch on - including the hamburger, which the script
// and the stylesheet have to agree about or the row disappears with no way
// back to the menu.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';

const read = path => fs.readFile(path, 'utf8');
const nav = html => html.slice(html.indexOf('class="desktop-nav"'), html.indexOf('</nav>', html.indexOf('class="desktop-nav"')));

test('The desktop row carries the seven items in order', async () => {
  for (const [page, items] of [['dist/index.html', ['Продукция', 'Партнёры', 'Специальности', 'О нас', 'Академия', 'Конференции', 'Контакты']],
    ['dist/en/index.html', ['Products', 'Partners', 'Specialties', 'About', 'Academy', 'Conferences', 'Contacts']]]) {
    const row = nav(await read(page));
    let cursor = -1;
    for (const item of items) {
      const next = row.indexOf('>' + item, cursor);
      assert.ok(next > cursor, `${page}: ${item} is missing or out of order`);
      cursor = next;
    }
  }
});

test('Academy and Conferences exist both standalone and folded into one menu', async () => {
  for (const [page, label] of [['dist/index.html', 'Обучение и события'], ['dist/en/index.html', 'Training &amp; events']]) {
    const row = nav(await read(page));
    assert.equal((row.match(/nav-link--wide/g) || []).length, 2, `${page}: two standalone links`);
    assert.ok(row.includes('nav-item--compact'), `${page}: no folded menu`);
    assert.ok(row.includes(label), `${page}: the folded menu is not labelled`);
    assert.ok(row.includes('aria-controls="panel-training"'), `${page}: the folded menu has no panel`);
    const panel = row.slice(row.indexOf('id="panel-training"'));
    for (const route of page.includes('/en/') ? ['/en/academy/', '/en/conferences/'] : ['/academy/', '/conferences/']) {
      assert.ok(panel.includes(`href="${route}"`), `${page}: the folded menu is missing ${route}`);
    }
  }
});

test('The breakpoints are the ones the header is built for', async () => {
  const css = await read('dist/styles.css');
  // Folded menu below 1280, hamburger below 1024.
  assert.match(css, /@media \(max-width: 1279px\) \{[^}]*nav-link--wide/);
  assert.ok(css.includes('@media (max-width: 1024px)'), 'the hamburger breakpoint moved');
  assert.ok(!css.includes('@media (max-width: 1050px)'), 'the old 1050px header breakpoint is still there');
  // The script and the stylesheet have to switch at the same width.
  const script = await read('dist/client.js');
  assert.ok(script.includes("matchMedia('(min-width: 1025px)')"),
    'client.js and styles.css disagree about where the desktop navigation ends');
  // The row sits against the right edge at 18px with 40px between items.
  assert.match(css, /\.desktop-nav \{[^}]*justify-content: flex-end[^}]*gap: 40px/);
  assert.match(css, /\.nav-trigger \{[^}]*font-size: 18px/);
});
