/**
 * Q. TABEL TERJEMAHAN DAN SERVICE BAHASA
 * RESPONSIBILITY: tabel manual, CSV, fallback, dan pilihan bahasa yang tetap pada navigasi.
 * DOES NOT: memanggil mesin penerjemah atau mengganti ID, rute, gambar, dan video.
 * INBOUND: BTC_TRANSLATION_TABLE, konten Inggris, settings.language.
 * OUTBOUND: record terlokalisasi dan teks UI; data Inggris asli tidak dimutasi.
 */
(function (global) {
  'use strict';
  const BTC=global.BTC=global.BTC||{};
  // Kode bahasa menjadi kolom data, bukan daftar yang ditulis ulang di setiap class.
  const validLanguage=code=>typeof code==='string'&&code!=='key'&&/^[a-z]{2,3}(?:-[A-Za-z0-9]{2,8})*$/.test(code);
  const FIELDS=['name','title','quote','description','body','tag','alt'];
  class TranslationTable {
    constructor(rows=[]) {
      this.records=new Map();
      this.columns=['key','en'];
      if (!rows.length) return;
      const columns=rows[0];
      if (!Array.isArray(columns)||columns[0]!=='key'||columns[1]!=='en'||new Set(columns).size!==columns.length||columns.slice(1).some(code=>!validLanguage(code))) throw new Error('Kolom diawali key,en lalu kode bahasa unik, misalnya id,ja,zh,ko.');
      this.columns=columns.slice();
      rows.slice(1).forEach(row=>{
        if (!Array.isArray(row)||row.length!==this.columns.length||row.some(cell=>typeof cell!=='string')) throw new Error('Jumlah kolom teks setiap baris harus sesuai header.');
        const key=row[0];
        if (!/^[A-Za-z0-9_.:-]+$/.test(key)||this.records.has(key)) throw new Error('Key kosong/tidak valid/ganda: '+key);
        this.records.set(key,Object.fromEntries(this.columns.map((header,index)=>[header,row[index]])));
      });
    }
    rows() { return [this.columns.slice(),...Array.from(this.records.values(),row=>this.columns.map(key=>row[key]??''))]; }
    /** CSV lama/sebagian tidak menghapus bahasa baru atau baris lain yang sudah ada. */
    merge(other) {
      const columns=[...new Set([...this.columns,...other.columns])];
      const records=new Map(this.records);
      other.records.forEach((record,key)=>records.set(key,{...records.get(key),...record}));
      return new TranslationTable([columns,...Array.from(records.values(),record=>columns.map(key=>record[key]??''))]);
    }
    text(key,code,fallback,checkSource=false) {
      const row=this.records.get(key);
      // Terjemahan lama tidak dipakai bila teks Inggris konten sudah berubah.
      if (!row || (checkSource && row.en!==fallback)) return fallback;
      if (code==='en' && checkSource) return fallback;
      return row[code]?.trim() ? row[code] : (checkSource ? fallback : row.en || fallback);
    }
    static sources(content,settings,table) {
      const languages=[...new Set(['en',...table.columns.slice(1),...(settings.language?.available||[]).map(item=>item?.code).filter(validLanguage)])];
      const columns=['key',...languages];
      const rows=[columns];
      const add=(key,en)=>{
        if(typeof en!=='string'||!en.trim()) return;
        const old=table.records.get(key),same=old?.en===en;
        rows.push([key,en,...languages.slice(1).map(code=>same ? old[code]??'' : '')]);
      };
      for(const row of table.records.values()) if(row.key.startsWith('ui.')) add(row.key,row.en);
      for(const [key,value] of Object.entries(settings.labels||{})) add('labels.'+key,value);
      for(const [list,items] of Object.entries(content)){
        if(!Array.isArray(items)) continue;
        for(const item of items){
          for(const field of FIELDS) add('content.'+list+'.'+item.id+'.'+field,item[field]);
          for(const field of ['label','title']) add('content.'+list+'.'+item.id+'.playStyle.'+field,item.playStyle?.[field]);
        }
      }
      return rows;
    }
    static csv(rows) {
      return rows.map(row=>row.map(value=>'"'+String(value).replace(/"/g,'""')+'"').join(',')).join('\r\n');
    }
    static parseCSV(text) {
      text=String(text).replace(/^\uFEFF/,'');
      const rows=[];let row=[],cell='',quoted=false,closed=false;
      for(let i=0;i<text.length;i++){
        const char=text[i];
        if(quoted){if(char==='"'){if(text[i+1]==='"'){cell+='"';i++;}else{quoted=false;closed=true;}}else cell+=char;continue;}
        if(char==='"'){if(cell||closed)throw new Error('CSV: tanda kutip tidak valid.');quoted=true;continue;}
        if(char===','){row.push(cell);cell='';closed=false;continue;}
        if(char==='\r'||char==='\n'){
          if(char==='\r'&&text[i+1]==='\n')i++;
          row.push(cell);rows.push(row);row=[];cell='';closed=false;continue;
        }
        if(closed)throw new Error('CSV: karakter setelah penutup kutip.');cell+=char;
      }
      if(quoted)throw new Error('CSV: kutip belum ditutup.');
      if(cell||row.length||closed){row.push(cell);rows.push(row);}
      return new TranslationTable(rows).rows();
    }
    static script(rows) {
      const validated=new TranslationTable(rows).rows();
      const header='/**\n * S. DATA TERJEMAHAN MANUAL — translation-editor.html\n * RESPONSIBILITY: tabel key, Inggris sumber, dan kolom bahasa. DOES NOT: menerjemahkan otomatis atau merender HTML.\n * INBOUND: input editor tabel. OUTBOUND: data untuk LocaleService.\n */\n';
      return header+'window.BTC_TRANSLATION_TABLE = '+JSON.stringify(validated,null,2).replace(/</g,'\\u003c')+';\n';
    }
  }
  class LocaleService {
    constructor(options={},rows=[],environment) {
      this.options=options;this.enabled=options.enabled!==false;
      let storage=null;try{storage=global.localStorage;}catch(_){}
      this.env=environment||{url:global.location.href,storage};
      const seen=new Set();
      this.available=(options.available||[{code:'en',label:'English'}]).filter(item=>{
        if(!item||!validLanguage(item.code)||seen.has(item.code))return false;
        seen.add(item.code);return true;
      }).map(item=>({...item,label:item.label||item.code}));
      if(!this.available.length)this.available=[{code:'en',label:'English'}];
      this.default=this.supports(options.default)?options.default:this.available[0].code;
      let saved='';try{saved=this.env.storage?.getItem(options.storageKey||'btc.language.v1')||'';}catch(_){}
      const requested=new URL(this.env.url).searchParams.get('lang');
      this.code=this.enabled?(this.supports(requested)?requested:this.supports(saved)?saved:this.default):this.default;
      this.tableError='';try{this.table=new TranslationTable(rows);}catch(error){this.tableError=error.message;this.table=new TranslationTable();}
    }
    supports(code){return this.available.some(item=>item.code===code);}
    text(key,fallback){return this.table.text(key,this.code,fallback);}
    contentText(key,fallback){return this.table.text(key,this.code,fallback,true);}
    content(source){
      const copy=JSON.parse(JSON.stringify(source));
      for(const [list,items] of Object.entries(copy)){
        if(!Array.isArray(items))continue;
        for(const item of items){
          for(const field of FIELDS)if(typeof item[field]==='string') item[field]=this.contentText('content.'+list+'.'+item.id+'.'+field,item[field]);
          for(const field of ['label','title'])if(typeof item.playStyle?.[field]==='string') item.playStyle[field]=this.contentText('content.'+list+'.'+item.id+'.playStyle.'+field,item.playStyle[field]);
        }
      }
      return copy;
    }
    settings(source){return {...source,labels:Object.fromEntries(Object.entries(source.labels||{}).map(([key,value])=>[key,this.contentText('labels.'+key,value)]))};}
    /** URL mempertahankan ID konten, UTM, dan anchor; tetap bekerja jika storage diblokir. */
    choose(code,url=this.env.url){
      if(!this.enabled||!this.supports(code))return null;
      try{this.env.storage?.setItem(this.options.storageKey||'btc.language.v1',code);}catch(_){}
      const target=new URL(url);target.searchParams.set('lang',code);return target.href;
    }
  }
  Object.assign(BTC,{TranslationTable,LocaleService});
})(window);
