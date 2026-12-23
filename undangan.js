'use strict';
// Isi hanya dengan data yang sudah dikonfirmasi oleh pengantin.
const acara = {
  akad: '2027-06-20T08:00:00+07:00',
  whatsapp: '', // nomor penerima dengan kode negara, tanpa tanda +
  busana: '', siaran: '', video: '', instagram: ['', ''],
  wishlist: [] // contoh format item: {nama: '...', url: 'https://...'}
};
const one = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const tamu = new URLSearchParams(location.search).get('to')?.trim().slice(0,100);
if (one('.open-letter')) {
  if (tamu) {
    one('.envelope-guest').textContent = tamu;
    one('.open-letter').search = new URLSearchParams({to:tamu});
  }
} else {
  initInvitation();
}
function initInvitation() {
  const digits = all('.timer b');
  function countdown() {
    const t = Math.max(0, Math.floor((Date.parse(acara.akad)-Date.now())/1000));
    [Math.floor(t/86400),Math.floor(t/3600)%24,Math.floor(t/60)%60,t%60]
      .forEach((v,i)=>digits[i].textContent=String(v).padStart(2,'0'));
    if(t) setTimeout(countdown,1000);
  }
  countdown();

  const audio = one('audio'), play = one('.iringan button');
  audio.hidden = true;
  play.hidden = false;
  function updatePlayer() {
    play.textContent = audio.paused ? '▶' : 'Ⅱ';
    play.setAttribute('aria-label',audio.paused?'Putar gamelan':'Jeda gamelan');
  }
  audio.onplay = audio.onpause = updatePlayer;
  play.onclick = () => audio.paused ? audio.play().catch(()=>{play.textContent='!';play.title='Audio tidak tersedia'}) : audio.pause();

  const links=all('.nav-item');
  const sections=links.map(link=>document.getElementById(link.hash.slice(1)));
  function syncNav(){
    let current=0;
    sections.forEach((s,i)=>{if(s.getBoundingClientRect().top<innerHeight*.4) current=i});
    links.forEach((link,i)=>{
      if(i===current) link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    });
  }
  addEventListener('scroll',syncNav,{passive:true});
  addEventListener('resize',syncNav);
  syncNav();
  if('IntersectionObserver' in window){
    const reveal=new IntersectionObserver(entries=>entries.forEach(entry=>{
      if(entry.isIntersecting){
        entry.target.classList.add('enter');
        reveal.unobserve(entry.target);
      }
    }),{threshold:.06});
    all('.section-title,.lead,.ayat,.person-card,.event-card,.story-card,.gallery-item,.gift-card,.gift-delivery,.wish-form,.penutup-nama').forEach(el=>reveal.observe(el));
  }
  all('.gift-copy').forEach(detail=>{
    const summary=detail.querySelector('summary'), label=summary.textContent;
    const field=detail.querySelector('input,textarea');
    summary.onclick=async ev=>{
      if(detail.open)return;
      ev.preventDefault();
      try{
        await navigator.clipboard.writeText(field.value);
        summary.textContent='✓ Tersalin';
        setTimeout(()=>summary.textContent=label,1800);
      }catch{
        detail.open=true;
        field.select();
      }
    };
  });
  const photos=all('.album-view');
  all('.foto-utuh').forEach(link=>{
    const photo=photos.find(el=>el.querySelector('img').src===link.href);
    if(photo?.showPopover) link.onclick=e=>{e.preventDefault();photo.showPopover()};
  });
  document.addEventListener('keydown',e=>{
    const i=photos.findIndex(el=>el.matches(':popover-open'));
    if(i>=0 && ['ArrowRight','ArrowLeft'].includes(e.key)){
      photos[(i+photos.length+(e.key==='ArrowRight'?1:-1))%photos.length].showPopover();
    }
  });
  const form=one('.wish-form'), f=form.elements;
  if(tamu) f.asma.value=tamu;
  f.rawuh.onchange=()=>{
    const absent=f.rawuh.selectedIndex===3;
    f.cacah.selectedIndex=absent?5:0;
    f.cacah.options[5].disabled=!absent;
    for(let i=0;i<5;i++) f.cacah.options[i].disabled=absent;
  };
  f.rawuh.onchange();
  const status=form.querySelector('output');
  if (!location.hostname.endsWith('.netlify.app') || acara.whatsapp) {
  form.querySelector('button').textContent='Kirim melalui WhatsApp ↗';
  if(!acara.whatsapp)status.textContent='Pilih kontak pengantin di WhatsApp untuk mengirim konfirmasi.';
  form.onsubmit=e=>{
    e.preventDefault();
    const message=['Konfirmasi Pawiwahan Sekar & Bagas',f.asma.value.trim(),f.rawuh.value,f.cacah.value,f.pangestu.value.trim()].join('\n');
    window.open('https://wa.me/'+acara.whatsapp+'?text='+encodeURIComponent(message),'_blank','noopener');
    status.textContent='Selesaikan pengiriman di WhatsApp.';
  };
  }
  function addLink(container,label,url){
    if(!url?.startsWith('https://'))return;
    const link=document.createElement('a');
    Object.assign(link,{textContent:label,href:url,target:'_blank',rel:'noopener',className:'btn-outline'});
    container.append(link);
  }
  if(acara.busana){
    const p=document.createElement('p');
    p.textContent='Tata Busana · '+acara.busana;
    one('#acara').append(p);
  }
  addLink(one('#acara'),'Siaran Langsung',acara.siaran);
  addLink(one('#galeri'),'Video Pawiwahan',acara.video);
  all('.person-card figcaption').forEach((el,i)=>addLink(el,'Instagram',acara.instagram[i]));
  if(acara.wishlist.length){
    const list=document.createElement('details'),summary=document.createElement('summary');
    summary.textContent='Wishlist Kado · '+acara.wishlist.length;
    list.append(summary);
    acara.wishlist.forEach(item=>addLink(list,item.nama,item.url));
    one('#kado').append(list);
  }
}

