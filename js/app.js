/* ===== Atur di sini ===== */
var PHRASES=["busy","mls besok aja","lagi ngoding","jangan ganggu, lagi ngonten"];
var MUSIC_URL="https://cdn.zass.in/AVKTdxmhpc.mpeg";            // isi dengan link .mp3, contoh: "assets/music.mp3"
var MODELS=["kimi-k2.6","grok-4.3"];   // dicoba berurutan sampai ada yang menjawab
/* ======================== */
var $=function(s,r){return(r||document).querySelector(s)},$$=function(s){return[].slice.call(document.querySelectorAll(s))};
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function store(k,v){try{if(v===undefined)return JSON.parse(localStorage.getItem(k));localStorage.setItem(k,JSON.stringify(v))}catch(e){return null}}
var toastT;function toast(m){var t=$(".toast")||document.body.appendChild(Object.assign(document.createElement("div"),{className:"toast",role:"status"}));t.textContent=m;t.hidden=false;clearTimeout(toastT);toastT=setTimeout(function(){t.hidden=true},2600)}

/* tab */
function go(v){$$("nav button").forEach(function(x){x.setAttribute("aria-selected",x.dataset.v===v)});$$(".view").forEach(function(s){s.classList.toggle("on",s.id===v)});document.body.classList.toggle("inchat",v==="chat");if(v==="chat")scr()}
$$("nav button").forEach(function(b){b.onclick=function(){go(b.dataset.v)}});
$("#gt").onclick=function(){go("tools")};
$("#theme").onclick=function(){var r=document.documentElement;r.dataset.theme=r.dataset.theme==="light"?"dark":"light"};

/* animasi ngetik: ketik, jeda, hapus, ulang */
var t=$("#typer"),pi=0,ci=0,del=false,reduce=matchMedia("(prefers-reduced-motion:reduce)").matches;
function tick(){var p=PHRASES[pi];
 if(reduce){t.textContent=p;pi=(pi+1)%PHRASES.length;return setTimeout(tick,3500)}
 if(!del){ci++;t.textContent=p.slice(0,ci);if(ci===p.length){del=true;return setTimeout(tick,2200)}return setTimeout(tick,65)}
 ci--;t.textContent=p.slice(0,ci);if(ci===0){del=false;pi=(pi+1)%PHRASES.length;return setTimeout(tick,500)}setTimeout(tick,30)}
tick();

/* musik */
var au=new Audio();au.loop=true;
function mus(){if(!MUSIC_URL)return toast("Link musik belum diisi (MUSIC_URL di js/app.js).");if(!au.src)au.src=MUSIC_URL;
 (au.paused?au.play():Promise.resolve(au.pause())).catch(function(){toast("Musik gagal diputar. Cek link-nya.")})}
au.onplay=au.onpause=function(){$$(".disc,.disc-c").forEach(function(b){b.setAttribute("aria-pressed",!au.paused)})};
$$(".disc,.disc-c").forEach(function(b){b.onclick=mus});

/* ===== Web Tools ===== */
var U={t:"area",l:"Teks"};
var TOOLS=[
{n:"HD Foto",d:"Perbesar dan pertajam foto langsung di perangkat, tanpa unggah.",go:"Proses HD Foto",f:[{k:"file",t:"file",l:"Pilih foto dari perangkat (JPG, PNG, WEBP)"},{k:"sc",t:"sel",l:"Skala resolusi",o:[["2","2x HD"],["3","3x HD"],["4","4x HD"]]},{k:"sh",t:"sel",l:"Ketajaman",o:[["0.2","Normal"],["0.45","Tajam (HD)"],["0.8","Sangat tajam"]],v:"0.45"}],run:hd},
{n:"Teks ke QR",d:"Ubah teks atau link jadi kode QR.",go:"Buat QR",f:[{k:"text",t:"area",l:"Teks atau link"}],api:["z","GET","/api/tools/text2qr"],out:"img"},
{n:"Screenshot Website",d:"Ambil tangkapan layar sebuah halaman web.",go:"Ambil screenshot",f:[{k:"url",l:"Link website",ph:"https://example.com"},{k:"theme",t:"sel",l:"Tema",o:[["light","Terang"],["dark","Gelap"]]},{k:"device",t:"sel",l:"Perangkat",o:[["desktop","Desktop"],["mobile","Mobile"]]}],api:["z","POST","/api/tools/ssweb"],extra:{format:"png",quality:"80",delay:"1000",fullPage:"true"},out:"img"},
{n:"Chat iPhone (IQC)",d:"Buat gambar percakapan bergaya iPhone dari teks.",go:"Buat gambar",f:[{k:"text",t:"area",l:"Isi pesan"}],api:["r","GET","/api/imagecreator/iqc"],out:"img"},
{n:"Quote Chat (QC)",d:"Buat gambar kutipan chat dari teks dan nama.",go:"Buat gambar",f:[{k:"text",t:"area",l:"Isi pesan"},{k:"name",l:"Nama pengirim"}],api:["r","GET","/api/imagecreator/qc"],out:"img"},
{n:"Emoji Mix",d:"Gabungkan dua emoji jadi satu stiker.",go:"Gabungkan",f:[{k:"emoji1",l:"Emoji pertama",ph:"😀"},{k:"emoji2",l:"Emoji kedua",ph:"😍"}],api:["r","GET","/api/imagecreator/emojimix"],out:"img"},
{n:"Shortlink TinyURL",d:"Perpendek link pakai TinyURL.",go:"Perpendek",f:[{k:"link",l:"Link panjang",ph:"https://..."}],api:["z","POST","/api/shortlink/tinyurl"],out:"links"},
{n:"Shortlink Bitly",d:"Perpendek link pakai Bitly.",go:"Perpendek",f:[{k:"link",l:"Link panjang",ph:"https://..."}],api:["z","POST","/api/shortlink/bitly"],out:"links"},
{n:"Track IP / Domain",d:"Lihat info lokasi dan jaringan dari IP atau domain.",go:"Lacak",f:[{k:"domain",l:"Domain atau IP",ph:"8.8.8.8"}],api:["z","POST","/api/tools/trackip"],out:"kv"},
{n:"Encrypt / Decrypt",d:"Enkode atau dekode teks.",go:"Proses",f:[{k:"text",t:"area",l:"Teks"},{k:"mode",t:"sel",l:"Mode",o:[["encrypt","Encrypt"],["decrypt","Decrypt"]]},{k:"method",l:"Metode",v:"base64"}],api:["z","POST","/api/tools/encrypt"],out:"text"},
{n:"Generator UUID",d:"Buat kode unik (UUID) sekali tekan.",go:"Buat UUID",f:[],run:function(){return Promise.resolve({text:crypto.randomUUID()})}}
];
var page=0,cur=null,PER=6;
function renderList(){var pc=Math.ceil(TOOLS.length/PER);
 $("#pills").innerHTML=Array.apply(null,Array(pc)).map(function(_,i){var a=i*PER+1,b=Math.min(TOOLS.length,a+PER-1);return'<button data-p="'+i+'" aria-pressed="'+(i===page)+'">'+a+"–"+b+"</button>"}).join("");
 $("#list").innerHTML=TOOLS.slice(page*PER,page*PER+PER).map(function(x,j){var i=page*PER+j;return'<button class="item" data-i="'+i+'"><span class="n">'+(i+1)+'.</span><span class="t"><b>'+esc(x.n)+"</b><small>"+esc(x.d)+'</small></span><span aria-hidden="true">›</span></button>'}).join("")}
$("#pills").onclick=function(e){var b=e.target.closest("button");if(b){page=+b.dataset.p;renderList()}};
$("#list").onclick=function(e){var b=e.target.closest("button");if(b)openTool(+b.dataset.i)};
$("#back").onclick=function(){$("#tl").hidden=false;$("#tp").hidden=true};
function openTool(i){cur=TOOLS[i];$("#tl").hidden=true;$("#tp").hidden=false;$("#tn").textContent=cur.n;$("#td").textContent=cur.d;$("#res").innerHTML="";$("#run").textContent=cur.go;
 $("#tf").innerHTML=cur.f.map(function(f){var id="f_"+f.k,h='<label class="fld" for="'+id+'">'+esc(f.l);
  if(f.t==="area")h+='<textarea id="'+id+'"></textarea>';
  else if(f.t==="sel")h+='<select id="'+id+'">'+f.o.map(function(o){return'<option value="'+o[0]+'"'+(o[0]===f.v?" selected":"")+">"+o[1]+"</option>"}).join("")+"</select>";
  else if(f.t==="file")h+='<input id="'+id+'" type="file" accept="image/jpeg,image/png,image/webp">';
  else h+='<input id="'+id+'" value="'+esc(f.v||"")+'" placeholder="'+esc(f.ph||"")+'" autocomplete="off">';
  return h+"</label>"}).join("")}
function vals(){var v={};cur.f.forEach(function(f){var el=$("#f_"+f.k);v[f.k]=f.t==="file"?el.files[0]:el.value.trim()});return v}
function findUrl(x){if(typeof x==="string")return/^https?:\/\/\S+$/.test(x)?x:null;if(x&&typeof x==="object")for(var k in x){var r=findUrl(x[k]);if(r)return r}return null}
function allUrls(x,a){a=a||[];if(typeof x==="string"){if(/^https?:\/\/\S+$/.test(x))a.push(x)}else if(x&&typeof x==="object")for(var k in x)allUrls(x[k],a);return a}
function flat(x,p,a){a=a||[];if(x&&typeof x==="object")for(var k in x)flat(x[k],p?p+"."+k:k,a);else if(x!==null&&x!=="")a.push([p,String(x)]);return a}
function remote(v){var a=cur.api,px=a[0]==="r"?"/api/rizz":"/api/zyvor",o={method:a[1]},u=a[2],all=Object.assign({},v,cur.extra||{});
 if(a[1]==="GET")u+="?"+new URLSearchParams(all);else{o.headers={"Content-Type":"application/json"};o.body=JSON.stringify(all)}
 return fetch(px+"?path="+encodeURIComponent(u),o).then(function(r){
  if(!r.ok)throw new Error(r.status>=500?"Server sedang bermasalah ("+r.status+"). Coba lagi sebentar.":"Permintaan ditolak server ("+r.status+").");
  var ct=r.headers.get("content-type")||"";
  if(/^image\//.test(ct))return r.blob().then(function(b){return{img:URL.createObjectURL(b)}});
  return r.text().then(function(s){var d;try{d=JSON.parse(s)}catch(e){d=null}
   if(d&&d.status===false)throw new Error(d.message||d.error||"Server mengembalikan status gagal.");
   if(cur.out==="img"){var im=findUrl(d||s.trim());if(!im)throw new Error("Server tidak mengirim gambar hasil.");return{img:im}}
   if(cur.out==="links"){var l=allUrls(d);if(!l.length)throw new Error("Server tidak mengirim link.");return{links:l}}
   if(cur.out==="kv"){var r2=flat(d||{});if(!r2.length)throw new Error("Server tidak mengirim data.");return{rows:r2}}
   var tx=d&&(d.result||d.data);return{text:typeof tx==="string"?tx:d?JSON.stringify(d,null,2):s}})})}
function hd(v){return new Promise(function(ok,no){if(!v.file)return no(new Error("Pilih foto dulu."));
 var i=new Image();i.onerror=function(){no(new Error("File tidak bisa dibaca. Pakai JPG, PNG, atau WEBP."))};
 i.onload=function(){var s=+v.sc,a=+v.sh,w=i.width*s,h=i.height*s;if(Math.max(w,h)>6000)return no(new Error("Hasil terlalu besar untuk perangkat. Pilih skala lebih kecil."));
  setTimeout(function(){try{var c=document.createElement("canvas");c.width=w;c.height=h;var x=c.getContext("2d");x.imageSmoothingQuality="high";x.drawImage(i,0,0,w,h);
   var d=x.getImageData(0,0,w,h),p=d.data,o=new Uint8ClampedArray(p),k=1+4*a,y,z,n,q;
   for(y=1;y<h-1;y++)for(z=1;z<w-1;z++){q=(y*w+z)*4;for(n=0;n<3;n++)o[q+n]=k*p[q+n]-a*(p[q-4+n]+p[q+4+n]+p[q-w*4+n]+p[q+w*4+n])}
   d.data.set(o);x.putImageData(d,0,0);c.toBlob(function(b){ok({img:URL.createObjectURL(b),note:w+" x "+h+" px",dl:"hd-foto.png"})},"image/png")}catch(e){no(new Error("Gagal memproses. Coba skala lebih kecil."))}},30)};
 i.src=URL.createObjectURL(v.file)})}
$("#run").onclick=function(){var b=$("#run"),r=$("#res");if(!cur)return;b.disabled=true;r.textContent="Memproses...";
 (cur.run?cur.run(vals()):remote(vals())).then(function(o){var h="";
  if(o.img)h='<img src="'+esc(o.img)+'" alt="Hasil"><a class="cta" href="'+esc(o.img)+'" '+(o.dl?'download="'+o.dl+'"':'target="_blank" rel="noopener"')+">"+(o.dl?"Simpan hasil":"Buka hasil")+"</a>"+(o.note?'<p class="sub">'+o.note+"</p>":"");
  else if(o.links)h=o.links.map(function(u){return'<p><a href="'+esc(u)+'" target="_blank" rel="noopener">'+esc(u)+"</a></p>"}).join("");
  else if(o.rows)h='<dl class="kv">'+o.rows.map(function(r){return"<dt>"+esc(r[0])+"</dt><dd>"+esc(r[1])+"</dd>"}).join("")+"</dl>";
  else h="<pre>"+esc(o.text)+"</pre>";
  r.innerHTML=h}).catch(function(e){r.textContent=e.message||"Gagal. Coba lagi."}).then(function(){b.disabled=false})};
renderList();

/* ===== Chat + sesi ===== */
var msgs=$("#msgs"),inp=$("#in"),gb=$("#go"),busy=false,S=store("noire.sessions")||[],sid=null;
function scr(){msgs.scrollTop=msgs.scrollHeight}
function save(){store("noire.sessions",S.slice(0,30))}
function cs(){return S.filter(function(s){return s.id===sid})[0]}
function empty(){msgs.innerHTML='<div class="empty"><img class="pp" alt="" src="assets/clarity.jpg"><strong>Halo, aku Clarity AI</strong>Mau ngobrol santai, curhat, atau tanya coding? Tulis aja di bawah.</div>';$("#chips").style.display=""}
function add(c,x){var d=document.createElement("div");d.className="m "+c;d.textContent=x||"";var e=msgs.querySelector(".empty");if(e)e.remove();msgs.appendChild(d);scr();return d}
function fresh(){sid=String(Date.now());empty()}
function load(id){var s=S.filter(function(x){return x.id===id})[0];if(!s)return;sid=id;msgs.innerHTML="";$("#chips").style.display="none";s.m.forEach(function(m){add(m.r,m.x)});$("#hp").hidden=true}
$("#new").onclick=function(){if(!busy){fresh();$("#hp").hidden=true}};
$("#hist").onclick=function(){var p=$("#hp");if(!p.hidden){p.hidden=true;return}
 p.innerHTML='<div class="sub" style="margin:4px 0 10px">Sesi chat</div>'+(S.length?S.map(function(s){return'<button class="item" data-id="'+s.id+'"><span class="t"><b>'+esc(s.title)+"</b><small>"+new Date(+s.id).toLocaleString("id-ID")+'</small></span><span aria-hidden="true">›</span></button>'}).join(""):'<p style="color:var(--mut)">Belum ada sesi. Kirim pesan pertama dulu.</p>');p.hidden=false};
$("#hp").onclick=function(e){var b=e.target.closest("button");if(b&&!busy)load(b.dataset.id)};
function typeOut(el,x,done){var i=0;(function n(){i=Math.min(x.length,i+2);el.textContent=x.slice(0,i);scr();if(i<x.length)setTimeout(n,18);else done()})()}
function ask(q){var i=0,last="";
 function tryM(){var m=MODELS[i++];if(!m)return Promise.reject(new Error(last||"Server AI tidak membalas."));
  var path="/api/ai/freetochat?"+new URLSearchParams({teks:q,model:m,session:sid});
  return fetch("/api/zyvor?path="+encodeURIComponent(path)).then(function(r){if(!r.ok){last="Server menolak permintaan ("+r.status+").";throw 0}return r.json()})
   .then(function(j){if(!j||!j.status||!j.result){last=(j&&(j.message||j.error))||"Jawaban kosong dari server.";throw 0}return j.result})
   .catch(function(){return tryM()})}
 return tryM()}
function send(q,retry){q=(q||inp.value).trim();if(!q||busy)return;busy=true;gb.disabled=true;if(!retry)inp.value="";$("#chips").style.display="none";$("#hp").hidden=true;
 var s=cs();if(!s){s={id:sid,title:q.slice(0,40),m:[]};S.unshift(s)}
 if(!retry){s.m.push({r:"me",x:q});add("me",q)}
 var b=add("ai");b.innerHTML='<span class="dots" role="status" aria-label="Clarity sedang mengetik"><b></b><b></b><b></b></span>';$("#st").textContent="Sedang mengetik...";
 ask(q).then(function(r){b.textContent="";s.m.push({r:"ai",x:r});save();typeOut(b,r,fin)})
 .catch(function(e){b.classList.add("err");b.textContent=(e&&e.message||"Gagal terhubung ke AI.")+" Cek koneksi, lalu coba lagi.";
  var rb=document.createElement("button");rb.className="retry";rb.textContent="Coba lagi";rb.onclick=function(){b.remove();send(q,true)};b.appendChild(rb);fin()});
 function fin(){busy=false;gb.disabled=false;$("#st").textContent="Online \u2022 Siap ngobrol";inp.focus({preventScroll:true})}}
gb.onclick=function(){send()};inp.onkeydown=function(e){if(e.key==="Enter")send()};
$("#chips").onclick=function(e){if(e.target.tagName==="BUTTON")send(e.target.textContent)};
fresh();
