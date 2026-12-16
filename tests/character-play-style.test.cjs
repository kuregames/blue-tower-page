/** Skenario video per karakter: node tests/character-play-style.test.cjs */
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const context=vm.createContext({URL,URLSearchParams});context.window=context;
for(const file of ['js/data/site-content.js','js/core/models.js','js/core/component.js','js/components/site-ui.js']) vm.runInContext(fs.readFileSync(path.join(__dirname,'..',file),'utf8'),context,{filename:file});
const data=JSON.parse(JSON.stringify(context.BTC_CONTENT));
data.characters.find(c=>c.id==='rei').playStyle.source='assets/video/rei.mp4';
data.characters.find(c=>c.id==='lyra').playStyle.source='assets/video/lyra.webm';
const repo=new context.BTC.ContentRepository(data);
let passed=0;function test(name,run){run();passed++;console.log('PASS '+name);}
test('video unik mengikuti ID karakter, tidak bergantung index faction',()=>{
  const selection=new context.BTC.CharacterSelection(repo,'blue-door','rei');
  assert.equal(repo.characterPlayStyle(selection.characterId).source,'assets/video/rei.mp4');
  selection.move(1);assert.equal(repo.characterPlayStyle(selection.characterId).source,'assets/video/lyra.webm');
});
test('judul dan label dapat diubah tanpa mengganti ID media yang stabil',()=>{
  const style=data.characters.find(c=>c.id==='lyra').playStyle;style.title='Lyra — Gameplay';style.label='Watch gameplay';
  const video=repo.characterPlayStyle('lyra');assert.equal(video.title,'Lyra — Gameplay');assert.equal(video.label,'Watch gameplay');assert.equal(video.id,'character-lyra-play-style');
});
test('video kosong tetap mempunyai identitas karakter dan tidak memakai video karakter lain',()=>{
  const video=repo.characterPlayStyle('selva');assert.equal(video.source,'');assert.equal(video.characterId,'selva');
});
test('karakter baru tanpa playStyle, fitur nonaktif, dan ID salah aman',()=>{
  const character=data.characters.find(c=>c.id==='rei');character.playStyle.enabled=false;assert.equal(repo.characterPlayStyle('rei'),null);
  delete character.playStyle;assert.equal(repo.characterPlayStyle('rei'),null);assert.equal(repo.characterPlayStyle('missing'),null);
});
test('aksi klik membuka ContentDialog dengan record karakter yang benar',()=>{
  const opened=[];const actions=new context.BTC.SiteActions({},repo,{}, {},{video:item=>opened.push(item)});
  actions.execute({dataset:{action:'character-play-style',characterId:'lyra'}});
  actions.execute({dataset:{action:'character-play-style',characterId:'missing'}});
  assert.equal(opened.length,1);assert.equal(opened[0].source,'assets/video/lyra.webm');assert.equal(opened[0].characterId,'lyra');
});
test('video belum tersedia menampilkan pesan dan metrik beridentitas karakter',()=>{
  const events=[],messages=[];const dialog=new context.BTC.ContentDialog({}, {labels:{unavailableVideo:'Video pending'}},{track:(name,params)=>events.push({name,params})});
  dialog.message=(title,message)=>messages.push({title,message});dialog.video(repo.characterPlayStyle('selva'));
  assert.equal(messages[0].message,'Video pending');assert.equal(events[0].name,'btc_video_unavailable');assert.equal(events[0].params.character_id,'selva');
});
console.log(`${passed} character play style scenario tests passed.`);
