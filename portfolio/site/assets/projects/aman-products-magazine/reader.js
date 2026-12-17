import { bindBackdropClose } from '../../../js/dialog-controls.js?v=fd29b45445d3';
(async () => {
  'use strict';
  document.documentElement.classList.toggle('embedded-reader', window.self !== window.top);
  const preview = new URLSearchParams(location.search).get('preview')==='1';
  const endpoint = new URL('../../../data/content.json', import.meta.url);
  if(preview)endpoint.searchParams.set('preview','1');
  const response = await fetch(endpoint, {cache:'no-store'});
  if (!response.ok) throw new Error('Magazine data unavailable');
  const content = await response.json();
  const project = content.categories.flatMap(category=>category.projects).find(project=>project.id==='aman-products-magazine' && (preview || project.visible!==false && !project.archived));
  if (!project?.magazine) throw new Error('Magazine unavailable');
  const rootURL = new URL('../../../', import.meta.url);
  const source = value => new URL(value.replace(/^\.\.\//,''),rootURL).href;
  const manifest = {pages:project.galleryImages.map((src,index)=>({src:source(src),thumb:source(project.magazine.thumbnails[index]),width:2480,height:3508,caption:project.magazine.captions[index]})),sections:project.magazine.sections};
  const $ = id => document.getElementById(id);
  const icons = {grid:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',zoom:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5M10.5 8v5M8 10.5h5"/>',expand:'<path d="M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5"/>',close:'<path d="m6 6 12 12M18 6 6 18"/>',left:'<path d="m15 5-7 7 7 7"/>',right:'<path d="m9 5 7 7-7 7"/>',plus:'<path d="M12 5v14M5 12h14"/>',minus:'<path d="M5 12h14"/>'};
  document.querySelectorAll('[data-icon]').forEach(el => {el.innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">${icons[el.dataset.icon]}</svg>`;});
  const pages=manifest.pages, last=pages.length-1;
  const book=$('book'), frame=$('reader-frame');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  pages.forEach((page,i) => {
    const sheet=document.createElement('div'); sheet.className='page'; sheet.dataset.page=String(i+1); sheet.setAttribute('aria-label',page.caption);
    if(i===0||i===last) sheet.dataset.density='hard';
    const face=document.createElement('div');face.className='page-face';
    const img=new Image();img.src=page.src;img.alt=page.caption;img.width=page.width;img.height=page.height;img.draggable=false;img.decoding='async';img.loading=i<4?'eager':'lazy';
    face.append(img);sheet.append(face);book.append(sheet);
  });
  const engine=new St.PageFlip(book,{width:450,height:3508/2480*450,size:'stretch',minWidth:310,maxWidth:590,minHeight:100,maxHeight:900,showCover:true,usePortrait:true,autoSize:false,drawShadow:true,maxShadowOpacity:.32,flippingTime:reduced.matches?1:720,useMouseEvents:false,showPageCorners:false,mobileScrollSupport:true,clickEventForward:false});
  reduced.addEventListener('change',()=>{engine.getSettings().flippingTime=reduced.matches?1:720;});
  let current=0, orientation='landscape', desired=0, turning=false, resizeTimer;
  const indexDialog=$('index-dialog'), zoomDialog=$('zoom-dialog');
  const indexButtons=[];
  const visiblePages=() => orientation==='portrait'||current===0||current===last?[current]:[current,Math.min(current+1,last)];
  function refresh() {
    current=engine.getCurrentPageIndex();orientation=engine.getOrientation();
    const visible=visiblePages();
    book.style.setProperty('--cover-offset',`${orientation==='landscape'?(current===0?engine.getBoundsRect().pageWidth/2:current===last?-engine.getBoundsRect().pageWidth/2:0):0}px`);
    book.querySelectorAll('.page-face img').forEach((img,i)=>{img.loading=Math.abs(i-current)<4?'eager':'lazy';});
    $('previous').disabled=current===0; $('next').disabled=visible.includes(last);
    $('page-number').value=String(current+1);
    $('page-status').textContent=current===0?'الغلاف الأمامي':current===last?'الصفحة الختامية':visible.length===1?`صفحة ${current+1} من ${pages.length}`:`صفحتان ${current+1} – ${visible[1]+1} من ${pages.length}`;
    $('progress').style.width=`${100*(visible[visible.length-1])/(last)}%`;
    indexButtons.forEach((el,i)=>{if(visible.includes(i))el.setAttribute('aria-current','page');else el.removeAttribute('aria-current');});
    book.dataset.current=String(current+1);book.dataset.orientation=orientation;
    $('open-zoom').setAttribute('aria-label',`تكبير صفحة ${current+1}`);
  }
  function navigate(delta){
    if(turning||zoomDialog.open||indexDialog.open)return;
    const visible=visiblePages();if(delta>0&&visible.includes(last)||delta<0&&current===0)return;
    if(reduced.matches)delta>0?engine.turnToNextPage():engine.turnToPrevPage();
    else delta>0?engine.flipNext('bottom'):engine.flipPrev('bottom');
  }
  function jump(index){
    const target=Math.max(0,Math.min(last,Math.trunc(index)));
    if(!Number.isFinite(target)||turning)return;
    desired=target;engine.turnToPage(target);refresh();
  }
  engine.on('flip',()=>{desired=engine.getCurrentPageIndex();refresh();});
  engine.on('changeState',event=>{turning=event.data!=='read';book.dataset.state=event.data;});
  engine.on('changeOrientation',()=>{orientation=engine.getOrientation();refresh();});
  function jumpFromHash(){const match=location.hash.match(/^#page=(\d+)$/);if(match)jump(Number(match[1])-1);}
  window.addEventListener('hashchange',jumpFromHash);
  engine.on('init',()=>{refresh();jumpFromHash();$('book-loading').hidden=true;});
  engine.loadFromHTML(book.querySelectorAll('.page'));
  $('next').addEventListener('click',()=>navigate(1));$('previous').addEventListener('click',()=>navigate(-1));
  $('page-number').addEventListener('change',event=>jump(Number(event.target.value)-1));
  $('page-number').addEventListener('keydown',event=>{if(event.key==='Enter'){jump(Number(event.target.value)-1);event.target.blur();}});
  $('fullscreen').addEventListener('click',async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else if(frame.requestFullscreen)await frame.requestFullscreen();}catch{ $('gesture-help').textContent='ملء الشاشة غير متاح في هذا المتصفح. يمكنك الاستمرار في القراءة هنا.'; }});
  if(!frame.requestFullscreen)$('fullscreen').hidden=true;
  document.addEventListener('fullscreenchange',()=>{setTimeout(()=>engine.update(),80);$('fullscreen').setAttribute('aria-label',document.fullscreenElement?'إنهاء ملء الشاشة':'ملء الشاشة');});
  // Keep RTL paper physics coherent: only the engine space is mirrored; artwork is mirrored back.
  // Convert physical pointer coordinates into the engine's LTR coordinate system.
  let gesture=null;
  const point=event=>{const rect=engine.getUI().getDistElement().getBoundingClientRect();return{x:rect.width-(event.clientX-rect.left),y:event.clientY-rect.top};};
  book.addEventListener('pointerdown',event=>{
    if(!event.isPrimary||event.button!==0||turning||zoomDialog.open||indexDialog.open)return;
    gesture={id:event.pointerId,x:event.clientX,y:event.clientY,start:point(event),drag:false,time:performance.now()};
  });
  book.addEventListener('pointermove',event=>{
    if(!gesture||event.pointerId!==gesture.id)return;
    const dx=event.clientX-gesture.x,dy=event.clientY-gesture.y;
    if(!gesture.drag&&Math.abs(dy)>14&&Math.abs(dy)>Math.abs(dx)){gesture=null;return;}
    if(!gesture.drag&&Math.abs(dx)>9&&Math.abs(dx)>Math.abs(dy)*1.15){
      if(orientation==='portrait'){
        const forward=dx>0;
        if(forward&&current===last||!forward&&current===0){gesture=null;return;}
        const bounds=engine.getBoundsRect();gesture.trajectory={forward,left:bounds.left,width:bounds.pageWidth};
        const edge={x:bounds.left+(forward?bounds.pageWidth*2-1:1),y:gesture.start.y};
        engine.startUserTouch(edge);engine.getFlipController().start(edge);
      }else engine.startUserTouch(gesture.start);
      gesture.drag=true;book.setPointerCapture(event.pointerId);
    }
    if(gesture.drag){if(event.cancelable)event.preventDefault();const position=point(event);if(gesture.trajectory){const t=gesture.trajectory;position.x=t.forward?t.left+2*t.width-Math.abs(dx):t.left+Math.abs(dx);}engine.userMove(position,true);}
  });
  function stopGesture(event,cancelled=false){
    if(!gesture||event.pointerId!==gesture.id)return;
    const g=gesture;gesture=null;
    if(g.drag){
      const dx=event.clientX-g.x;
      const controller=engine.getFlipController(),calculation=controller.getCalculation();
      if(!calculation){engine.userStop(point(event),true);controller.setState('read');}
      else if(cancelled){engine.userStop(point(event),true);controller.animateFlippingTo(calculation.getPosition(),{x:engine.getBoundsRect().pageWidth,y:calculation.getCorner()==='top'?0:engine.getBoundsRect().height},false);}
      else if(Math.abs(dx)>Math.max(35,engine.getBoundsRect().pageWidth*.15)&&((calculation.getDirection()===0&&dx>0)||(calculation.getDirection()===1&&dx<0))){engine.userStop(point(event),true);controller.animateFlippingTo(calculation.getPosition(),{x:-engine.getBoundsRect().pageWidth,y:calculation.getCorner()==='top'?0:engine.getBoundsRect().height},true);}
      else engine.userStop(point(event));
    } else if(!cancelled&&Math.abs(event.clientX-g.x)<9&&Math.abs(event.clientY-g.y)<9){
      const rect=book.getBoundingClientRect();navigate(event.clientX<rect.left+rect.width/2?1:-1);
    }
    if(book.hasPointerCapture(event.pointerId))book.releasePointerCapture(event.pointerId);
  }
  book.addEventListener('pointerup',event=>stopGesture(event));book.addEventListener('pointercancel',event=>stopGesture(event,true));
  window.addEventListener('resize',()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(()=>{engine.update();refresh();if(zoomDialog.open)layoutZoom(true);},180);});
  // Shared portfolio backdrop rule: both ends of a primary pointer click must be outside.
  [indexDialog,zoomDialog].forEach(dialog=>{bindBackdropClose(dialog);dialog.addEventListener('close',()=>{if(document.fullscreenElement===frame)engine.update();});});
  document.querySelectorAll('[data-close]').forEach(button=>button.addEventListener('click',()=>$(button.dataset.close).close()));
  $('open-index').addEventListener('click',()=>{indexDialog.showModal();indexButtons[current]?.scrollIntoView({block:'nearest'});});
  pages.forEach((page,i)=>{
    const button=document.createElement('button');button.setAttribute('aria-label',page.caption);const img=new Image();img.src=page.thumb;img.alt='';img.width=180;img.height=255;img.loading='lazy';
    const number=document.createElement('span');number.textContent=i===0?'الغلاف':i===last?'الصفحة الختامية':`صفحة ${i+1}`;
    const caption=document.createElement('small');caption.textContent=page.caption.split(' — ')[0];button.append(img,number,caption);button.addEventListener('click',()=>{indexDialog.close();jump(i);});$('index-grid').append(button);indexButtons.push(button);
  });
  // Actual scalable page canvas, with scrolling/panning and a stable zoom anchor.
  const viewport=$('zoom-viewport'),paper=$('zoom-paper'),zoomImage=$('zoom-image');
  let zoomPage=0,scale=1,baseW=0,baseH=0,drawW=0,drawH=0,offsetX=0,offsetY=0;
  const pointers=new Map();let pan=null,pinch=null;
  function layoutZoom(reset=false,anchor=null,nextScale=scale){
    const w=viewport.clientWidth,h=viewport.clientHeight;if(!w||!h)return;
    const ax=anchor?.x??w/2,ay=anchor?.y??h/2;
    const u=drawW?(viewport.scrollLeft+ax-offsetX)/drawW:.5,v=drawH?(viewport.scrollTop+ay-offsetY)/drawH:.5;
    const fit=Math.min((w-16)/pages[zoomPage].width,(h-16)/pages[zoomPage].height);
    baseW=pages[zoomPage].width*fit;baseH=pages[zoomPage].height*fit;
    scale=Math.max(1,Math.min(5,reset?1:nextScale));drawW=baseW*scale;drawH=baseH*scale;
    const pw=Math.max(w,drawW+16),ph=Math.max(h,drawH+16);offsetX=(pw-drawW)/2;offsetY=(ph-drawH)/2;
    paper.style.width=`${pw}px`;paper.style.height=`${ph}px`;
    Object.assign(zoomImage.style,{width:`${drawW}px`,height:`${drawH}px`,left:`${offsetX}px`,top:`${offsetY}px`});
    viewport.scrollLeft=reset?0:u*drawW+offsetX-ax;viewport.scrollTop=reset?0:v*drawH+offsetY-ay;
    $('zoom-level').value=`${Math.round(scale*100)}%`;$('zoom-out').disabled=scale<=1.001;$('zoom-in').disabled=scale>=4.999;
    zoomDialog.dataset.scale=String(scale);
  }
  function showZoomPage(index){zoomPage=Math.max(0,Math.min(last,index));zoomImage.src=pages[zoomPage].src;zoomImage.alt=pages[zoomPage].caption;$('zoom-caption').textContent=pages[zoomPage].caption;$('zoom-previous').disabled=zoomPage===0;$('zoom-next').disabled=zoomPage===last;pointers.clear();pan=null;pinch=null;layoutZoom(true);}
  $('open-zoom').addEventListener('click',()=>{zoomDialog.showModal();showZoomPage(current);});
  $('zoom-previous').addEventListener('click',()=>showZoomPage(zoomPage-1));$('zoom-next').addEventListener('click',()=>showZoomPage(zoomPage+1));
  $('zoom-in').addEventListener('click',()=>layoutZoom(false,null,scale*1.4));$('zoom-out').addEventListener('click',()=>layoutZoom(false,null,scale/1.4));$('zoom-fit').addEventListener('click',()=>layoutZoom(true));
  viewport.addEventListener('dblclick',event=>{const r=viewport.getBoundingClientRect();layoutZoom(false,{x:event.clientX-r.left,y:event.clientY-r.top},scale>1?1:2.5);});
  viewport.addEventListener('wheel',event=>{if(event.ctrlKey||event.metaKey){event.preventDefault();const r=viewport.getBoundingClientRect();layoutZoom(false,{x:event.clientX-r.left,y:event.clientY-r.top},scale*Math.exp(-event.deltaY*.006));}},{passive:false});
  const distance=()=>{const p=[...pointers.values()];return Math.hypot(p[1].x-p[0].x,p[1].y-p[0].y);};
  viewport.addEventListener('pointerdown',event=>{if(event.button!==0)return;event.preventDefault();viewport.setPointerCapture(event.pointerId);pointers.set(event.pointerId,{x:event.clientX,y:event.clientY});viewport.classList.add('dragging');if(pointers.size===1)pan={x:event.clientX,y:event.clientY,left:viewport.scrollLeft,top:viewport.scrollTop};if(pointers.size===2){pinch={distance:distance(),scale};pan=null;}});
  viewport.addEventListener('pointermove',event=>{if(!pointers.has(event.pointerId))return;event.preventDefault();pointers.set(event.pointerId,{x:event.clientX,y:event.clientY});if(pointers.size>=2&&pinch){const ps=[...pointers.values()],r=viewport.getBoundingClientRect();layoutZoom(false,{x:(ps[0].x+ps[1].x)/2-r.left,y:(ps[0].y+ps[1].y)/2-r.top},pinch.scale*distance()/pinch.distance);}else if(pan){viewport.scrollLeft=pan.left-(event.clientX-pan.x);viewport.scrollTop=pan.top-(event.clientY-pan.y);}});
  function releasePointer(event){pointers.delete(event.pointerId);if(viewport.hasPointerCapture(event.pointerId))viewport.releasePointerCapture(event.pointerId);pinch=null;if(pointers.size===1){const p=[...pointers.values()][0];pan={x:p.x,y:p.y,left:viewport.scrollLeft,top:viewport.scrollTop};}else{pan=null;viewport.classList.remove('dragging');}}
  viewport.addEventListener('pointerup',releasePointer);viewport.addEventListener('pointercancel',releasePointer);
  zoomDialog.addEventListener('close',()=>{pointers.clear();pan=null;pinch=null;viewport.classList.remove('dragging');});
  document.addEventListener('keydown',event=>{
    if(event.altKey||event.ctrlKey||event.metaKey||['INPUT','TEXTAREA','SELECT'].includes(event.target.tagName))return;
    if(indexDialog.open)return;
    if(zoomDialog.open){if(event.key==='ArrowLeft'){event.preventDefault();showZoomPage(zoomPage+1);}if(event.key==='ArrowRight'){event.preventDefault();showZoomPage(zoomPage-1);}if(event.key==='+'||event.key==='='){event.preventDefault();layoutZoom(false,null,scale*1.4);}if(event.key==='-'){event.preventDefault();layoutZoom(false,null,scale/1.4);}return;}
    if(event.key==='ArrowLeft'){event.preventDefault();navigate(1);}if(event.key==='ArrowRight'){event.preventDefault();navigate(-1);}if(event.key==='Home'){event.preventDefault();jump(0);}if(event.key==='End'){event.preventDefault();jump(last);}
  });
})().catch(error => {
  console.error(error);
  const loading=document.getElementById('book-loading');
  loading.hidden=false;loading.style.pointerEvents='auto';loading.setAttribute('role','alert');
  const text=document.createElement('p');text.textContent='تعذّر فتح المجلة. أعد المحاولة أو ارجع إلى معرض الصفحات الأصلية.';
  const retry=document.createElement('button');retry.textContent='أعد المحاولة';retry.addEventListener('click',()=>location.reload());
  loading.replaceChildren(text,retry);
});
