/* ---------- v9: layar pembuka, tombol Kembali, dan tepi awan footer ---------- */
(()=>{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],body=document.body;
const rm=!/[?&]motion\b/.test(location.search)&&matchMedia("(prefers-reduced-motion:reduce)").matches;
const pre=$("#zpre"),endPre=()=>{body.classList.remove("zload");pre&&pre.remove()};

/* tombol bulat Kembali (2026-11-12): dulu tombol naik/turun di kiri bawah, sekarang tombol kembali ke halaman sebelumnya,
   diletakkan di samping tombol "Bingung? Tanya". Cincinnya tetap menunjukkan sampai mana halaman sudah dibaca.
   Kalau tidak ada riwayat di dalam situs (dibuka lewat tautan langsung), kembali ke halaman induknya. */
body.insertAdjacentHTML("beforeend",'<button id="ztop" type="button" aria-label="Kembali ke halaman sebelumnya" title="Kembali"><svg viewBox="0 0 52 52" aria-hidden="true"><circle class="zt0" cx="26" cy="26" r="23"/><circle class="zt1" cx="26" cy="26" r="23"/><path d="M30 18l-8 8 8 8"/></svg></button>');
const zt=$("#ztop"),zt1=$("#ztop .zt1");let inApp=0;
addEventListener("hashchange",()=>{inApp++;requestAnimationFrame(place)});
const parent=()=>{const h=location.hash.replace(/^#\/?/,""),[v,x]=h.split("/");
 if(v==="lesson"){const b=+(String(x||"0").split("-")[0])||0;return "#/course/"+(b+1)}
 if(v==="course"&&x)return "#/course";if(v==="latihan"&&x)return "#/latihan";
 if(["peta","glosarium","referensi"].includes(v))return "#/petunjuk";return "#/"};
function topUI(){const max=Math.max(1,document.documentElement.scrollHeight-innerHeight),p=Math.min(1,scrollY/max);zt1.style.strokeDashoffset=(144.5*(1-p)).toFixed(1);place()}
zt.onclick=()=>{if(inApp>0){inApp-=2;history.back()}else location.hash=parent()};
/* posisi: tepat di kiri tombol "Bingung? Tanya", sejajar tengahnya */
const fab=$("#chatfab");
function place(){if(!fab)return;const r=fab.getBoundingClientRect(),w=zt.offsetWidth||52;
 if(!r.width){zt.style.right="18px";zt.style.bottom="18px";return}
 zt.style.right=Math.round(innerWidth-r.left+12)+"px";zt.style.bottom=Math.round(innerHeight-r.bottom+(r.height-w)/2)+"px"}
if(fab&&"ResizeObserver" in window)new ResizeObserver(place).observe(fab);
addEventListener("resize",place);setTimeout(place,300);setTimeout(place,1500);
addEventListener("scroll",topUI,{passive:true});addEventListener("resize",topUI);topUI();

/* 2026-12-24: layar pembuka hanya tampil sekali per kunjungan; memuat ulang atau kembali ke situs langsung ke isi */
let pernah=false;try{pernah=sessionStorage.getItem("gl-muat")==="1";sessionStorage.setItem("gl-muat","1")}catch(e){}
if(!window.gsap||rm||pernah)endPre();
try{

/* ---------- awan di puncak footer ---------- */
const ft=$("footer");
function cloudPath(seed,base,amp){let x=1440,d=`M0 0H1440V${base}`,r=seed;const rnd=()=>{r=(r*9301+49297)%233280;return r/233280};
 while(x>0){const w=90+rnd()*120,nx=Math.max(0,x-w),ny=base+(rnd()-.5)*amp;d+=`A${((x-nx)*.62).toFixed(1)} ${((x-nx)*.62).toFixed(1)} 0 0 1 ${nx.toFixed(1)} ${ny.toFixed(1)}`;x=nx}return d+"Z"}
if(ft&&!$(".zcl")){const c=getComputedStyle($("#done")||ft).backgroundColor;
 ft.insertAdjacentHTML("afterbegin",`<div class="zcl" aria-hidden="true"><svg viewBox="0 0 1440 210" preserveAspectRatio="none"><path class="zc2" d="${cloudPath(7,150,70)}" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="1.5" vector-effect="non-scaling-stroke"/><path class="zc1" d="${cloudPath(3,110,60)}" fill="${c}"/></svg></div>`)}

/* ---------- preloader (2026-11-13): Labi pixel melompat sambil bar 20 kotak terisi 000 -> 100,
   Labi melompat senang, lalu layar larut menjadi kotak-kotak pixel dari tengah ke tepi ---------- */
if(pre&&pre.isConnected){
const pt=gsap.timeline({onComplete:endPre});
{
 const n={v:0},zn=pre.querySelector(".zn"),tp=pre.querySelector(".ztp"),seg=[...pre.querySelectorAll(".zbar i")],lb=pre.querySelector(".zlb");
 const TIPS=[[0,"Menyiapkan 15 pelajaran"],[34,"Mengasah soal latihan"],[67,"Labi menyiram tunasnya"],[100,"Siap belajar!"]];
 let lit=0;
 const upd=()=>{const v=Math.round(n.v);zn.textContent=String(v).padStart(3,"0");
  const k=Math.min(seg.length,Math.floor(v/100*seg.length+.001));
  while(lit<k){const e=seg[lit++];e.classList.add("on");gsap.fromTo(e,{scaleY:.3,y:-4},{scaleY:1,y:0,duration:.35,ease:"back.out(4)"})}
  const t=TIPS.filter(x=>v>=x[0]).pop()[1];if(tp.textContent!==t)tp.textContent=t};
 /* kanvas: tiap piksel kanvas = satu kotak layar (~26px); dipakai untuk efek larut di akhir */
 const cv=pre.querySelector(".zpx"),cx=cv.getContext("2d"),CS=26,cols=Math.ceil(innerWidth/CS),rows=Math.ceil(innerHeight/CS);
 cv.width=cols;cv.height=rows;
 const ink=getComputedStyle(pre).backgroundColor,ord=[];
 for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){const dx=(x+.5)/cols-.5,dy=((y+.5)/rows-.5)*rows/cols,h=Math.sin(x*12.9898+y*78.233)*43758.5453;
  ord.push([x,y,Math.hypot(dx,dy)*1.25+(h-Math.floor(h))*.3])}
 const mx=Math.max(...ord.map(o=>o[2])),dz={p:0};
 const ink2="rgb("+(ink.match(/\d+/g)||[27,23,64]).slice(0,3).map(v=>Math.min(255,+v+5)).join(",")+")";
 const draw=()=>{cx.clearRect(0,0,cols,rows);const th=dz.p*(mx+.08);
  for(const [x,y,d] of ord)if(d>=th){cx.fillStyle=d-th<.03&&dz.p>0?"#ffc83d":(x+y)%2?ink2:ink;cx.fillRect(x,y,1,1)}};
 draw();pre.style.background="transparent";
 /* lompatan Labi: 4 kali, mendarat dengan sedikit gepeng */
 const hop=gsap.timeline({repeat:3,delay:.35});
 hop.to(lb,{y:-30,scaleY:1.06,scaleX:.95,duration:.22,ease:"power2.out"})
  .to(lb,{y:0,scaleY:1,scaleX:1,duration:.2,ease:"power2.in"})
  .to(lb,{scaleY:.86,scaleX:1.12,duration:.07,ease:"power1.out"})
  .to(lb,{scaleY:1,scaleX:1,duration:.12,ease:"back.out(3)"});
 hop.to(".zsh",{scale:.6,duration:.22,ease:"power2.out"},0).to(".zsh",{scale:1,duration:.2,ease:"power2.in"},.22);
 pt.to(lb,{scale:1,duration:.5,ease:"back.out(2.6)"},0)
  .to("#zpre .zsh",{scale:1,duration:.4,ease:"expo.out"},.05)
  .to("#zpre .zlg",{opacity:1,y:0,duration:.6,ease:"expo.out"},.12)
  .to("#zpre .zbar,#zpre .zmt",{opacity:1,duration:.4,stagger:.08},.2)
  .add(hop,.3)
  .to(n,{v:100,duration:1.75,ease:"power2.inOut",onUpdate:upd},.3)
  .add(()=>{lb.classList.remove("idle");lb.classList.add("happy");gsap.to(seg,{background:"#fff",duration:.08,yoyo:true,repeat:1,stagger:.012})},2.08)
  .to(lb,{y:-46,rotation:-8,duration:.26,ease:"power2.out"},2.1)
  .to(lb,{y:0,rotation:0,duration:.3,ease:"bounce.out"},2.36)
  .to("#zpre .zc",{scale:.92,opacity:0,duration:.35,ease:"power2.in"},2.6)
  .add(()=>body.classList.remove("zload"),2.85)
  .to(dz,{p:1,duration:.85,ease:"power1.inOut",onUpdate:draw},2.85);
}
/* 2026-12-24: dipercepat dari 3,7 menjadi 2,1 detik */
pt.timeScale(1.75);
}

}catch(e){console.warn("zmotion layer",e);endPre()}
})();
