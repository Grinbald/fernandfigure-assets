const W=window; W.ffKey=localStorage.getItem('ffKey9');
W.ffSleep=ms=>new Promise(r=>setTimeout(r,ms));
W.ffWait=async(fn,ms=15000)=>{const t=Date.now();while(Date.now()-t<ms){let v;try{v=fn();}catch(e){v=null;} if(v) return v; await ffSleep(250);} return null;};
W.ffSet=(el,v)=>{const w=el.ownerDocument.defaultView;const proto=el.tagName==='TEXTAREA'?w.HTMLTextAreaElement.prototype:w.HTMLInputElement.prototype;Object.getOwnPropertyDescriptor(proto,'value').set.call(el,v);for(const t of ['input','change','blur']) el.dispatchEvent(new w.Event(t,{bubbles:true}));};
W.ffGet=async(n)=>{const r=await fetch('https://raw.githubusercontent.com/Grinbald/fernandfigure-assets/4cfa7722a6c2982e1b368015092c5ac1cef7a775/v9/'+n+'.bin',{cache:'no-store'}); if(!r.ok) throw new Error('HTTP '+r.status+' '+n);
 const buf=new Uint8Array(await r.arrayBuffer()); const key=await crypto.subtle.importKey('raw',Uint8Array.from(atob(W.ffKey),c=>c.charCodeAt(0)),'AES-GCM',false,['decrypt']);
 const pt=new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv:buf.slice(0,12)},key,buf.slice(12))); const hl=new DataView(pt.buffer).getUint32(0); const hdr=JSON.parse(new TextDecoder().decode(pt.slice(4,4+hl)));
 let o=4+hl; return hdr.map(h=>{const f=new File([pt.slice(o,o+h.size)],h.name,{type:h.type}); o+=h.size; return f;});};
W.ffInject=(inp,files)=>{const w=inp.ownerDocument.defaultView;const dt=new w.DataTransfer();files.forEach(f=>dt.items.add(new w.File([f],f.name,{type:f.type})));inp.files=dt.files;inp.dispatchEvent(new w.Event('change',{bubbles:true}));};
W.ffBtns=(D)=>[...D.querySelectorAll('button')];
W.ffPhotoCount=(D)=>{const g=D.querySelector('div.le-media-grid__item')?.parentElement?.parentElement; return [...D.querySelectorAll('div.le-media-grid__item')].filter(d=>d.querySelector('img')&&!d.querySelector('video')&&!d.closest('[role=dialog]')).length;};
W.ffUpdate=async(D,key)=>{
 const R={key,log:[]};
 const L=ffData.find(x=>x.key===key); if(!L) throw new Error('no data '+key);
 const files=await ffGet(key); const imgs=files.filter(f=>f.type==='image/jpeg'), digi=files.filter(f=>f.type!=='image/jpeg');
 if(!await ffWait(()=>D.querySelector('#listing-title-input')&&D.querySelector('#field-listingImages input[type=file]'),30000)) throw new Error('editor not loaded');
 await ffSleep(1500);
 // open media dialog by clicking first photo
 const first=[...D.querySelectorAll('div.le-media-grid__item')].find(d=>d.querySelector('img')&&!d.querySelector('video'));
 if(first){ (first.querySelector('button')||first).click(); await ffSleep(900);
  const dlg=()=>[...D.querySelectorAll('[role=dialog],.wt-overlay')].find(d=>d.offsetParent&&/Photo and video/.test(d.innerText));
  if(!await ffWait(dlg,5000)) throw new Error('no media dialog');
  for(let k=0;k<25;k++){ const d=dlg(); if(!d) break;
   const im=[...d.querySelectorAll('button.le-media-grid__item')].filter(b=>b.querySelector('img')&&!b.querySelector('video')); if(!im.length) break;
   const n=im.length; im[0].click(); await ffSleep(450);
   const tb=[...d.querySelectorAll('button')].filter(b=>b.offsetParent&&b.className.includes('wt-btn--tertiary')&&!b.innerText.trim()&&!b.getAttribute('aria-label'));
   const trash=tb.pop(); if(!trash) throw new Error('no trash'); trash.click(); await ffSleep(450);
   const conf=await ffWait(()=>ffBtns(D).find(b=>b.offsetParent&&b.innerText.trim()==='Delete photo'),2000); if(conf) conf.click();
   const ok=await ffWait(()=>{const dd=dlg(); if(!dd) return 'closed'; return [...dd.querySelectorAll('button.le-media-grid__item')].filter(b=>b.querySelector('img')&&!b.querySelector('video')).length<n;},6000);
   if(!ok) throw new Error('photo not deleted'); if(ok==='closed') break; }
  const done=ffBtns(D).find(b=>b.offsetParent&&b.innerText.trim()==='Done'); if(done){done.click(); await ffSleep(600);} }
 R.log.push('del '+ffPhotoCount(D));
 if(ffPhotoCount(D)!==0) throw new Error('photos left '+ffPhotoCount(D));
 ffInject(D.querySelector('input[name=listing-media-upload]')||D.querySelector('#field-listingImages input[type=file]'),imgs);
 await ffWait(()=>ffPhotoCount(D)>=imgs.length,60000);
 await ffWait(()=>!/Uploading/i.test(D.body.innerText),60000); await ffSleep(2000);
 R.photos=ffPhotoCount(D); if(R.photos!==imgs.length) throw new Error('photos '+R.photos+'/'+imgs.length);
 // digital files
 for(let k=0;k<12;k++){ const b=ffBtns(D).find(b=>(b.getAttribute('aria-label')||'')==='Remove'); if(!b) break; b.click(); await ffSleep(500);}
 if(ffBtns(D).find(b=>(b.getAttribute('aria-label')||'')==='Remove')) throw new Error('old files left');
 const dig=D.querySelector('#field-digitalFiles input[type=file]'); if(!dig) throw new Error('no digital input');
 ffInject(dig,digi);
 const fn=()=>ffBtns(D).filter(b=>(b.getAttribute('aria-label')||'')==='Remove').map(b=>{let p=b;for(let i=0;i<3;i++)p=p.parentElement;return p.innerText.replace(/\s+/g,' ').trim();});
 await ffWait(()=>fn().length===digi.length&&!/Uploading/i.test(D.body.innerText),60000); await ffSleep(1500);
 R.files=fn(); if(R.files.length!==digi.length) throw new Error('files '+R.files.join(','));
 // text
 ffSet(D.querySelector('#listing-title-input'),L.title); ffSet(D.querySelector('#listing-description-textarea'),L.description);
 for(let k=0;k<20;k++){const b=ffBtns(D).find(b=>/^Delete tag /.test(b.getAttribute('aria-label')||'')); if(!b) break; b.click(); await ffSleep(150);}
 const ti=D.querySelector('#listing-tags-input');
 for(const t of L.tags){ ti.focus(); ffSet(ti,t); await ffSleep(120);
  const add=ffBtns(D).find(b=>b.offsetParent&&b.innerText.trim()==='Add'&&b.parentElement.parentElement.contains(ti));
  if(add) add.click(); else ti.dispatchEvent(new (D.defaultView.KeyboardEvent)('keydown',{key:'Enter',code:'Enter',keyCode:13,bubbles:true}));
  await ffSleep(250);}
 R.tags=ffBtns(D).filter(b=>/^Delete tag /.test(b.getAttribute('aria-label')||'')).map(b=>b.getAttribute('aria-label').slice(11));
 if(R.tags.length!==L.tags.length||!L.tags.every(t=>R.tags.includes(t))) throw new Error('tags '+R.tags.join(','));
 if(D.querySelector('#listing-title-input').value!==L.title) throw new Error('title mismatch');
 const pub=ffBtns(D).find(b=>b.offsetParent&&b.innerText.trim()==='Publish changes'); if(!pub) throw new Error('no publish');
 pub.click(); R.st='published'; return R;
};
'lib ok';
