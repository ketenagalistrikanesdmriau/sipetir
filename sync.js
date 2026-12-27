/* SIPETIR v1.0: sinkronisasi realtime Firebase */
(function(){
var C=window.SIPETIR_CONFIG,$i=function(i){return document.getElementById(i)},pesan=function(t){$i("le").textContent=t};
if(!window.firebase||!C||/GANTI/.test(C.apiKey)){pesan("Firebase belum siap: periksa internet dan isi config.js.");masuk=function(){};$i("lb").onclick=null;return}
firebase.initializeApp(C);var au=firebase.auth(),db=firebase.database(),R=db.ref("sipetir"),DOM="@sipetir-esdm.firebaseapp.com",EMAIL_ADMIN="ktlesdm1@gmail.com";
var surel=function(u){return u==="admin"?EMAIL_ADMIN:u+DOM};
var B={d:{},x:{},a:{}},S={},siap=false,tunggu=false,refs=[];
var st=document.createElement("div");st.id="onl";st.style.cssText="position:fixed;left:50%;bottom:6px;transform:translateX(-50%);z-index:99;font:600 11px sans-serif;padding:3px 10px;border-radius:99px;color:#fff;display:none";document.body.appendChild(st);
db.ref(".info/connected").on("value",function(s){var on=s.val();st.textContent=on?"● Online":"● Offline: perubahan belum terkirim";st.style.background=on?"#1d7a46":"#b3261e"});
var kunci=function(id){return encodeURIComponent(id).replace(/\./g,"%2E")};
var X={libur:[function(){return LIBUR},function(v){LIBUR.length=0;[].push.apply(LIBUR,v)}],tt:[function(){return TTK},function(v){TTK.length=0;[].push.apply(TTK,v)}],hak:[function(){return HAK},function(v){Object.assign(HAK,v)}],tema:[function(){return TEMA},function(v){Object.keys(TEMA).forEach(function(k){delete TEMA[k]});Object.assign(TEMA,v);if(window.terapkanTema)terapkanTema()}],tgx:[function(){return TGX},function(v){TGX=v}]};
function akunJ(u){return JSON.stringify([u.id,u.n,u.u,u.ev,u.on])}
function bentrok(){alert("Data ini baru saja diubah pengguna lain. Perubahan Anda tidak disimpan. Periksa data terbaru lalu ulangi.");tunggu=true}
function tulis(ref,lama,baru,ok,gagal){ref.transaction(function(c){if(c!==lama&&c!==baru)return;return baru},function(e,jadi){if(e){alert("Gagal menyimpan: "+e.message);gagal()}else if(!jadi)gagal();else if(ok)ok()},false)}
/* kirim perubahan lokal */
function kirim(){if(!siap||!ME||ME.u==="viewer")return;var ada={};
D.forEach(function(d,i){if(!d._o)d._o=i===0?-Date.now():Date.now()+i;var k=kunci(d.id),j=JSON.stringify(d);
if(ada[k]){d.id+="-"+Math.random().toString(36).slice(2,6);return}ada[k]=1;var lama=k in B.d?B.d[k]:null;if(j===lama)return;B.d[k]=j;
tulis(R.child("d/"+k),lama,j,null,function(){if(S.d[k])B.d[k]=S.d[k];else delete B.d[k];if(lama===null){d.id+="-"+Math.random().toString(36).slice(2,6);delete B.d[k]}else bentrok()})});
Object.keys(B.d).forEach(function(k){if(ada[k])return;var lama=B.d[k];delete B.d[k];tulis(R.child("d/"+k),lama,null,null,function(){B.d[k]=S.d[k];bentrok()})});
Object.keys(X).forEach(function(n){if(ME.u!=="admin"&&n!=="tgx")return;var j=JSON.stringify(X[n][0]()),lama=n in B.x?B.x[n]:null;if(j===lama)return;B.x[n]=j;tulis(R.child("x/"+n),lama,j,null,function(){B.x[n]=S.x[n];bentrok()})});
if(ME.u==="admin"){var u={};USERS.forEach(function(x){if(!x.uid)return;u[x.uid]=1;if(akunJ(x)!==B.a[x.uid]){B.a[x.uid]=akunJ(x);db.ref("akun/"+x.uid).set({id:x.id,n:x.n,u:x.u,ev:!!x.ev,on:!!x.on})}});
Object.keys(B.a).forEach(function(k){if(!u[k]){delete B.a[k];db.ref("akun/"+k).remove()}})}}
/* terapkan data terbaru (ditunda selama ada jendela terbuka) */
function terap(){if(!siap||!tunggu||document.querySelector("dialog[open]"))return;tunggu=false;
var L=Object.keys(S.d).map(function(k){return JSON.parse(S.d[k])}).sort(function(a,b){return a._o-b._o});D.length=0;[].push.apply(D,L);B.d=Object.assign({},S.d);
Object.keys(S.x).forEach(function(n){X[n][1](JSON.parse(S.x[n]))});B.x=Object.assign({},S.x);
var me=ME&&ME.uid;USERS.length=0;B.a={};Object.keys(S.a).forEach(function(k){var x=Object.assign({uid:k,p:"*"},S.a[k]);USERS.push(x);B.a[k]=akunJ(x);if(k===me)ME=x});
if(me&&(!ME.on||!S.a[me]))return keluar();
[syncEv,sinkron,terapkanHak,render,segar,ttRender,rSet,rTtk].forEach(function(f){try{f()}catch(e){}})}
setInterval(function(){kirim();terap()},700);
["click","change"].forEach(function(e){document.addEventListener(e,function(){setTimeout(kirim,30)})});
function dengar(path,fn){var r=db.ref(path);refs.push(r);return new Promise(function(ok,no){r.on("value",function(s){fn(s.val()||{});tunggu=true;ok()},no)})}
function mulai(uid){refs=[];return db.ref("akun/"+uid).once("value").then(function(s){var a=s.val();if(!a||!a.on)throw 0;
var P=[dengar("sipetir/d",function(v){S.d=v}),dengar("sipetir/x",function(v){S.x=v}),dengar("akun",function(v){S.a=v})];
if(a.u==="admin")P.push(dengar("sipetir/log",function(v){LOGA=Object.keys(v).map(function(k){return v[k]}).slice(-3000)}));
return Promise.all(P).then(function(){ME=Object.assign({uid:uid,p:"*"},a);siap=true;tunggu=true;document.querySelectorAll("dialog[open]").forEach(function(d){d.close()});terap();fin(ME);st.style.display="block";catat("Masuk aplikasi")})})}
masuk=function(){var u=$i("lu").value.trim().toLowerCase(),p=$i("lp").value;if(!u||!p)return;pesan("Menghubungkan...");
au.setPersistence("session").then(function(){return au.signInWithEmailAndPassword(surel(u),p)}).then(function(c){return mulai(c.user.uid)}).then(function(){pesan("")}).catch(function(){au.signOut();pesan("Username atau kata sandi salah, akun nonaktif, atau tidak ada internet.")})};
$i("lb").onclick=masuk;
/* lupa kata sandi: hanya untuk admin */
var lupa=document.createElement("button");lupa.type="button";lupa.id="lupa";lupa.textContent="Lupa kata sandi admin?";
lupa.style.cssText="display:none;width:100%;margin-top:8px;background:none;border:0;text-decoration:underline;cursor:pointer;color:inherit";
$i("lb").parentNode.appendChild(lupa);
var adm=function(){return $i("lu").value.trim().toLowerCase()==="admin"};
$i("lu").addEventListener("input",function(){lupa.style.display=adm()?"block":"none"});
lupa.onclick=function(){if(!adm())return;pesan("Mengirim...");au.sendPasswordResetEmail(EMAIL_ADMIN).then(function(){pesan("Tautan ganti kata sandi dikirim ke email admin. Periksa Inbox dan Spam.")}).catch(function(){pesan("Gagal mengirim. Periksa internet lalu coba lagi.")})};
keluar=function(){kirim();siap=false;refs.forEach(function(r){r.off()});au.signOut().then(function(){location.reload()})};if($i("sbL"))$i("sbL").onclick=keluar;
isi=function(){return SAVED};
catat=function(a){if(siap&&ME&&ME.u!=="viewer")R.child("log").push({w:new Date().toISOString(),n:ME.n,r:ME.u,a:a})};
/* akun dibuat di Firebase Authentication */
$i("us").onclick=function(){if(!ME||ME.u!=="admin")return;var n=$i("un").value.trim(),id=$i("uu").value.trim().toLowerCase(),p=$i("up").value,E=$i("ue1"),o=EU;
if(!n||!/^[a-z0-9._-]+$/.test(id)){E.textContent="Isi nama dan username (huruf kecil, angka, titik, strip).";return}
if(o&&o.id!==id){E.textContent="Username tidak dapat diubah. Buat akun baru.";return}
if((!o||p)&&p.length<8){E.textContent="Kata sandi minimal 8 karakter.";return}
if(o&&p&&o.uid!==ME.uid){E.textContent="Kata sandi pengguna lain diganti lewat Firebase Console (lihat panduan).";return}
var isian={id:id,n:n,u:$i("ur").value,ev:$i("ue").value==="1",on:$i("uo").value==="1"};
var selesai=function(){catat((o?"Mengubah":"Menambah")+" akun "+n);$i("dlgu").close();tunggu=true};
var gagal=function(e){E.textContent="Gagal: "+e.message};
if(o){(p?au.currentUser.updatePassword(p):Promise.resolve()).then(function(){Object.assign(o,isian);kirim();selesai()}).catch(gagal);return}
var k=firebase.apps.filter(function(a){return a.name==="buat"})[0]||firebase.initializeApp(C,"buat");
k.auth().setPersistence("none").then(function(){return k.auth().createUserWithEmailAndPassword(surel(id),p)}).then(function(c){return db.ref("akun/"+c.user.uid).set(isian).then(function(){return k.auth().signOut()})}).then(selesai).catch(gagal)};
/* backup dan pemulihan */
$i("sbk").onclick=function(){if(!ME||ME.u!=="admin")return;Promise.all([R.once("value"),db.ref("akun").once("value")]).then(function(v){saveF("sipetir-backup-"+today()+".json",JSON.stringify({sipetir:v[0].val(),akun:v[1].val()}))})};
var PB=null,tb=$i("pulih");$i("pulihf").accept=".json,.html";
tb.onclick=function(){if(!ME||ME.u!=="admin")return;if(!PB){$i("pulihf").value="";$i("pulihf").click();return}var v=PB;PB=null;siap=false;R.set(v).then(function(){alert("Data dipulihkan. Silakan masuk kembali.");keluar()}).catch(function(e){siap=true;alert("Gagal: "+e.message)})};
$i("pulihf").onchange=function(){var f=this.files[0];if(!f)return;f.text().then(function(t){var v;
if(/\.json$/i.test(f.name)){v=JSON.parse(t).sipetir;if(!v||!v.d)throw 0}else{var o=bacaBackup(t);v={d:{},x:{libur:JSON.stringify(o.l),tt:JSON.stringify(o.k||TTK),hak:JSON.stringify(o.hv>=6?o.h:HAK),tema:JSON.stringify(o.th||{}),tgx:JSON.stringify(o.tx||[])}};
o.d.forEach(function(d,i){d._o=i+1;v.d[kunci(d.id)]=JSON.stringify(d)})}
PB=v;tb.textContent="Klik lagi: ganti data ("+Object.keys(v.d).length+" permohonan)"}).catch(function(){PB=null;alert("File ini bukan backup SIPETIR yang valid.")})};
})();
