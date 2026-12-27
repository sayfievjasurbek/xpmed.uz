import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile, readdir} from 'node:fs/promises';
import {contact} from '../src/navigation.mjs';
import ru from '../src/i18n/ru.mjs';
import en from '../src/i18n/en.mjs';

async function* pages(dir='dist') {
  for(const entry of await readdir(dir,{withFileTypes:true})) {
    const path=`${dir}/${entry.name}`;
    if(entry.isDirectory()) yield* pages(path);
    else if(entry.name.endsWith('.html')) yield path;
  }
}

test('Every generated page uses only the approved sales contacts and complete postal schema',async()=>{
  assert.deepEqual(contact.phones,[{label:'+998 99 794 66 60',tel:'+998997946660'}]);
  for await (const path of pages()) {
    const html=await readFile(path,'utf8');
    // Legacy aliases are redirects and carry no page shell or schema.
    if(!html.includes('application/ld+json')) continue;
    assert.doesNotMatch(html,/info@xpmed\.com|\+998(?:954766660|773716660|990226660)|\+998 (?:95 476|77 371|99 022)/,path);
    const schema=JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1]);
    assert.deepEqual(schema.telephone,['+998 99 794 66 60'],path);
    assert.equal(schema.email,'info@xpmedgroup.com',path);
    assert.equal(schema.address.postalCode,'100022',path);
    const t=html.includes('<html lang="en">')?en:ru;
    assert.equal(schema.address.streetAddress,t.address[0],path);
    assert.ok(html.includes(t.address[0]),path);
  }
});

test('Homepage removes all testimonial embeds and header keeps language and search without utility links',async()=>{
  for(const path of ['dist/index.html','dist/en/index.html']) {
    const html=await readFile(path,'utf8');
    assert.doesNotMatch(html,/testimonials-dialog|data-testimonial|testimonial-\d|video-feature-title/);
    const header=html.slice(html.indexOf('<header class="site-header">'),html.indexOf('<main'));
    assert.doesNotMatch(header,/panel-specialties|social-links--header|utilityPartners|Contact sales|Связаться с отделом продаж/);
    assert.match(header,/class="languages"/);
    assert.match(header,/data-open="search-dialog"/);
    const footer=html.match(/<footer class="site-footer">[\s\S]*?<\/footer>/)[0];
    assert.match(footer,/class="social-links footer-socials"/);
    for(const platform of ['Telegram','Instagram','Facebook'])assert.ok(footer.includes(platform));
  }
});
