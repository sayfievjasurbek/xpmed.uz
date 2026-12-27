// The desktop header row. The sizing is CSS, so what a test can hold is the
// markup it needs: six items in order, the two forms of the Academy and
// ICOST entries (standalone links above 1280px, one folded menu below), and
// the breakpoints they switch on - including the hamburger, which the script
// and the stylesheet have to agree about or the row disappears with no way
// back to the menu.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';

const read = path => fs.readFile(path, 'utf8');
const nav = html => html.slice(html.indexOf('class="desktop-nav"'), html.indexOf('</nav>', html.indexOf('class="desktop-nav"')));

test('The desktop row carries the six items in order', async () => {
  for (const [page, items] of [['dist/index.html', ['Продукция', 'Партнёры', 'Сертификаты', 'Академия', 'Конференции', 'Контакты']],
    ['dist/en/index.html', ['Products', 'Partners', 'Certificates', 'Academy', 'Conferences', 'Contacts']]]) {
    const row = nav(await read(page));
    let cursor = -1;
    for (const item of items) {
      const next = row.indexOf('>' + item, cursor);
      assert.ok(next > cursor, `${page}: ${item} is missing or out of order`);
      cursor = next;
    }
  }
});

test('Academy and Conferences stay standalone in the final six-item menu',async()=>{
 for(const page of ['dist/index.html','dist/en/index.html']){
  const row=nav(await read(page));
  assert.ok(!row.includes('panel-training'));
  for(const name of ['academy','conferences'])assert.ok(row.includes(`href="${page.includes('/en/')?'/en':''}/${name}/"`));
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
