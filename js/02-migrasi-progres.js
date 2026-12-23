/* 2026-12-24: data yang tidak bisa dibaca disisihkan ke "gl-rusak" sebelum modul lain menimpanya dengan data kosong.
   Pengguna diberi tahu (js/51-kabar.js) dan bisa mengunduh atau mengabaikannya di Pengaturan > Data dan cadangan. */
(()=>{try{const LS=localStorage,obj=x=>!!x&&typeof x==="object"&&!Array.isArray(x),
 J={"mer-done":Array.isArray,"gl-badge":Array.isArray,"gl-latihan":obj,"gl-uji":obj,"gl-capai":obj,"gl-ui":obj,"gl-gami":x=>obj(x)&&Array.isArray(x.ledger),"gl-log":x=>obj(x)&&Array.isArray(x.events)},d={};
 for(const k in J){const v=LS.getItem(k);if(v==null)continue;let ok=false;try{ok=J[k](JSON.parse(v))}catch(e){}if(!ok)d[k]=v}
 let r=null;try{r=JSON.parse(LS.getItem("gl-rusak"))}catch(e){}
 /* yang asli dihapus dulu karena penyimpanan penuh tidak muat dua salinan; kalau tetap gagal, dikembalikan */
 if(Object.keys(d).length){window.GLRUSAK=true;for(const k in d)LS.removeItem(k);try{LS.setItem("gl-rusak",JSON.stringify({t:Date.now(),d:Object.assign({},r&&r.d,d)}))}catch(e){for(const k in d)try{LS.setItem(k,d[k])}catch(_){}}}
}catch(e){}})();
/* 2026-10-20: urutan Bab 2 mengikuti Jabaran Materi (Communicate with Empathy pindah ke urutan terakhir).
   Kunci progres lama "1-x" (pelajaran selesai, catatan, cek cepat) dipetakan ulang satu kali. */
(()=>{try{const LS=localStorage;if(LS.getItem("gl-ord")==="2")return;
 const M={"1-1":"1-4","1-2":"1-1","1-3":"1-2","1-4":"1-3"},f=k=>M[k]||k;
 const d=JSON.parse(LS.getItem("mer-done")||"null");if(Array.isArray(d))LS.setItem("mer-done",JSON.stringify(d.map(f)));
 const u=JSON.parse(LS.getItem("gl-ui")||"null");
 if(u&&typeof u==="object"){for(const n of["notes","cek"])if(u[n]&&typeof u[n]==="object"){const o={};for(const k in u[n])o[f(k)]=u[n][k];u[n]=o}LS.setItem("gl-ui",JSON.stringify(u))}
 LS.setItem("gl-ord","2")}catch(e){}})();
