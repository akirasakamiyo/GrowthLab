/* ---------- v6: elemen dekoratif yang kini bisa diklik ---------- */
(()=>{
/* host Netlify menampilkan badge di kanan bawah: geser tombol chat & penghitung agar tidak tertutup */
if(/\.netlify\.app$/.test(location.hostname))document.body.classList.add("nfhost");
/* Safari memulihkan halaman dari cache Back/Forward: render ulang kanvas 3D agar tidak kosong */
addEventListener("pageshow",e=>{if(e.persisted){dispatchEvent(new Event("resize"));setTimeout(()=>dispatchEvent(new Event("resize")),400)}});
document.addEventListener("keydown",e=>{if(e.key!=="Enter"&&e.key!==" ")return;const g=e.target.closest&&e.target.closest("[data-go][role=link]");if(g){e.preventDefault();g.click()}});
})();
