{
const V=VORTEX,$=i=>document.getElementById(i);
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const vals={entrada:V.entrada,anio:V.anualidad.anio,anual:V.anualidad.precio,mes:V.mensualidad,pases:V.anualidad.pases};
document.querySelectorAll('[data-v]').forEach(e=>e.textContent=vals[e.dataset.v]);
document.querySelectorAll('[data-contacto]').forEach(a=>{
  a.href=V.whatsapp?`https://wa.me/${V.whatsapp}?text=${encodeURIComponent(V.mensaje)}`:`https://ig.me/m/${V.instagram}`;
  if(!a.dataset.contacto)a.textContent='Escríbenos por '+(V.whatsapp?'WhatsApp':'Instagram');
});
$('mapa').href=V.mapa;
if(V.direccion){$('dir').textContent=V.direccion;$('pdir').remove()}
for(const a of V.abierto)$('abi').append(el('dt','',a.dias),el('dd','num',a.horas));
for(let i=0;i<V.anualidad.pases;i++)$('pas').append(el('i'));

const hoy=new Intl.DateTimeFormat('es-MX',{weekday:'long',timeZone:'America/Mexico_City'}).format(new Date()).toLowerCase();
const h12=h=>{const[a,b]=h.split(':');return`${a%12||12}:${b} ${a<12?'a':'p'}.\u00a0m.`};
const clases=[...new Set(Object.values(V.horario).flat().map(c=>c.clase))].sort((a,b)=>a.localeCompare(b,'es'));
let sel='';
const pinta=()=>{
  const s=$('sem');s.replaceChildren();s.classList.toggle('pocos',!!sel);let ir;
  for(const[d,cs]of Object.entries(V.horario)){
    const ver=cs.filter(c=>!sel||c.clase===sel);if(!ver.length)continue;
    const D=el('div','dia'),H=el('h3','',d);
    if(d.toLowerCase()===hoy){H.append(el('span','hoy','Hoy'));ir=D}
    D.append(H);
    for(const c of ver){const r=el('div','cl'+(c.hora>='12:00'?' t':''));const t=el('time','',h12(c.hora));t.dateTime=c.hora;r.append(t,el('b','',c.clase));if(c.nota)r.append(el('small','',c.nota));D.append(r)}
    s.append(D);
  }
  s.scrollLeft=ir&&!sel?ir.offsetLeft-s.firstChild.offsetLeft:0;
  for(const b of $('fil').children)b.setAttribute('aria-pressed',b.dataset.c===sel);
};
for(const c of['',...clases]){const b=el('button','',c||'Todas');b.type='button';b.dataset.c=c;b.addEventListener('click',()=>{sel=c;pinta()});$('fil').append(b)}
pinta();
}
