import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, existsSync} from 'node:fs';
const read=p=>readFileSync(new URL(`../public/${p}`,import.meta.url),'utf8');

test('pages load styles, scripts and fonts from our own domain only',()=>{
  for(const page of ['index.html','ds.html'])assert.doesNotMatch(read(page),/<(link|script)[^>]+(href|src)="(https?:)?\/\//,page);
  assert.doesNotMatch(read('_headers'),/googleapis|gstatic/);
});
test('every font file in fonts.css and the preloads exists',()=>{
  const files=[...(read('fonts/fonts.css')+read('index.html')+read('ds.html')).matchAll(/\/fonts\/[\w-]+\.(?:woff2|css)/g)].map(m=>m[0]);
  assert.ok(files.length>=7);
  for(const f of files)assert.ok(existsSync(new URL(`../public${f}`,import.meta.url)),f);
});
test('security headers are set',()=>{
  const h=read('_headers');
  for(const name of ['Strict-Transport-Security','Content-Security-Policy','X-Content-Type-Options','X-Frame-Options'])assert.match(h,new RegExp(`^  ${name}: `,'m'),name);
  assert.doesNotMatch(h,/unsafe-inline|unsafe-eval/);
});
