/**
 * P. LAPORAN UJI UNTUK EDITOR
 * RESPONSIBILITY: membaca buffer tab, ringkasan, hapus data uji, dan ekspor CSV.
 * DOES NOT: memasang Google tag, menghitung seluruh pengunjung, atau mengirim event.
 * INBOUND: sessionStorage uji. OUTBOUND: tabel DOM dan berkas CSV lokal.
 */
(function (global) {
  'use strict';
  const settings = global.BTC_SETTINGS.analytics;
  let storage = null; try { storage = global.sessionStorage; } catch (_) {}
  const adapter = new global.BTC.LocalAnalyticsAdapter(new global.BTC.AnalyticsStorage(storage, settings.storageKey), settings.maxLocalEvents);
  const textNode = (tag,text) => { const node=document.createElement(tag);node.textContent=text;return node; };
  function render() {
    const events=adapter.events(), summary=global.BTC.AnalyticsReport.summary(events);
    const labels={pageViews:'Page view',sessions:'Sesi uji',downloadClicks:'Klik download',downloadClickSessionRate:'Sesi dengan klik download (%)',totalEvents:'Event dalam buffer'};
    document.querySelector('#summary').replaceChildren(...Object.entries(labels).map(([key,label])=>{
      const box=document.createElement('div');box.dataset.metric=key;
      box.append(textNode('dt',label),textNode('dd',summary[key]));return box;
    }));
    document.querySelector('#events').replaceChildren(...events.slice(-200).reverse().map(event=>{
      const row=document.createElement('tr');row.dataset.event=event.name;
      row.append(textNode('td',event.timestamp),textNode('td',event.name),textNode('td',JSON.stringify(event.params)));return row;
    }));
    document.querySelector('#status').textContent=events.length ? 'Buffer uji lokal tersedia.' : 'Belum ada event uji pada tab ini. Buka Main dari tautan di atas.';
    document.querySelector('#measurement').textContent=settings.measurementId;
  }
  document.querySelector('#refresh').addEventListener('click',render);
  document.querySelector('#clear').addEventListener('click',()=>{
    adapter.clear(); new global.BTC.AnalyticsStorage(storage,settings.storageKey+'.session').clear(); render();
  });
  document.querySelector('#export').addEventListener('click',()=>{
    const blob=new Blob(['\uFEFF'+global.BTC.AnalyticsReport.csv(adapter.events())],{type:'text/csv;charset=utf-8'});
    const url=URL.createObjectURL(blob),link=document.createElement('a');link.href=url;link.download='btc-analytics-preview.csv';link.click();
    global.setTimeout(()=>URL.revokeObjectURL(url),1000);
  });
  render();
})(window);
