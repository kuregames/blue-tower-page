/** Scenario tests: jalankan `node tests/models.test.cjs` dari folder paket. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');
const context = vm.createContext({ URL, URLSearchParams });
context.window = context;
for (const file of ['js/data/site-content.js','js/data/site-settings.js','js/core/models.js','js/core/component.js','js/core/features.js']) {
  vm.runInContext(fs.readFileSync(path.join(root,file),'utf8'),context,{filename:file});
}
const { ContentRepository, SelectionModel, CharacterSelection, SiteRouter }=context.BTC;
const data=JSON.parse(JSON.stringify(context.BTC_CONTENT));
let passed=0;
function test(name,run) {run(); passed++; console.log('PASS '+name);}
const repository=new ContentRepository(data);

test('roster Main sama dengan seluruh profil termasuk Rei Lyra Selva Senna',()=>{
  assert.deepEqual(repository.mainCharacters().map(c=>c.id),repository.list('characters').map(c=>c.id));
  for(const id of ['rei','lyra','selva','senna']) assert.ok(repository.mainCharacters().some(c=>c.id===id));
});
test('karakter baru tanpa featured langsung muncul di Main dan faction profil',()=>{
  const expanded=JSON.parse(JSON.stringify(data));
  expanded.characters.push({...expanded.characters[0],id:'new-main-profile',name:'New Character'});
  const fresh=new ContentRepository(expanded);
  assert.equal(fresh.mainCharacters().at(-1).id,'new-main-profile');
  assert.ok(fresh.members('blue-door').some(c=>c.id==='new-main-profile'));
});
test('flag featured lama tidak lagi memisahkan roster karakter Main',()=>{
  const expanded=JSON.parse(JSON.stringify(data));expanded.characters.forEach(c=>c.featured=false);
  const fresh=new ContentRepository(expanded);assert.equal(fresh.mainCharacters().length,expanded.characters.length);
});
test('setiap pilihan Main membuka record profil dan faction yang sama',()=>{
  const router=new SiteRouter(context.BTC_SETTINGS.routes);
  for(const character of repository.mainCharacters()){
    const url=new URL(router.characterHref(character.id),'https://example.test/');
    const selection=new CharacterSelection(repository,'blue-door',url.searchParams.get('character'));
    assert.equal(selection.current,character);assert.equal(selection.factionId,character.factionId);
  }
});
test('jendela thumbnail Main tetap terbatas dan menyertakan pilihan pada setiap putaran',()=>{
  const model=new SelectionModel(repository.mainCharacters());
  for(let i=-10;i<20;i++){
    model.select(i);
    for(const count of [1,2,3]){
      const items=model.visibleItems(count);assert.equal(items.length,count);assert.ok(items.includes(model.current));
    }
  }
  assert.equal(new SelectionModel([]).visibleItems(3).length,0);
  assert.equal(new SelectionModel([1]).visibleItems(3).length,1);
});

test('dua anggota faction: Next benar-benar mengganti Rei ke Lyra',()=>{
  const selection=new CharacterSelection(repository,'blue-door','rei');
  assert.equal(selection.move(1).id,'lyra');
  assert.equal(selection.move(1).id,'rei');
  assert.equal(selection.move(-1).id,'lyra');
});
test('satu anggota: arrow tidak aktif',()=>{
  const selection=new CharacterSelection(repository,'black-door');
  assert.equal(selection.canMove,false);
  assert.equal(selection.move(1).id,'selva');
});
test('faction kosong tidak menampilkan semua karakter sebagai pengganti',()=>{
  const selection=new CharacterSelection(repository,'others');
  assert.equal(selection.current,null);
  assert.equal(selection.members.length,0);
  assert.equal(selection.canMove,false);
  assert.equal(selection.move(1),null);
});
test('faction baru dan karakter baru cukup ditambah pada satu data',()=>{
  const expanded=JSON.parse(JSON.stringify(data));
  expanded.factions.push({id:'qa-faction',name:'QA Faction',symbol:'assets/image/faction-symbol-01.png'});
  expanded.characters.push({...expanded.characters[0],id:'qa-character',name:'QA Character',factionId:'qa-faction'});
  const fresh=new ContentRepository(expanded);
  const selection=new CharacterSelection(fresh,'qa-faction');
  assert.equal(selection.current.id,'qa-character');
  assert.equal(fresh.members('qa-faction').length,1);
});
test('lebih dari tiga anggota: thumbnail selalu menyertakan karakter aktif',()=>{
  const expanded=JSON.parse(JSON.stringify(data));
  for(let i=0;i<5;i++) expanded.characters.push({...expanded.characters[0],id:'qa-'+i});
  const selection=new CharacterSelection(new ContentRepository(expanded),'blue-door');
  for(let i=0;i<12;i++) {
    selection.move(1);
    for(const size of [1,2,3]) {
      const visible=selection.visibleMembers(size);
      assert.ok(visible.some(character=>character.id===selection.current.id));
      assert.ok(visible.length<=size);
    }
  }
});
test('pindah faction memilih anggota yang benar',()=>{
  const selection=new CharacterSelection(repository,'blue-door');
  selection.setFaction('white-door');
  assert.equal(selection.current.id,'senna');
  selection.selectCharacter('vita-neri');
  assert.equal(selection.factionId,'ashen-dawn');
});
test('id tidak ditemukan tidak merusak pilihan yang sudah valid',()=>{
  const selection=new CharacterSelection(repository,'blue-door');
  assert.equal(selection.selectCharacter('missing'),false);
  assert.equal(selection.setFaction('missing'),false);
  assert.equal(selection.current.id,'rei');
});
test('View More membentuk URL dengan id karakter terpilih',()=>{
  const router=new SiteRouter(context.BTC_SETTINGS.routes);
  assert.equal(router.characterHref('character-two'),'character.html?character=character-two');
  assert.equal(new SiteRouter({...context.BTC_SETTINGS.routes,home:'index.html'}).href('home'),'index.html');
});
test('carousel kosong dan tunggal aman',()=>{
  const empty=new SelectionModel([]);
  assert.equal(empty.next(),null); assert.equal(empty.index,-1); assert.equal(empty.canMove,false);
  const single=new SelectionModel([{id:'one'}]);
  assert.equal(single.next().id,'one'); assert.equal(single.previous().id,'one'); assert.equal(single.canMove,false);
});
test('id duplikat dan referensi faction yang salah terdeteksi',()=>{
  const duplicate=JSON.parse(JSON.stringify(data)); duplicate.characters.push({...duplicate.characters[0]});
  assert.throws(()=>new ContentRepository(duplicate),/ganda/);
  const missing=JSON.parse(JSON.stringify(data)); missing.characters[0].factionId='not-found';
  assert.throws(()=>new ContentRepository(missing),/Faction tidak ditemukan/);
});
test('klik cepat: hanya render transisi terakhir yang dijalankan',()=>{
  const pending=new Map(); let counter=0;
  context.matchMedia=()=>({matches:false});
  context.setTimeout=callback=>{pending.set(++counter,callback);return counter;};
  context.clearTimeout=id=>pending.delete(id);
  context.requestAnimationFrame=callback=>callback();
  const classes=new Set();
  const target={dataset:{},style:{setProperty(){}},classList:{add:value=>classes.add(value),remove:value=>classes.delete(value)}};
  const motion=new context.BTC.MotionController({effect:'slide',duration:100});
  const rendered=[];
  motion.run([target],'switching',()=>rendered.push('old'));
  motion.run([target],'switching',()=>rendered.push('latest'));
  assert.equal(pending.size,1);
  [...pending.values()].forEach(callback=>callback());
  assert.deepEqual(rendered,['latest']);
  assert.equal(classes.has('switching'),false);
});
test('efek none dan preferensi reduced motion tidak menunggu animasi',()=>{
  let rendered=0;
  new context.BTC.MotionController({effect:'none',duration:999}).run([],'changing',()=>rendered++);
  context.matchMedia=()=>({matches:true});
  new context.BTC.MotionController({effect:'slide',duration:999}).run([],'changing',()=>rendered++);
  assert.equal(rendered,2);
});
test('modul nonaktif dikeluarkan dari rencana tanpa mengubah urutan modul lain',()=>{
  const registry=new context.BTC.FeatureRegistry();
  registry.register('test',{factory:()=>({mount(){}})});
  const entries=[{id:'hero',type:'test'},{id:'world',type:'test',enabled:false},{id:'news',type:'test'}];
  const plan=new context.BTC.FeaturePlan(entries,registry);
  assert.deepEqual(Array.from(plan.enabled,item=>item.id),['hero','news']);
  assert.equal(entries.length,3);
});
test('type feature baru dapat didaftarkan tanpa mengubah PageComposer',()=>{
  const registry=new context.BTC.FeatureRegistry();
  registry.register('new-feature',{factory:()=>({mount(){}})});
  const plan=new context.BTC.FeaturePlan([{id:'new-section',type:'new-feature'}],registry);
  assert.equal(plan.enabled[0].type,'new-feature');
});
test('ID modul ganda dan type yang belum terdaftar terdeteksi',()=>{
  const registry=new context.BTC.FeatureRegistry().register('test',{factory:()=>({mount(){}})});
  assert.throws(()=>new context.BTC.FeaturePlan([{id:'same',type:'test'},{id:'same',type:'test'}],registry),/ganda/);
  assert.throws(()=>new context.BTC.FeaturePlan([{id:'new',type:'unknown'}],registry),/belum terdaftar/);
});
test('menonaktifkan section Main tidak menonaktifkan halaman detail',()=>{
  const settings=JSON.parse(JSON.stringify(context.BTC_SETTINGS));
  settings.features.home.find(item=>item.id==='world').enabled=false;
  const router=new SiteRouter(settings.routes,settings.pages);
  assert.equal(router.isEnabled('world'),true);
});
test('halaman nonaktif menolak navigasi tanpa membuka lokasi baru',()=>{
  const router=new SiteRouter(context.BTC_SETTINGS.routes,{news:false});
  assert.equal(router.isEnabled('news'),false);
  assert.equal(router.go('news'),false);
  assert.equal(router.isEnabled('characters'),true);
});
test('Characters dapat menjadi section Main meskipun halaman terpisah dimatikan',()=>{
  const settings=JSON.parse(JSON.stringify(context.BTC_SETTINGS));
  settings.features.home=[{id:'profile-main',type:'character-profile',enabled:true}];
  settings.pages.characters=false;
  const router=new SiteRouter(settings.routes,settings.pages,SiteRouter.navigationFor(settings));
  assert.equal(router.href('characters'),'index2.html#profile-main');
  assert.equal(router.characterHref('lyra'),'index2.html?character=lyra#profile-main');
  assert.equal(router.isEnabled('characters'),true);
  assert.equal(router.isPageEnabled('characters'),false);
});
test('menambah profil lengkap tidak menghapus daftar section Main lain',()=>{
  const settings=JSON.parse(JSON.stringify(context.BTC_SETTINGS));
  const before=settings.features.home.map(item=>item.id);
  settings.features.home.push({id:'profile-main',type:'character-profile',enabled:true});
  assert.deepEqual(settings.features.home.slice(0,-1).map(item=>item.id),before);
});
test('override navigasi eksplisit dapat mempertahankan halaman Characters terpisah',()=>{
  const settings=JSON.parse(JSON.stringify(context.BTC_SETTINGS));
  settings.features.home.push({id:'profile-main',type:'character-profile',enabled:true});
  settings.navigation.characters=false;
  const router=new SiteRouter(settings.routes,settings.pages,SiteRouter.navigationFor(settings));
  assert.equal(router.characterHref('lyra'),'character.html?character=lyra');
});
test('directory feature melepas instance yang dihentikan',()=>{
  const directory=new context.BTC.FeatureDirectory(),component={selectCharacter(){return true;}};
  directory.register('profile-main','character-profile',component);
  assert.equal(directory.first('character-profile'),component);
  directory.remove('profile-main');
  assert.equal(directory.first('character-profile'),null);
});
test('profil pengganti pada target lama memakai anchor DOM yang benar',()=>{
  const settings=JSON.parse(JSON.stringify(context.BTC_SETTINGS));
  settings.features.home=[{id:'profile-main',type:'character-profile',target:'#world',enabled:true}];
  const router=new SiteRouter(settings.routes,settings.pages,SiteRouter.navigationFor(settings));
  assert.equal(router.href('characters'),'index2.html#world');
});
console.log(`${passed} scenario tests passed.`);
