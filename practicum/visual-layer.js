/* Shared local visual states. Drawing is symbolic; the scenario text sets facts. */
(() => {
  'use strict';
  const NS='http://www.w3.org/2000/svg';
  const shapes={
    observe:'M2 12s3.7-6 10-6 10 6 10 6-3.7 6-10 6S2 12 2 12Zm10-2.8a2.8 2.8 0 1 1 0 5.6 2.8 2.8 0 0 1 0-5.6Z',
    talk:'M5 4h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-7l-6 4v-4H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Zm2 5h10m-10 4h6',
    listen:'M9 18c0 2.5 5 3 5.9-.5.7-2.9 4.1-3.6 4.1-8A6.5 6.5 0 0 0 6 9m3 1a3 3 0 0 1 6 0c0 2-2 3-3 4m-3-3.5v1',
    space:'M9 5H5v4m10-4h4v4M5 15v4h4m10-4v4h-4M10 10h4v4h-4',
    phone:'M7 3h10v18H7zM10 17h4m-3-11h2',
    route:'M3 19h5l8-14h5m-4-3 4 3-3 4',
    privacy:'M4 4h16M5 6v13m4-13v13m6-13v13m4-13v13M4 20h16',
    pause:'M9 6v12m6-12v12',
    check:'M5 12l4 4 10-9',
    clean:'M12 22s7-4 7-11V5l-7-2-7 2v6c0 7 7 11 7 11Z',
    contact:'M5 12h14m-5-5 5 5-5 5M6 6v12',
    clock:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm0 4v5l3 2',
    breath:'M3 9h4l3-4 4 13 3-6h4',
    uneven:'M3 16h3l2-5 1 5h4l2-9 3 9h3',
    regular:'M3 14h2l2-5 2 5h2l2-5 2 5h2l2-5 2 5',
    aed:'M4 5h16v14H4zm9 2-4 6h4l-2 4 5-6h-4z',
    handoff:'M3 8h14m-3-3 3 3-3 3m7 5H7m3-3-3 3 3 3',
    pulse:'M3 13h4l2-8 4 14 3-6h5',
    flow:'M12 3s-5 6.5-5 10a5 5 0 0 0 10 0c0-3.5-5-10-5-10Zm-2 11c0 1 .7 1.8 1.7 2',
    wrap:'M5 6h14v12H5zm4 0v12m6-12v12',
    warm:'M4 17h16m-13-4c1-1 1-2 0-3s-1-2 0-3m5 6c1-1 1-2 0-3s-1-2 0-3m5 6c1-1 1-2 0-3s-1-2 0-3',
    bag:'M4 7h16v13H4zm5 0V4h6v3m-3 4v5m-2.5-2.5h5',
    write:'M4 4h11m-11 5h8m-8 5h5m9-6 3 3-8 8-4 1 1-4z',
    choice:'M5 6h14M5 12h14M5 18h10',
    move:'M7 7h11m-4-4 4 4-4 4m3 6H6m4-4-4 4 4 4'
  };
  function symbol(name) {
    const svg=document.createElementNS(NS,'svg'), p=document.createElementNS(NS,'path');
    svg.setAttribute('viewBox','0 0 24 24');
    svg.setAttribute('aria-hidden','true');
    svg.setAttribute('focusable','false');
    svg.setAttribute('fill','none');
    svg.setAttribute('stroke','currentColor');
    svg.setAttribute('stroke-width','1.65');
    svg.setAttribute('stroke-linecap','round');
    svg.setAttribute('stroke-linejoin','round');
    p.setAttribute('d',shapes[name]||shapes.choice);svg.append(p);
    return svg;
  }
  function decorate(button,name) {
    const slot=button.querySelector('.letter');
    if(!slot)return;
    slot.classList.add('state-action-icon');
    slot.replaceChildren(symbol(name));
  }
  function mount({panel,image,base}) {
    const band=document.createElement('div'), inset=document.createElement('span'), name=document.createElement('span');
    const schematic=document.createElement('div');
    schematic.className='state-schematic';
    schematic.setAttribute('aria-hidden','true');
    schematic.hidden=true;
    panel.append(schematic);
    band.className='state-band';
    band.setAttribute('role','group');
    band.setAttribute('aria-label','Ознака в сцені');
    inset.className='state-icon';
    name.className='state-label';
    band.append(inset,name);
    panel.after(band);
    panel.classList.add('state-panel');
    panel.parentElement.classList.add('with-state-layer');
    image.setAttribute('alt','');
    image.setAttribute('aria-hidden','true');
    let requested='', icon='', current='';
    const assets=window.VMP_VISUAL_ASSETS||{};
    function setImage(path, active=path){
      const img=new Image();
      img.onload=()=>{
        if(requested!==active)return;
        image.onload=null;image.onerror=null;
        image.src=img.src;image.hidden=false;
      };
      img.onerror=()=>{
        if(requested!==active)return;
        if(path!==base) setImage(base,active);
        else image.hidden=true;
      };
      img.src=assets[path]||path;
    }

    function update({art,icon:next='observe',label,tone='neutral',graphic}={}){
      schematic.hidden=!graphic;
      if(graphic && schematic.dataset.icon!==graphic){
        schematic.dataset.icon=graphic;
        const caption=document.createElement('span');
        caption.textContent=graphic==='aed'?'Умовний індикатор АЗД':'Умовне позначення ритму дихання';
        schematic.replaceChildren(symbol(graphic),caption);
      }
      const path=art||base;
      panel.dataset.frame=path.split('/').pop().replace(/\.[^.]+$/,'');
      band.dataset.tone=tone;
      band.hidden=!label;
      if(resolvedLabel(label)!==current){current=resolvedLabel(label);name.textContent=current;}
      if(icon!==next){icon=next;inset.replaceChildren(symbol(next));}
      if(requested!==path){requested=path;image.hidden=true;setImage(path);}
    }
    function resolvedLabel(label){return label||'';}
    return update;
  }
  window.VMPVisual={symbol,decorate,mount};
})();
