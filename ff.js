window.ffSleep=ms=>new Promise(r=>setTimeout(r,ms));
window.ffSet = (el, v) => { const proto = el.tagName==='TEXTAREA'?HTMLTextAreaElement.prototype:HTMLInputElement.prototype; Object.getOwnPropertyDescriptor(proto,'value').set.call(el,v); el.dispatchEvent(new Event('input',{bubbles:true})); el.dispatchEvent(new Event('change',{bubbles:true})); el.dispatchEvent(new Event('blur',{bubbles:true})); };
window.ffGet = async (n) => {
  const r = await fetch('https://raw.githubusercontent.com/Grinbald/fernandfigure-assets/main/'+n+'.bin', {cache:'no-store'});
  if (!r.ok) throw new Error('HTTP '+r.status+' '+n);
  const buf = new Uint8Array(await r.arrayBuffer());
  const key = await crypto.subtle.importKey('raw', Uint8Array.from(atob(window.ffKey), c => c.charCodeAt(0)), 'AES-GCM', false, ['decrypt']);
  const pt = new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM', iv: buf.slice(0,12)}, key, buf.slice(12)));
  const hl = new DataView(pt.buffer).getUint32(0); const hdr = JSON.parse(new TextDecoder().decode(pt.slice(4,4+hl)));
  let o = 4+hl; return hdr.map(h => { const f = new File([pt.slice(o,o+h.size)], h.name, {type:h.type}); o += h.size; return f; });
};
window.ffCat = k => ({social_media:'Social Media Templates'})[k] ||
  (['canada_tracker','etsy_profit','reseller','small_biz','etsy_books','invoice','rental','mileage','cash_flow','order_tracker','expense_report'].includes(k)?'Bookkeeping Templates':
  ['paycheck_budget','debt_payoff','sinking_funds','annual_budget','finance_bundle','net_worth','fire','savings_challenge','subscription_tracker','split_expenses','dividend','mortgage','house_hunting'].includes(k)?'Personal Finance Templates':'Planner Templates');
window.ffInject = (inp, files) => { const dt=new DataTransfer(); files.forEach(f=>dt.items.add(f)); inp.files=dt.files; inp.dispatchEvent(new Event('change',{bubbles:true})); };
window.ffWait = async (fn, ms=15000) => { const t=Date.now(); while(Date.now()-t<ms){ const v=fn(); if(v) return v; await ffSleep(250);} return null; };
window.ffFill = async (i) => {
  const log=[];
  if(!window.ffData){ const f=(await ffGet('data'))[0]; window.ffData=JSON.parse(await f.text()); }
  const L=ffData[i-1]; log.push(L.n);
  const files=await ffGet(L.n);
  const photoIn=await ffWait(()=>document.querySelector('input[type=file]'));
  ffInject(photoIn, files.filter(f=>f.type==='image/jpeg'));
  // category
  const c=await ffWait(()=>document.querySelector('#listing-editor_category-search-typeahead'));
  const cat=ffCat(L.key); c.focus(); ffSet(c,cat);
  const opt=await ffWait(()=>[...document.querySelectorAll('[role=option]')].find(o=>o.innerText.trim().startsWith(cat)));
  if(!opt) return log.concat('NO CATEGORY OPTION');
  opt.click(); await ffSleep(800); log.push('cat '+c.value);
  // type digital
  const tb=await ffWait(()=>[...document.querySelectorAll('button')].find(b=>(b.getAttribute('aria-label')||b.innerText).includes('What type of item')|| (b.labels&&b.labels[0]&&b.labels[0].innerText.includes('What type of item'))));
  if(tb){ tb.click(); await ffSleep(400); const d=await ffWait(()=>[...document.querySelectorAll('[role=option],[role=menuitemradio],li')].find(o=>o.innerText.trim()==='Digital'),4000); if(d){d.click(); await ffSleep(800);} }
  await ffWait(()=>document.querySelector('input[type=file][accept*="image/jpeg"]'),20000);
  const dig=await ffWait(()=>[...document.querySelectorAll('input[type=file]')].find(x=>!x.accept && x.closest('*')&& !x.closest('[id*=media]')),8000);
  if(!dig) return log.concat('NO DIGITAL INPUT');
  log.push('type ok');
  ffSet(document.querySelector('#listing-title-input'), L.t);
  ffSet(document.querySelector('#listing-description-textarea'), L.d);
  ffInject(dig, files.filter(f=>f.type!=='image/jpeg'));
  const ti=document.querySelector('#listing-tags-input'); const btn=[...document.querySelectorAll('button')].find(b=>b.innerText.trim()==='Add');
  for (const t of L.tags) { ffSet(ti,t); await ffSleep(150); btn.click(); await ffSleep(200); }
  const R=[...document.querySelectorAll('input[type=radio]')]; const pick=s=>{const r=R.find(e=>e.labels[0]&&e.labels[0].innerText.trim().startsWith(s)); if(r){r.click(); return r.checked;} return false;};
  log.push([pick('I did'),pick('A finished product'),pick('With an AI generator')].join(','));
  ffSet(document.querySelector('#listing-price-input'), String(L.cad)); ffSet(document.querySelector('#listing-quantity-input'),'999');
  await ffWait(()=>document.querySelectorAll('img').length>0,1000);
  log.push('price '+L.cad, 'files '+files.map(f=>f.name).filter(n=>!n.endsWith('.jpg')).join('+'));
  return log;
};
window.ffCheck = () => ({title:document.querySelector('#listing-title-input').value.length, desc:document.querySelector('#listing-description-textarea').value.length, cat:document.querySelector('#listing-editor_category-search-typeahead').value, price:document.querySelector('#listing-price-input').value, tags:(document.body.innerText.match(/All 13 used|\d+ left/)||[''])[0], digital:[...document.body.innerText.matchAll(/(\S+\.(xlsx|pdf|zip))\s+[\d.]+ kb/g)].map(m=>m[1]), uploading:/Uploading|uploading/.test(document.body.innerText)});
'ok'
window.ffRun = async (I) => {
  window.ffR = {i:I, st:'running'};
  try {
    const log = await ffFill(I); await ffSleep(1000); await ffWait(()=>!ffCheck().uploading, 30000);
    const c = ffCheck();
    const ok = c.title>20 && c.desc>500 && c.tags==='All 13 used' && c.digital.length>=1 && c.price && !c.uploading;
    ffR.log = log.join(' / '); ffR.c = c;
    if (!ok) { ffR.st = 'CHECK FAILED'; return; }
    [...document.querySelectorAll('button')].find(b=>b.innerText.trim()==='Save as draft').click();
    const s = await ffWait(()=>/successfully/i.test(document.body.innerText), 20000);
    ffR.st = s ? 'saved' : 'NOT SAVED';
    try { localStorage.setItem('ffLast', JSON.stringify(ffR)); } catch(e) {}
    if (s) setTimeout(()=>location.href='https://www.etsy.com/your/shops/me/listing-editor/create', 500);
  } catch (e) { ffR.st = 'ERROR ' + e.message; }
};
window.ffPoll = async (ms=38000) => { await ffWait(()=>ffR.st!=='running', ms); return ffR.st==='saved' ? [ffR.i, 'saved', ffR.log.split(' / ')[1]] : ffR; };
