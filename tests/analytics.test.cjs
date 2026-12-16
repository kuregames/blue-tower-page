'use strict';
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const window = { BTC:{} };
vm.runInNewContext(readFileSync(join(__dirname,'../js/core/analytics.js'),'utf8'),{window,URL,URLSearchParams,Date,Set,Map,Math});
const { AnalyticsService,AnalyticsReport,LocalAnalyticsAdapter,AnalyticsStorage }=window.BTC;
const settings={enabled:true,provider:'ga4',measurementId:'G-RLSX6VBMPZ',productionHosts:['kuregames.com','www.kuregames.com'],respectDoNotTrack:true,maxLocalEvents:1000};
function environment({production=false,storage,optOut=false}={}) {
  let now=1800000000000,sequence=0;
  const memory=new Map();
  storage=storage||{getItem:key=>memory.get(key)||null,setItem:(key,value)=>memory.set(key,value),removeItem:key=>memory.delete(key)};
  const scripts=[];
  return {window:{},document:{createElement:()=>({dataset:{}}),head:{append:script=>scripts.push(script)}},scripts,storage,
    location:{protocol:production?'https:':'http:',hostname:production?'www.kuregames.com':'localhost',origin:production?'https://www.kuregames.com':'http://localhost:8080',pathname:'/index2.html',search:'?utm_source=x&utm_medium=social&utm_campaign=lyra&email=private@example.com'},
    now:()=>now,advance:ms=>now+=ms,width:()=>390,randomId:()=>`test-${++sequence}`,optedOut:()=>optOut,referrerOrigin:()=> 'https://example.org'};
}
let passed=0;
function test(name,callback) { callback();passed++;console.log('PASS '+name); }
test('preview menyimpan page view sekali tanpa memuat Google tag',()=>{
  const env=environment(),service=new AnalyticsService(settings,env); service.beginPage('home');service.beginPage('home');
  assert.equal(service.events().length,1);assert.equal(env.scripts.length,0);assert.equal(service.status.mode,'local_preview');
  assert.equal(service.events()[0].params.viewport_category,'mobile');
});
test('GA4 produksi menunggu consent dan tidak memutar ulang interaksi sebelumnya',()=>{
  const env=environment({production:true}),service=new AnalyticsService(settings,env); service.beginPage('home');
  assert.equal(service.track('btc_character_select',{character_id:'lyra'}),null);assert.equal(env.scripts.length,0);
  service.grantConsent();service.grantConsent();assert.equal(env.scripts.length,1);assert.match(env.scripts[0].src,/G-RLSX6VBMPZ$/);
  const commands=env.window.dataLayer.map(item=>Array.from(item));
  assert.equal(commands.filter(item=>item[0]==='event'&&item[1]==='page_view').length,1);
  assert.equal(commands.filter(item=>item[0]==='event'&&item[1]==='btc_character_select').length,0);
  assert.equal(commands.find(item=>item[0]==='config')[2].send_page_view,false);
  assert.equal(service.events().length,0);
});
test('penolakan menghentikan event; persetujuan ulang tidak membuat SDK ganda',()=>{
  const env=environment({production:true}),service=new AnalyticsService(settings,env);service.beginPage('home');service.grantConsent();service.denyConsent();
  assert.equal(service.collecting,false);assert.equal(env.window['ga-disable-G-RLSX6VBMPZ'],true);assert.equal(service.track('btc_demo_download_click'),null);
  service.grantConsent();assert.equal(env.scripts.length,1);assert.equal(env.window['ga-disable-G-RLSX6VBMPZ'],false);
});
test('DNT/GPC dan enabled false tidak mengirim atau membuat buffer',()=>{
  for (const options of [{enabled:false},{respectDoNotTrack:true}]) {
    const env=environment({production:true,optOut:true}),service=new AnalyticsService({...settings,...options},env);
    service.beginPage('home');service.grantConsent();assert.equal(env.scripts.length,0);assert.equal(service.events().length,0);
  }
});
test('host mirip dan HTTP tidak mengaktifkan GA4',()=>{
  for (const [host,protocol] of [['www.kuregames.com.evil.test','https:'],['www.kuregames.com','http:']]) {
    const env=environment({production:true});env.location.hostname=host;env.location.protocol=protocol;
    const service=new AnalyticsService(settings,env);service.grantConsent();assert.equal(env.scripts.length,0);assert.equal(service.production,false);
  }
});
test('ID tidak valid pada produksi tidak memuat tag dan tidak mengumpulkan',()=>{
  const env=environment({production:true}),service=new AnalyticsService({...settings,measurementId:'wrong'},env);
  service.grantConsent();service.beginPage('home');assert.equal(env.scripts.length,0);assert.equal(service.collecting,false);
});
test('query dan email tidak lolos payload GA4',()=>{
  const env=environment({production:true}),service=new AnalyticsService(settings,env); service.beginPage('home');service.grantConsent();
  service.track('btc_character_select',{character_id:'lyra',email:'private@example.com',source:'private@example.com',page_path:'/safe?secret=yes',quote:'secret'});
  const events=env.window.dataLayer.map(item=>Array.from(item)).filter(item=>item[0]==='event');
  assert(!JSON.stringify(events).includes('private@example.com'));assert(!JSON.stringify(events).includes('secret'));
  assert.equal(events[0][2].page_location,'https://www.kuregames.com/index2.html');assert.equal(events[1][2].character_id,'lyra');
  assert.equal(events[0][2].campaign_source,'x');assert.equal(events[0][2].campaign_name,'lyra');
});
test('atribusi UTM bertahan pada halaman lain dalam sesi uji yang sama',()=>{
  const env=environment(),first=new AnalyticsService(settings,env);first.beginPage('home');const id=first.events()[0].session_id;
  env.location.search='';env.location.pathname='/character.html';
  const second=new AnalyticsService(settings,env);second.beginPage('character');
  assert.equal(second.events()[1].session_id,id);assert.equal(second.events()[1].params.campaign,'lyra');
});
test('idle 30 menit membuat sesi baru dan atribusi baru',()=>{
  const env=environment(),service=new AnalyticsService(settings,env);service.beginPage('home');env.advance(1800001);env.location.search='?utm_source=discord';
  const event=service.track('btc_demo_download_click',{platform:'windows'});assert.notEqual(event.session_id,service.events()[0].session_id);assert.equal(event.params.source,'discord');
});
test('storage diblokir tidak merusak website dan buffer tetap bekerja di memori',()=>{
  const blocked={getItem(){throw Error('denied');},setItem(){throw Error('denied');},removeItem(){throw Error('denied');}};
  const env=environment({storage:blocked}),service=new AnalyticsService(settings,env);service.beginPage('home');service.track('btc_media_open',{media_id:'trailer'});
  assert.equal(service.events().length,2);service.clearPreview();assert.equal(service.events().length,0);
});
test('buffer korup dan batas event ditangani',()=>{
  const env=environment();env.storage.setItem('test','null');const adapter=new LocalAnalyticsAdapter(new AnalyticsStorage(env.storage,'test'),2);
  [1,2,3].forEach(id=>adapter.send({id}));assert.deepEqual(Array.from(adapter.events(),e=>e.id),[2,3]);
  env.storage.setItem('test','broken{');assert.doesNotThrow(()=>adapter.events());
});
test('ringkasan menghitung klik dan rasio sesi, bukan unduhan selesai',()=>{
  const events=[{name:'page_view',session_id:'a'},{name:'page_view',session_id:'b'},{name:'page_view',session_id:'a'},{name:'btc_demo_download_click',session_id:'a'},{name:'btc_demo_download_click',session_id:'a'}];
  const report=AnalyticsReport.summary(events);assert.equal(report.pageViews,3);assert.equal(report.sessions,2);assert.equal(report.downloadClicks,2);assert.equal(report.downloadClickSessionRate,50);assert.equal(report.completedDownloads,undefined);
});
test('CSV mengutip koma dan mencegah eksekusi formula spreadsheet',()=>{
  const csv=AnalyticsReport.csv([{name:'=2+2',params:{campaign:'a,"b"'}}]);assert(csv.includes('"\'=2+2"'));assert(csv.includes('"a,""b"""'));
});
test('event tidak dikenal dan parameter di luar whitelist ditolak',()=>{
  const env=environment(),service=new AnalyticsService(settings,env);service.beginPage('home');assert.equal(service.track('form_submit'),null);
  const event=service.track('btc_scroll_depth',{progress_percent:25.4,raw_url:'https://private.test',engagement_ms:Infinity});
  assert.equal(event.params.progress_percent,25);assert.equal(event.params.raw_url,undefined);assert.equal(event.params.engagement_ms,undefined);
});
test('consent tersimpan dipakai pada navigasi berikutnya; status SDK mencerminkan kegagalan',()=>{
  const env=environment({production:true}),service=new AnalyticsService(settings,env);service.grantConsent();
  const second=new AnalyticsService(settings,env);second.beginPage('character');assert.equal(second.collecting,true);
  env.scripts.at(-1).onerror();assert.equal(second.status.sdk,'blocked_or_failed');
});
console.log(`${passed} analytics scenario tests passed.`);
