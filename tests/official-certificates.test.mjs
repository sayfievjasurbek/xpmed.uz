import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,mkdtemp,mkdir,writeFile,rm} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import path from 'node:path';
import os from 'node:os';
import {loadAboutData,renderCertificateCard} from '../src/about-sections.mjs';
import ru from '../src/i18n/ru.mjs';
import en from '../src/i18n/en.mjs';
const {certificates}=await loadAboutData();
const digest=bytes=>createHash('sha256').update(bytes).digest('hex');

test('The library contains thirteen original documents with bilingual metadata and official provenance',async()=>{
 assert.equal(certificates.length,13);
 const counts=Object.fromEntries(['distributor-authorizations','uzbekistan-registration','iso','ce','fda','nmpa'].map(c=>[c,certificates.filter(r=>r.category===c).length]));
 assert.deepEqual(Object.values(counts),[0,3,1,3,6,0]);
 for(const c of certificates){
  assert.ok(c.file);assert.ok(c.issuedAt||c.registeredAt||c.validFrom);assert.ok(c.issuer.ru&&c.issuer.en);assert.ok(c.title.ru&&c.title.en);
  assert.ok(['xpmed.uz','www.boneunionmedical.com','www.double-medical.com','www.accessdata.fda.gov'].includes(new URL(c.sourceUrl).hostname));
  const original=await readFile('content/certificates/'+c.file),shipped=await readFile('dist'+c.originalUrl);
  assert.equal(digest(original),c.sha256,c.id);assert.equal(digest(shipped),c.sha256,c.id);
  if(c.document)assert.equal((await readFile('dist'+c.document)).subarray(0,4).toString(),'%PDF');
  await readFile('dist'+c.image);
 }
});
test('FDA cards match existing CONMED catalog products and never use OMB form expiry as clearance expiry',async()=>{
 const records=certificates.filter(c=>c.category==='fda');assert.equal(records.length,6);
 for(const c of records){
  assert.match(c.number,/^K\d{6}$/);assert.equal(c.expiresAt,null);assert.equal(c.validityStatus,'not-stated');
  assert.equal(new URL(c.sourceUrl).searchParams.get('id'),c.number);
  assert.ok(c.fileUrl.endsWith('/'+c.number+'.pdf'));
  for(const url of c.productUrls)await readFile('dist'+url+'index.html');
  assert.match(renderCertificateCard('en',en,c),/>FDA record ↗/);
 }
});
test('Expired documents and publisher-redacted numbers are explicitly labelled in both languages',()=>{
 const expired=certificates.filter(c=>c.expiresAt&&c.expiresAt<'2026-12-27');assert.equal(expired.length,4);
 const redacted=certificates.filter(c=>c.numberStatus==='redacted');assert.equal(redacted.length,2);
 for(const c of expired){assert.match(renderCertificateCard('ru',ru,c),/Срок действия истёк/);assert.match(renderCertificateCard('en',en,c),/Expired · archived document/);}
 for(const c of redacted){assert.equal(c.number,null);assert.match(renderCertificateCard('ru',ru,c),/Номер скрыт в источнике/);assert.match(renderCertificateCard('en',en,c),/Number redacted in source/);}
 const iso=certificates.find(c=>c.category==='iso');assert.equal(iso.expiresAt,'2027-05-03');assert.equal(iso.issuedAt,null);assert.equal(iso.validFrom,'2025-04-18');
});
test('A newer certificate in the same series suppresses an expired version without changing the original files',async()=>{
 const root=await mkdtemp(path.join(os.tmpdir(),'xpmed-expiry-'));
 try{
  await mkdir(path.join(root,'certificates'));await writeFile(path.join(root,'clients.json'),'[]');
  const base={category:'iso',brand:'boneunion',number:'SAMPLE',title:{ru:'Тест',en:'Test'},image:'sample.jpg',series:'sample-series'};
  await writeFile(path.join(root,'certificates/old.json'),JSON.stringify({...base,id:'old',issuedAt:'2020-01-01',expiresAt:'2021-01-01'}));
  assert.equal((await loadAboutData(root)).certificates.length,1);
  await writeFile(path.join(root,'certificates/new.json'),JSON.stringify({...base,id:'new',issuedAt:'2025-01-01',expiresAt:'2028-01-01'}));
  assert.deepEqual((await loadAboutData(root)).certificates.map(c=>c.id),['new']);
  const malicious={...base,id:'bad',sourceUrl:'javascript:alert(1)'};
  await writeFile(path.join(root,'certificates/bad.json'),JSON.stringify(malicious));await assert.rejects(loadAboutData(root),/unsafe sourceUrl/);
  await writeFile(path.join(root,'certificates/bad.json'),JSON.stringify({...base,id:'bad',issuedAt:'2025-02-31'}));await assert.rejects(loadAboutData(root),/invalid issuedAt/);
 }finally{await rm(root,{recursive:true,force:true});}
});
