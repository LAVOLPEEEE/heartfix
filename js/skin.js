/* heartfix sketch skin: gives every card / small button the same look as the main .sk buttons —
   a wobbly ink outline (SVG filter #wobB) and a hatched offset shadow — without touching their own markup or states */
(function(){
  var SEL=['#ch-01 .c1-diag','#ch-04 .c4-card','#ch-04 .c4-fin','#ch-04 .c4-more','#ch-04 .c4-pop','#ch-04 .c4-tag','#ch-04 .c4tab',
    '#ch-05 .c5-day','#ch-05 .c5-end','#ch-05 .c5-note','#ch-05 .c5-intro','#ch-06 .c6-cap','#ch-06 .c6-slot','#ch-06 .c6-intro','#ch-06 .c6-stamp','#ch-06 .cl-tag','#ch-06 .cl-panel','#ch-06 .c6-prog>i.cl','#ch-06 .c6-printer .c6-slot',
    '#ch-07 .c7-ctrl>button','#ch-08 .c9-chat','#ch-08 .c9-chips button','#ch-08 .c9-m.me','#ch-08 .c9-m.op','#ch-09 .c11-plaque',
    '#ch-10 .c10-add','#ch-10 .c10-go','#ch-10 .c10-step','#ch-10 .c10-sum','.hf-cart-go','.hf-ci','.hf-toast','.ld-msg',
    '.sh-add','.sh-back','.sh-card','.sh-chat','.sh-banner','#ch-00 .hf-bar','#ch-02 .c2-bktag','#ch-02 .bk-x','#ch-05 .c5-ticks button','#ch-04 .c4-dots button','#ch-09 .c11-map button'].join(',');
  function skin(el){
    if(el.querySelector(':scope>.skx-bd'))return;
    var cs=getComputedStyle(el);
    var bw=parseFloat(cs.borderTopWidth)||0;
    if(!el.hasAttribute('data-skx'))el.setAttribute('data-skx',cs.position==='static'?'r':'1');
    if(cs.overflow==='hidden'){el.style.overflow='clip';el.style.overflowClipMargin='16px';}
    var big=el.offsetHeight>110||el.offsetWidth>360;var dx=big?8:5,dy=big?9:6;
    var sh=document.createElement('i');sh.className='skx-sh';sh.setAttribute('aria-hidden','true');
    sh.style.cssText='inset:-'+bw+'px;translate:'+dx+'px '+dy+'px;clip-path:polygon(calc(100% - '+dx+'px) 0,100% 0,100% 100%,0 100%,0 calc(100% - '+dy+'px),calc(100% - '+dx+'px) calc(100% - '+dy+'px))';
    var bd=document.createElement('i');bd.className='skx-bd';bd.setAttribute('aria-hidden','true');bd.style.inset='-'+bw+'px';
    el.appendChild(sh);el.appendChild(bd);
  }
  var queued=false;
  function scan(){queued=false;var list=document.querySelectorAll(SEL);for(var i=0;i<list.length;i++)skin(list[i]);}
  function q(){if(!queued){queued=true;requestAnimationFrame(scan);}}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',q);else q();
  new MutationObserver(q).observe(document.body,{childList:true,subtree:true});
  window.addEventListener('load',q);
})();
