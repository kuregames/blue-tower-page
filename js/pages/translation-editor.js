/**
 * T. EDITOR TABEL MANUAL
 * RESPONSIBILITY: input tabel, impor/ekspor CSV, dan unduhan kamus JS tervalidasi.
 * DOES NOT: menyimpan otomatis ke disk, menerjemahkan otomatis, atau menerbitkan website.
 * INBOUND: konten Inggris dan tabel lokal. OUTBOUND: file yang diganti manual oleh editor.
 */
(function(global){
  'use strict';
  const Table=global.BTC.TranslationTable;
  let table;
  try{table=new Table(global.BTC_TRANSLATION_TABLE||[]);}catch(error){document.querySelector('#editor-status').textContent=error.message;return;}
  let rows=Table.sources(global.BTC_CONTENT,global.BTC_SETTINGS,table),dirty=false;
  function renderHeader(){
    const tr=document.createElement('tr');
    const defaults={en:'English',id:'Indonesia',ja:'日本語',zh:'简体中文',ko:'한국어'};
    for(const code of rows[0]){
      const th=document.createElement('th');
      th.textContent=code==='key'?'Key':code==='en'?'English (sumber)':global.BTC_SETTINGS.language?.available?.find(item=>item?.code===code)?.label||defaults[code]||code;
      tr.append(th);
    }
    document.querySelector('#translation-head').replaceChildren(tr);
    document.querySelector('#csv-columns').textContent=rows[0].join(',');
  }
  function status(message=''){
    const missing=rows.slice(1).filter(row=>row.slice(2).some(cell=>!cell.trim())).length;
    document.querySelector('#editor-status').textContent=(message?message+' ':'')+(rows.length-1)+' baris; '+missing+' baris belum lengkap.'+(dirty?' Ada perubahan yang belum diekspor.':'');
  }
  function render(){
    renderHeader();
    const query=document.querySelector('#search').value.toLowerCase(),onlyMissing=document.querySelector('#missing-only').checked;
    const visible=rows.slice(1).filter(row=>(!query||row.some(cell=>cell.toLowerCase().includes(query)))&&(!onlyMissing||row.slice(2).some(cell=>!cell.trim())));
    document.querySelector('#translation-rows').replaceChildren(...visible.map(row=>{
      const tr=document.createElement('tr');tr.dataset.translationKey=row[0];
      for(let index=0;index<rows[0].length;index++){
        const cell=document.createElement('td');
        if(index<2)cell.textContent=row[index];
        else{
          const code=rows[0][index];
          const input=document.createElement('textarea');input.value=row[index];input.lang=code;input.placeholder='Fallback: English';
          input.dataset.language=code;input.setAttribute('aria-label',row[0]+' — '+code);
          input.addEventListener('input',()=>{row[index]=input.value;dirty=true;status();});cell.append(input);
        }tr.append(cell);
      }return tr;
    }));status();
  }
  function download(name,text,type){
    const url=URL.createObjectURL(new Blob([text],{type})),link=document.createElement('a');link.href=url;link.download=name;link.click();global.setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  document.querySelector('#save-js').addEventListener('click',()=>{
    try{download('site-translations.js',Table.script(rows),'text/javascript;charset=utf-8');dirty=false;status('File dibuat. Ganti js/data/site-translations.js dengan hasil unduhan.');}catch(error){status(error.message);}
  });
  document.querySelector('#export-csv').addEventListener('click',()=>download('btc-translations.csv','\uFEFF'+Table.csv(rows),'text/csv;charset=utf-8'));
  document.querySelector('#import-csv').addEventListener('change',async event=>{
    const file=event.target.files[0];if(!file)return;
    try{
      const imported=new Table(Table.parseCSV(await file.text()));
      // CSV sebagian hanya mengganti key yang disediakan; baris lain tidak hilang.
      const combined=new Table(rows).merge(imported);
      rows=Table.sources(global.BTC_CONTENT,global.BTC_SETTINGS,combined);dirty=true;render();status('CSV diimpor. Unduh kamus JS untuk menerapkannya.');
    }catch(error){status('Impor ditolak: '+error.message);}event.target.value='';
  });
  document.querySelector('#search').addEventListener('input',render);document.querySelector('#missing-only').addEventListener('change',render);
  global.addEventListener('beforeunload',event=>{if(dirty){event.preventDefault();event.returnValue='';}});
  render();
})(window);
