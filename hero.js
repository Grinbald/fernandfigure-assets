window.ffSleep=ms=>new Promise(r=>setTimeout(r,ms));
window.ffWait = async (fn, ms=15000) => { const t=Date.now(); while(Date.now()-t<ms){ const v=fn(); if(v) return v; await ffSleep(200);} return null; };
window.ffThumbs = () => [...document.querySelectorAll('div.le-media-grid__item')].filter(d=>d.querySelector('img') && !d.closest('[role=dialog],.wt-overlay'));
window.ffHero = async (id, key, n) => {
  const R = {id, key, st:'running'}; window.ffHR = R;
  try {
    // build files: new hero + images 02..08 from encrypted blob
    const blob = await ffGet(n);
    const imgs = blob.filter(f=>f.type==='image/jpeg').sort((a,b)=>a.name.localeCompare(b.name));
    const hb = await (await fetch('https://raw.githubusercontent.com/Grinbald/fernandfigure-assets/3e78b02f226b33bb5543f7d0be68e08dd2df0ed3/hero/'+key+'-01.jpg')).blob();
    const files = [new File([hb], key+'-01.jpg', {type:'image/jpeg'})].concat(imgs.filter(f=>!/-01\.jpg$/.test(f.name)));
    R.files = files.map(f=>f.name.slice(-6)).join(',');
    if (files.length !== 8) throw new Error('files '+files.length);
    await ffWait(()=>ffThumbs().length===8, 15000);
    let start = ffThumbs().length; R.before = start;
    // delete all photos via modal
    ffThumbs()[0].querySelector('button').click(); await ffSleep(900);
    for (let i=0;i<start;i++){
      const tb=[...document.querySelectorAll('button')].filter(b=>b.offsetParent && b.className.includes('wt-btn--tertiary') && !b.innerText.trim() && !b.getAttribute('aria-label'));
      const trash = tb.find(b=>b.previousElementSibling && /Alt text/.test(b.previousElementSibling.innerText)) || tb.pop();
      if(!trash) throw new Error('no trash at '+i);
      trash.click(); await ffSleep(500);
      const conf = await ffWait(()=>[...document.querySelectorAll('button')].find(b=>b.offsetParent && b.innerText.trim()==='Delete photo'), 3000);
      if (conf) { conf.click(); await ffSleep(700); }
      if (ffThumbs().length > start-1-i) await ffWait(()=>ffThumbs().length <= start-1-i, 4000);
    }
    const done=[...document.querySelectorAll('button')].find(b=>b.offsetParent && b.innerText.trim()==='Done'); if(done){done.click(); await ffSleep(600);}
    R.afterDelete = ffThumbs().length;
    if (R.afterDelete !== 0) throw new Error('left '+R.afterDelete);
    const inp = document.querySelector('input[type=file][accept*="image/jpeg"]') || document.querySelector('input[type=file]');
    const dt=new DataTransfer(); files.forEach(f=>dt.items.add(f)); inp.files=dt.files; inp.dispatchEvent(new Event('change',{bubbles:true}));
    await ffWait(()=>ffThumbs().length===8, 30000);
    await ffWait(()=>!/Uploading|uploading/.test(document.body.innerText), 30000);
    await ffSleep(1500);
    R.after = ffThumbs().length;
    if (R.after !== 8) throw new Error('after '+R.after);
    const pub=[...document.querySelectorAll('button')].find(b=>b.offsetParent && b.innerText.trim()==='Publish changes');
    pub.click();
    const ok = await ffWait(()=>/successfully/i.test(document.body.innerText) || /tools\/listings/.test(location.href), 20000);
    R.st = ok ? 'saved' : 'NOT SAVED';
  } catch(e) { R.st = 'ERROR '+e.message; }
};
'ok'
