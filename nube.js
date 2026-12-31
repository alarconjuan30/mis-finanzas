// Conecta la app con Firebase y ofrece la misma interfaz que usa la página: use('db'), use('user'), use('downloads').
(()=>{
const V='https://www.gstatic.com/firebasejs/12.6.0/firebase-';
if('serviceWorker'in navigator&&location.protocol!=='file:')addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
const descarga={save:async({filename,data})=>{const a=document.createElement('a'),u=URL.createObjectURL(new Blob(['\ufeff'+data],{type:'text/csv;charset=utf-8'}));a.href=u;a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),5000)}};
let puerta=null;
function entrada(alEntrar){if(puerta)return;puerta=document.createElement('div');puerta.id='puerta';
 puerta.innerHTML='<div><img src="icono-192.png" alt="" width="88" height="88"><h1>Mis finanzas</h1><button type="button" class="go">Entrar con Google</button><p role="status"></p></div>';
 const st=document.createElement('style');st.textContent='#puerta{position:fixed;inset:0;z-index:99;display:grid;place-items:center;padding:24px;background:var(--bg);text-align:center}#puerta img{border-radius:22px}#puerta h1{margin:18px 0 24px}#puerta p{min-height:3em;max-width:34ch;margin:16px auto 0}';
 puerta.append(st);document.body.append(puerta);const b=puerta.querySelector('button'),p=puerta.querySelector('p');
 b.onclick=async()=>{b.disabled=true;p.textContent='';try{await alEntrar()}catch(e){p.textContent=e?.code==='auth/popup-closed-by-user'||e?.code==='auth/cancelled-popup-request'?'Cerraste la ventana antes de terminar.':e?.code==='auth/popup-blocked'?'El navegador bloqueó la ventana. Permite ventanas emergentes e inténtalo otra vez.':'No se pudo entrar. Revisa tu conexión e inténtalo otra vez.'}b.disabled=false}}
const lista=(async()=>{if(!window.FIREBASE)return null;
 const[A,U,F]=await Promise.all(['app','auth','firestore'].map(m=>import(V+m+'.js')));
 const app=A.initializeApp(window.FIREBASE),auth=U.getAuth(app);
 const db=F.initializeFirestore(app,{localCache:F.persistentLocalCache({tabManager:F.persistentMultipleTabManager()})});
 const usuario=await new Promise(r=>{const no=U.onAuthStateChanged(auth,u=>{if(u){no();puerta?.remove();puerta=null;r(u)}else entrada(()=>U.signInWithPopup(auth,new U.GoogleAuthProvider()))})});
 U.onAuthStateChanged(auth,u=>{if(!u||u.uid!==usuario.uid)location.reload()});
 const s=document.getElementById('salir');if(s){s.hidden=false;s.onclick=async()=>{await U.signOut(auth);try{await F.terminate(db);await F.clearIndexedDbPersistence(db)}catch{}location.reload()}}
 // Sin conexión, Firestore guarda el cambio en el equipo y lo envía después: no se espera la respuesta más de 4 s.
 const pronto=p=>{p.catch(()=>{});return Promise.race([p,new Promise(r=>setTimeout(r,navigator.onLine?4000:0))])};
 return{user:{id:async()=>usuario.uid},db:{
  doc:r=>({set:v=>pronto(F.setDoc(F.doc(db,r),v)),delete:()=>pronto(F.deleteDoc(F.doc(db,r)))}),
  collection:r=>({onSnapshot:(ok,mal)=>F.onSnapshot(F.collection(db,r),{includeMetadataChanges:true},ok,mal)})}}})().catch(()=>null);
window.claude={use:async n=>n==='downloads'?descarga:(await lista)?.[n]};
})();
