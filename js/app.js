/* ChemMOL · Aplicación: navegación, práctica, retos, laboratorio, avance y salida. */
'use strict';
const $ = (q, r=document) => r.querySelector(q), $$ = (q, r=document) => [...r.querySelectorAll(q)];
const vista = $('#vista'), capa = $('#capa');
const IC = {
  atras:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
  sig:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg>',
  son:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z" fill="currentColor"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/></svg>',
  mudo:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z" fill="currentColor"/><path d="M16 9.5l5 5M21 9.5l-5 5"/></svg>',
  sal:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 4H5v16h5M14 8l4 4-4 4M18 12H9.5"/></svg>',
  av:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M4 13h4v7H4zM10 8h4v12h-4zM16 4h4v16h-4z"/></svg>',
  info:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 11v5.5M12 7.5v.01"/></svg>'
};
/* ---------- Datos guardados en el teléfono ---------- */
const VACIO = () => ({v:1, son:true, nombre:'', pts:0, voz:true, racha:0, mejor:0, lec:{}, retos:{}, mis:{}, med:{}, ac:{masa:[0,0],part:[0,0],gas:[0,0],dos:[0,0]}, est:[0,0], rec:[], cfg:{g:'mixto',n:1}, txt:{}});
let D = VACIO();
try { const g = JSON.parse(localStorage.getItem('chemmol')); if (g && g.v === 1) D = Object.assign(D, g); } catch(e){}
const guarda = () => { try { localStorage.setItem('chemmol', JSON.stringify(D)); } catch(e){} };
Sonido.activo = D.son;
const esc = t => t.replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

const MED = {
  lec1:['Primera lección','Termina una lección'], lecT:['Mapa completo','Termina las siete lecciones'], r5:['Racha de 5','Cinco aciertos seguidos al primer intento'], r10:['Racha de 10','Diez aciertos seguidos al primer intento'],
  perf:['Ronda perfecta','Todo al primer intento'], av:['Nivel avanzado','Termina una ronda avanzada'], est:['Buen ojo','Veinte estimaciones acertadas'], crit:['Mente crítica','Diez retos resueltos'], lab:['Experimentador','Cumple todas las misiones']
};
function medalla(k){ if (D.med[k]) return; D.med[k] = 1; guarda(); setTimeout(() => { aviso(`Nueva medalla: ${MED[k][0]}`, true); Sonido.toca('logro'); confeti(); }, 700); }
let tAv; function aviso(t, l){ clearTimeout(tAv); $('#aviso').innerHTML = `<div class="${l?'l':''}">${t}</div>`; tAv = setTimeout(() => $('#aviso').innerHTML = '', 3000); }
function confeti(){
  if (REDUCE) return; const c = document.createElement('canvas'); c.className = 'conf'; $('#app').append(c); const W = c.width = c.clientWidth, H = c.height = c.clientHeight, x = c.getContext('2d');
  const f = ['H2O','CO2','O2','NH3','CH4'], P = Array.from({length:38}, () => ({x:W/2+(Math.random()-.5)*70, y:H*.42, a:(Math.random()-.5)*9, b:-Math.random()*11-3, f:az(f), g:Math.random()*6, r:4+Math.random()*4})); let n = 0;
  (function L(){ x.clearRect(0,0,W,H); for (const p of P){ p.x+=p.a; p.y+=p.b; p.b+=.32; p.g+=.08; for (const [e,a,b] of GEO[p.f]){ x.beginPath(); x.arc(p.x+(a*Math.cos(p.g)-b*Math.sin(p.g))*p.r, p.y+(a*Math.sin(p.g)+b*Math.cos(p.g))*p.r, CPK[e][1]*p.r, 0, 6.3); x.fillStyle=CPK[e][0]; x.fill(); x.strokeStyle='#22123A55'; x.stroke(); } } ++n < 110 ? requestAnimationFrame(L) : c.remove(); })();
}

/* ---------- Explicación hablada ---------- */
const IC_VOZ = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z" fill="currentColor"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/></svg>', IC_ALTO = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="2"/></svg>';
const barraVoz = () => `<div class="voz"><button class="vz" type="button"></button><label><input type="checkbox" class="va" ${D.voz?'checked':''}> Explicar siempre con voz</label></div>`;
function explica(pasos){
  const b = $('.vz'), pinta = a => { if (b.isConnected) b.innerHTML = a ? IC_ALTO + 'Detener' : IC_VOZ + 'Escuchar la explicación'; };
  Voz.para(); Voz.alCambiar = pinta; pinta(false);
  b.onclick = () => Voz.activa ? Voz.para() : Voz.di(pasos);
  $('.va').onchange = e => { D.voz = e.target.checked; guarda(); if (!D.voz) Voz.para(); };
  if (D.voz && D.son) Voz.di(pasos, 750);
}
/* ---------- Navegación ---------- */
let limpia = null, atras = null, vigia = null;
function monta(html, volver){
  Voz.alCambiar = null; Voz.para();
  if (limpia){ limpia(); limpia = null; } cierra(true); teclado = null; $$('.conf').forEach(c => c.remove()); vista.innerHTML = nb(html); atras = volver || null;
  const c = $('.cuerpo'); if (c) c.scrollTop = 0; vista.focus({preventScroll:true});
  const v = $('[data-atras]'); if (v) v.onclick = regresa;
  vigila();
}
function regresa(){ Sonido.toca('volver'); if (!capa.hidden) return cierra(); (atras || inicio)(); }
/* El botón Atrás de Android vuelve a la pantalla anterior sin llenar el historial, para que «Salir» pueda cerrar la app. */
function vigila(){ if (!('CloseWatcher' in window)) return; const hace = !capa.hidden || atras; if (hace && !vigia){ try { vigia = new CloseWatcher(); vigia.onclose = () => { vigia = null; regresa(); vigila(); }; } catch(e){ vigia = null; } } else if (!hace && vigia){ const w = vigia; vigia = null; w.onclose = null; w.destroy(); } }
const cab = (t, ex='') => `<header class="cab"><button class="bt" data-atras aria-label="Volver">${IC.atras}</button><h2>${t}</h2>${ex}</header>`;
const btSon = () => `<button class="bt" data-son aria-label="${D.son?'Silenciar':'Activar sonido'}">${D.son?IC.son:IC.mudo}</button>`;
let foco;
function hoja(t, html){ foco = document.activeElement; capa.innerHTML = `<div class="hoja" role="dialog" aria-modal="true" aria-label="${t}"><div class="hc"><h3>${t}</h3><button class="x" data-x aria-label="Cerrar">×</button></div>${nb(html)}</div>`; capa.hidden = false; vista.inert = true; $('[data-x]').onclick = () => { Sonido.toca('volver'); cierra(); }; $('[data-x]').focus({preventScroll:true}); vigila(); return $('.hoja'); }
function cierra(m){ if (capa.hidden) return; capa.hidden = true; capa.innerHTML = ''; vista.inert = false; teclaHoja = null; if (!m){ if (foco && foco.isConnected) foco.focus({preventScroll:true}); vigila(); } }
capa.addEventListener('click', e => { if (e.target === capa) cierra(); });
document.addEventListener('click', e => { const b = e.target.closest('[data-son]'); if (!b) return; D.son = Sonido.activo = !D.son; guarda(); if (!D.son) Voz.para(); Sonido.toca('toque'); b.innerHTML = D.son ? IC.son : IC.mudo; b.setAttribute('aria-label', D.son ? 'Silenciar' : 'Activar sonido'); });
let teclado = null, teclaHoja = null;
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !('CloseWatcher' in window)) { if (!capa.hidden || atras) regresa(); return; } if (/INPUT|TEXTAREA/.test(e.target.tagName) || e.ctrlKey || e.metaKey || e.altKey) return; const f = teclaHoja || (capa.hidden && teclado); if (f && f(e.key)) e.preventDefault(); });

/* ---------- Inicio: un mol a escala ---------- */
const HER = ['Cu','H2O','C6H12O6','Au','NaCl','Fe','CuSO4·5H2O','Al']; let hi = 0, instala = null;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); instala = e; const b = $('#ins'); if (b) b.hidden = false; });
addEventListener('appinstalled', () => { instala = null; const b = $('#ins'); if (b) b.hidden = true; });
function inicio(){
  monta(`<div class="inicio"><div class="barra">${btSon()}<button class="bt" id="av" aria-label="Mi avance">${IC.av}</button><button class="bt" id="inf" aria-label="Créditos y referencias">${IC.info}</button><button class="bt" id="ins" ${instala?'':'hidden'}>Instalar</button><span class="sep"></span><button class="bt" id="salir">${IC.sal}Salir</button></div>
  <h1 class="marca"><span>Chem</span><b>MOL</b></h1>
  <div class="heroe" id="her"><div id="hb" style="display:contents"></div><button class="nav-s i" aria-label="Sustancia anterior">${IC.atras}</button><button class="nav-s d" aria-label="Sustancia siguiente">${IC.sig}</button><p class="leyenda" id="ley" aria-live="polite"></p></div>
  <nav class="menu"><button class="m1" data-v="tut">Tutorial<small>La idea, paso a paso</small></button><button class="m2" data-v="pra">Practicar<small>Problemas sin fin</small></button><button class="m3" data-v="ret">Piensa<small>Retos para razonar</small></button><button class="m4" data-v="lab">Laboratorio<small>Mueve y observa</small></button></nav>
  <p class="pie">Dr. Pedro González Beermann-Unachi</p></div>`);
  const K = 17.5; let lado = 0, masa = 0, para = null;
  const pinta = (a, m, col) => { $('#h-c').innerHTML = cubo(140, 175, a, col); $('#h-l').textContent = m.toFixed(m >= 100 ? 1 : 2) + ' g'; };
  $('#hb').innerHTML = balanza(() => '', '0.00 g', {alto:240, id:'h'});
  const ver = () => { const s = S(HER[hi]), a = ladoCm(s)*K, M = masaMolar(s.f), a0 = lado, m0 = masa; if (para) para(); para = anima(0, 1, 550, k => { if (!$('#h-c')) return; lado = a0+(a-a0)*k; masa = m0+(M-m0)*k; pinta(lado, masa, s.col); });
    $('#ley').innerHTML = `<b>1 mol de ${s.n}</b><small>6.022 × 10<sup>23</sup> ${s.p}: igual para todas las sustancias</small>`; };
  const mueve = d => { hi = (hi+d+HER.length)%HER.length; Sonido.toca('pesar'); ver(); };
  $('.nav-s.i').onclick = () => mueve(-1); $('.nav-s.d').onclick = () => mueve(1);
  let x0 = null; const h = $('#her'); h.onpointerdown = e => x0 = e.clientX; h.onpointerup = e => { if (x0 !== null && Math.abs(e.clientX-x0) > 45) mueve(e.clientX < x0 ? 1 : -1); x0 = null; }; h.style.touchAction = 'pan-y';
  ver(); limpia = () => para && para();
  const V = {tut:tutorial, pra:practica, ret:retos, lab:laboratorio}; $$('.menu button').forEach(b => b.onclick = () => { Sonido.toca('toque'); V[b.dataset.v](); });
  $('#av').onclick = () => { Sonido.toca('toque'); avance(); }; $('#inf').onclick = () => { Sonido.toca('toque'); info(); }; $('#salir').onclick = salir;
  $('#ins').onclick = async () => { if (!instala) return; instala.prompt(); await instala.userChoice; instala = null; const b = $('#ins'); if (b) b.hidden = true; };
}
/* ---------- Salir ---------- */
function salir(){
  Sonido.toca('toque');
  const h = hoja('¿Salir de ChemMOL?', `<p>Tu avance queda guardado en este dispositivo.</p><div class="dosb"><button class="sec" id="no">Seguir aquí</button><button class="pri" id="si">Salir</button></div>`);
  $('#no', h).className = 'sec'; $('#no', h).style.cssText = 'background:none;color:var(--perm);border-radius:26px'; $('#si', h).style.cssText = 'background:var(--azufre);color:var(--tinta);border-radius:26px';
  $('#no', h).onclick = () => cierra();
  $('#si', h).onclick = () => { Sonido.toca('adios'); guarda();
    monta(`<div class="adios"><h1 class="marca"><span>Chem</span><b>MOL</b></h1><p>Hasta pronto. Tu avance quedó guardado.</p><p id="cm" hidden>Este navegador no permite que la aplicación se cierre sola. Ciérrala desde las aplicaciones recientes o cierra la pestaña.</p><button class="pri" style="flex:none" id="ot" hidden>Volver a entrar</button></div>`);
    setTimeout(() => { Sonido.silencio(); window.close(); setTimeout(() => { if ($('#cm')){ $('#cm').hidden = $('#ot').hidden = false; $('#ot').onclick = () => { Sonido.toca('toque'); inicio(); }; } }, 350); }, 750); };
}
/* ---------- Tutorial ---------- */
function tutorial(){
  const h = LECCIONES.filter(l => D.lec[l.id]).length;
  monta(cab('Tutorial', btSon()) + `<div class="cuerpo"><h3>Siete lecciones, de los clavos a los gases</h3><p>${h ? `Llevas ${h} de ${LECCIONES.length}.` : 'Sigue el orden si es tu primera vez.'}</p><div>${LECCIONES.map((l,i) => `<button class="lec ${D.lec[l.id]?'ok':''}" data-i="${i}"><i>${D.lec[l.id]?'✓':i+1}</i><b>${l.t}</b><span>${l.d}</span></button>`).join('')}</div></div>`, inicio);
  $$('.lec').forEach(b => b.onclick = () => { Sonido.toca('toque'); leccion(+b.dataset.i, 0); });
}
function leccion(i, j){
  const L = LECCIONES[i], P = L.p[j], fin = j === L.p.length-1;
  monta(cab(L.t, btSon()) + `<div class="prog"><i style="width:${(j+1)/L.p.length*100}%"></i></div><div class="cuerpo"><h3>${P.t}</h3>${P.q ? `<p class="enun">${P.q.p}</p><div class="ops">${P.q.o.map((o,k) => `<button data-k="${k}">${o}</button>`).join('')}</div><div id="fb" aria-live="polite"></div>` : P.h}</div><footer class="pieb">${j ? '<button class="sec" id="an">Anterior</button>' : ''}<button class="pri" id="sg" ${P.q?'disabled':''}>${fin ? (LECCIONES[i+1] ? 'Siguiente lección' : 'Ir a practicar') : 'Continuar'}</button></footer>`, tutorial);
  if (P.m){ const f = P.m(vista); if (typeof f === 'function') limpia = f; }
  if (j) $('#an').onclick = () => { Sonido.toca('volver'); leccion(i, j-1); };
  $('#sg').onclick = () => { Sonido.toca('paso'); fin ? (LECCIONES[i+1] ? leccion(i+1, 0) : practica()) : leccion(i, j+1); };
  if (P.q) $$('.ops button').forEach(b => b.onclick = () => { const k = +b.dataset.k, ok = k === P.q.c;
    $$('.ops button').forEach((x,q) => { x.disabled = true; if (q === P.q.c) x.className = 'si'; else if (q === k) x.className = 'no'; });
    Sonido.toca(ok?'bien':'mal'); vibra(ok?30:[40,40,40]); $('#fb').innerHTML = `<div class="fb ${ok?'b':'m'}"><b class="t">${ok?'Correcto':'No es esa'}</b>${nb(P.q.e)}</div>${barraVoz()}`; $('#fb').scrollIntoView({block:'end',behavior:REDUCE?'auto':'smooth'}); explica([{h:(ok ? 'Correcto. ' : `No es esa. La respuesta correcta es: ${P.q.o[P.q.c]}. `) + P.q.e, el:$('#fb .fb')}]); $('#sg').disabled = false;
    if (!D.lec[L.id]){ D.lec[L.id] = 1; D.pts += 10; guarda(); medalla('lec1'); if (LECCIONES.every(l => D.lec[l.id])) medalla('lecT'); } });
}
/* ---------- Práctica ---------- */
function practica(){
  const c = D.cfg;
  monta(cab('Practicar', btSon()) + `<div class="cuerpo"><h4>¿Qué quieres practicar?</h4><div class="gr-op" id="g">${Object.keys(GRUPOS).map(k => `<button data-k="${k}" aria-pressed="${c.g===k}"><b>${GRUPOS[k].t}</b><span>${GRUPOS[k].d}</span></button>`).join('')}</div><h4>Nivel</h4><div class="gr-op" id="n">${[1,2,3].map(k => `<button data-k="${k}" aria-pressed="${c.n===k}"><b>${NIVELES[k].t}</b><span>${NIVELES[k].d}</span></button>`).join('')}</div></div><footer class="pieb"><button class="pri" id="em">Empezar ronda de 8</button></footer>`, inicio);
  const el = (id, f) => $$(`#${id} button`).forEach(b => b.onclick = () => { Sonido.toca('tecla'); $$(`#${id} button`).forEach(x => x.setAttribute('aria-pressed', x===b)); f(b.dataset.k); guarda(); });
  el('g', k => c.g = k); el('n', k => c.n = +k); $('#em').onclick = () => { Sonido.toca('toque'); ronda(new Ronda(c.g, c.n, 8, D.rec), {ok:0, pts:0, est:0, fallos:[]}); };
}
const muestraNum = (m, x) => m + (x === null ? '' : ` × 10<sup>${x.replace('-','−')}</sup>`);
function ronda(R, T){
  if (R.i >= R.total) return resultado(R, T);
  const p = R.siguiente(); D.rec = R.rec; guarda();
  let man = '', exp = null, intentos = 0, pistas = 0, est = null, cerrado = false;
  monta(cab(TIPOS[p.tipo].t, btSon()) + `<div class="prog"><i style="width:${(R.i-1)/R.total*100}%"></i></div><div class="cuerpo"><div class="meta"><span>Problema ${R.i} de ${R.total}</span><span>${T.pts} puntos</span></div><p class="prob">${p.texto}</p><p class="dato">${p.dato}</p><div id="ps"></div><div id="fb" aria-live="polite"></div></div><div class="muelle" id="mu"></div>`, () => {
    const h = hoja('¿Dejar la ronda?', `<p>Los puntos que ya ganaste se conservan.</p><button class="pri ancho" id="dj">Dejar la ronda</button>`); $('#dj', h).onclick = () => { Sonido.toca('volver'); practica(); }; });
  if (R.grupo === 'mixto') $('.cab h2').textContent = 'Practicar';
  const mu = $('#mu');
  mu.innerHTML = `<p class="pq">Antes de calcular: ${p.pred.q}</p><div class="dosb">${p.pred.o.map((o,i) => `<button data-e="${i}">${o}</button>`).join('')}</div>`;
  $$('[data-e]', mu).forEach(b => b.onclick = () => { est = +b.dataset.e; Sonido.toca('paso'); pad(); });
  function pad(){
    mu.innerHTML = `<div class="resp" id="rs"><span class="v" id="rv" aria-live="polite"></span><span class="u">${p.unidad}</span></div><div class="tira"><button id="pi">Pista</button><button id="ca">Calculadora</button><button id="ma">Masas atómicas</button><button id="so">Ver solución</button></div><div class="tec">${['7','8','9','<','4','5','6','E','1','2','3','±','.','0','OK'].map(k => `<button data-t="${k}" class="${k==='OK'?'ir':/[<E±]/.test(k)?'f':''}" ${k==='OK'?'style="grid-column:span 2"':''} ${k==='<'?'aria-label="Borrar"':k==='±'?'aria-label="Cambiar signo del exponente"':k==='E'?'aria-label="Por diez a la"':''}>${{'<':'⌫',E:'×10<sup>n</sup>',OK:'Comprobar'}[k]||k}</button>`).join('')}</div>`;
    $$('[data-t]', mu).forEach(b => b.onclick = () => tecla(b.dataset.t));
    $('#pi').onclick = pista; $('#so').onclick = () => { Sonido.toca('toque'); termina(false, true); };
    $('#ca').onclick = () => { Sonido.toca('toque'); calculadora(v => { let [m, e] = v.toExponential(3).split('e'); e = +e; if (e > 4 || e < -3){ man = m; exp = String(e); } else { man = String(+v.toPrecision(4)); exp = null; } pinta(); }); };
    $('#ma').onclick = () => { Sonido.toca('toque'); tablaMasas(Object.keys(composicion(p.s.f))); };
    teclado = k => { const m = {Backspace:'<',Enter:'OK',',':'.',e:'E','-':'±'}[k] || k; if (/^[\d.]$/.test(m) || ['<','OK','E','±'].includes(m)){ tecla(m); return true; } }; pinta(); vista.focus({preventScroll:true});
  }
  const pinta = () => { const v = $('#rv'); if (v) v.innerHTML = man ? muestraNum(man, exp) + (exp === '' || exp === '-' ? '<i class="cur"></i>' : '') : ''; };
  function tecla(k){
    if (cerrado) return; if (k !== 'OK') Sonido.toca('tecla');
    if (k === '<'){ if (exp !== null){ exp = exp.length ? exp.slice(0,-1) : null; } else man = man.slice(0,-1); }
    else if (k === 'E'){ if (exp === null && +man) exp = ''; else if (exp === null) aviso('Escribe primero el número, por ejemplo 6.022'); }
    else if (k === '±'){ if (exp !== null) exp = exp[0] === '-' ? exp.slice(1) : '-' + exp; else aviso('Primero toca ×10ⁿ: el signo es para el exponente'); }
    else if (k === '.'){ if (exp === null && !man.includes('.')) man = (man || '0') + '.'; }
    else if (k === 'OK') return comprueba();
    else if (exp !== null){ if (exp.replace('-','').length < 2) exp += k; } else if (man.length < 10) man = man === '0' ? k : man + k;
    pinta();
  }
  function pista(){ if (pistas >= p.pistas.length) return aviso('Ya viste todas las pistas. Revisa la solución si te hace falta.'); Sonido.toca('paso'); $('#ps').insertAdjacentHTML('beforeend', `<div class="fb i" style="margin-bottom:8px"><b class="t">Pista ${pistas+1}</b>${nb(p.pistas[pistas++])}</div>`); $('#ps').lastChild.scrollIntoView({block:'nearest',behavior:REDUCE?'auto':'smooth'}); }
  function comprueba(){
    const x = +man * Math.pow(10, +(exp || 0));
    if (!man || !(x > 0) || exp === '-'){ const r = $('#rs'); r.classList.remove('agita'); void r.offsetWidth; r.classList.add('agita'); aviso(exp === '-' ? 'Completa el exponente' : 'Escribe un número mayor que cero'); return; }
    intentos++; const r = evaluar(p, x);
    if (r.ok) return termina(true);
    Sonido.toca('mal'); vibra([40,40,40]); if (intentos === 1) T.fallos.push({t:TIPOS[p.tipo].t, m:r.m}); D.racha = 0; guarda();
    $('#fb').innerHTML = `<div class="fb m"><b class="t">Revisa: ${muestraNum(man, exp)} ${p.unidad}</b>${nb(r.m)}</div>${barraVoz()}`; $('#fb').scrollIntoView({block:'end',behavior:REDUCE?'auto':'smooth'}); explica([{h:'Revisa tu respuesta. ' + r.m, el:$('#fb .fb')}]); man = ''; exp = null; pinta();
    if (intentos >= 2) $('#so').style.background = 'var(--azufre)';
  }
  function termina(ok, rendido){
    cerrado = true; teclado = null; const g = TIPOS[p.tipo].g, primero = ok && intentos === 1, bE = est === p.pred.ok;
    D.ac[g][1]++; D.est[1]++; if (bE){ D.est[0]++; T.est++; } let pts = 0;
    if (ok){ pts = Math.max(2, (intentos === 1 ? 10 : intentos === 2 ? 6 : 3) - pistas*2) + (bE ? 2 : 0); if (primero){ D.ac[g][0]++; T.ok++; D.racha++; D.mejor = Math.max(D.mejor, D.racha); } T.pts += pts; D.pts += pts; Sonido.toca('bien'); vibra(35); }
    else { D.racha = 0; if (!intentos) T.fallos.push({t:TIPOS[p.tipo].t, m:'Viste la solución sin intentarlo.'}); }
    guarda(); if (D.racha >= 5) medalla('r5'); if (D.racha >= 10) medalla('r10'); if (D.est[0] >= 20) medalla('est');
    $('#ps').innerHTML = ''; $('#fb').innerHTML = `<div class="fb ${ok?'b':'i'}"><b class="t">${ok ? `Correcto, +${pts} puntos` : 'La respuesta es ' + num(p.resp) + ' ' + p.unidad}</b>${bE ? 'Tu estimación también acertó: ' : 'Tu estimación apuntaba al otro lado. Lo correcto era: '}${p.pred.o[p.pred.ok].replace(/^./, c => c.toLowerCase())}.</div>${barraVoz()}<h4 style="margin:16px 0 10px">Solución paso a paso</h4><ol class="pasos sol">${p.pasos.map((s,i) => `<li style="animation-delay:${.15+i*.3}s"><b>${s.t}</b><span>${nb(s.h)}</span></li>`).join('')}</ol><p class="ojo">${s1(p)}</p>`;
    mu.innerHTML = `<button class="pri ancho" id="sg">${R.i < R.total ? 'Siguiente problema' : 'Ver resultado'}</button>`; $('#sg').onclick = () => { Sonido.toca('paso'); ronda(R, T); }; $('#fb').scrollIntoView({block:'start',behavior:REDUCE?'auto':'smooth'}); teclado = k => k === 'Enter' && ($('#sg').click(), true); vista.focus({preventScroll:true});
    const li = $$('.sol li'), lado = p.pred.o[p.pred.ok].replace(/^./, c => c.toLowerCase());
    explica([{h:(ok ? 'Correcto. ' : `La respuesta es ${num(p.resp)} ${p.unidad}. `) + (bE ? 'Tu estimación también acertó. ' : `Tu estimación apuntaba al otro lado: lo correcto era ${lado}. `) + 'Veamos la solución.', el:$('#fb .fb')}, ...p.pasos.map((s,i) => ({h:s.v || s.t + '. ' + s.h, el:li[i]}))]);
  }
}
const s1 = p => `Se acepta un margen de 2 % por el redondeo. ¿Sabías? ${p.s.n[0].toUpperCase()+p.s.n.slice(1)}: ${p.s.d}.`;
function resultado(R, T){
  if (T.ok === R.total) medalla('perf'); if (R.nivel === 3) medalla('av');
  const msj = T.ok === R.total ? 'Todo al primer intento' : T.ok >= 6 ? 'Muy buen dominio' : T.ok >= 3 ? 'Vas por buen camino' : 'Vale la pena repasar el tutorial';
  const vis = new Set(), F = T.fallos.filter(f => !vis.has(f.m) && vis.add(f.m)).slice(0,4);
  monta(cab('Resultado de la ronda') + `<div class="cuerpo"><p class="gran">${T.ok}/${R.total}</p><h3>${msj}</h3><p>Aciertos al primer intento en ${GRUPOS[R.grupo].t.toLowerCase()}, nivel ${NIVELES[R.nivel].t.toLowerCase()}. Ganaste ${T.pts} puntos y acertaste ${T.est} de ${R.total} estimaciones.</p>${F.length ? `<h4>En qué fijarte la próxima vez</h4>${F.map(f => `<p class="ojo"><b>${f.t}.</b> ${f.m}</p>`).join('')}` : ''}${T.ok === R.total && R.nivel < 3 ? `<p class="ojo">Ya puedes probar el nivel ${NIVELES[R.nivel+1].t.toLowerCase()}.</p>` : ''}<button class="sec ancho" id="co">Compartir resultado</button></div><footer class="pieb"><button class="sec" id="in">Inicio</button><button class="pri" id="ot">Otra ronda</button></footer>`, practica);
  Sonido.toca('logro'); if (T.ok >= 6) confeti();
  $('#in').onclick = () => { Sonido.toca('volver'); inicio(); }; $('#ot').onclick = () => { Sonido.toca('toque'); ronda(new Ronda(R.grupo, R.nivel, R.total, D.rec), {ok:0, pts:0, est:0, fallos:[]}); };
  $('#co').onclick = () => comparte(`ChemMOL, ronda de práctica${D.nombre?`\nEstudiante: ${D.nombre}`:''}\nTema: ${GRUPOS[R.grupo].t}, nivel ${NIVELES[R.nivel].t.toLowerCase()}\nAciertos al primer intento: ${T.ok} de ${R.total}\nEstimaciones correctas: ${T.est} de ${R.total}\nFecha: ${new Date().toLocaleString('es-PA')}`);
}
async function comparte(t){ Sonido.toca('toque'); try { if (navigator.share) await navigator.share({title:'ChemMOL', text:t}); else { await navigator.clipboard.writeText(t); aviso('Resultado copiado. Pégalo donde quieras enviarlo.'); } } catch(e){ if (e.name !== 'AbortError') aviso('Este navegador no permitió compartir. Toma una captura de pantalla.'); } }
function tablaMasas(on=[]){ hoja('Masas atómicas (u)', `<div class="ta">${Object.keys(ELEM).map(e => `<div class="${on.includes(e)?'on':''}"><small>${ELEM_Z[e]}</small><b>${e}</b><span>${am(e)}</span></div>`).join('')}</div><p>Valores abreviados de la IUPAC (2021). Numéricamente iguales a la masa molar en g/mol de átomos.</p>`); }
/* Calculadora con precedencia, paréntesis y notación científica (sin eval) */
function calcula(t){
  let i = 0; const s = t.replace(/×/g,'*').replace(/÷/g,'/').replace(/−/g,'-');
  const E = () => { let a = T(); while (s[i] === '+' || s[i] === '-') a = s[i++] === '+' ? a + T() : a - T(); return a; };
  const T = () => { let a = F(); for (;;){ if (s[i] === '*'){ i++; a *= F(); } else if (s[i] === '/'){ i++; a /= F(); } else if (s[i] === '('){ a *= F(); } else return a; } };
  const F = () => { if (s[i] === '-'){ i++; return -F(); } if (s[i] === '('){ i++; const a = E(); if (s[i] === ')') i++; return a; } const m = s.slice(i).match(/^(\d+\.?\d*|\.\d+)(E-?\d+)?/); if (!m) throw 0; i += m[0].length; return +m[0]; };
  const r = E(); if (i < s.length || !isFinite(r)) throw 0; return r;
}
let calcT = '';
function calculadora(usa){
  const h = hoja('Calculadora', `<div class="pant"><div id="ct"></div><b id="cr"></b></div><div class="tec c5">${['7','8','9','÷','<','4','5','6','×','(','1','2','3','−',')','0','.','EXP','+','C'].map(k => `<button data-c="${k}" class="${/^\d|\.$/.test(k)?'':'f'}" ${k==='<'?'aria-label="Borrar"':''}>${k==='<'?'⌫':k}</button>`).join('')}</div><p style="font-size:14.5px">Para 6.022 × 10<sup>23</sup> escribe 6.022 EXP 23.</p><button class="pri ancho" id="us">Usar este resultado</button>`);
  let val = null; const v = () => { $('#ct').innerHTML = calcT.replace(/E/g,' EXP '); try { val = calcT ? calcula(calcT) : null; $('#cr').innerHTML = val === null ? '' : val === 0 ? '0' : num(val, 6).replace(/(\.\d*?)0+(?=$|\u00a0)/, '$1').replace(/\.(?=$|\u00a0)/, ''); } catch(e){ val = null; $('#cr').innerHTML = ''; } $('#us').disabled = !(val > 0); };
  const t = k => { Sonido.toca('tecla'); if (k === 'C') calcT = ''; else if (k === '<') calcT = calcT.slice(0,-1); else if (k === 'EXP'){ if (/\d$/.test(calcT) && !/E-?\d*$/.test(calcT)) calcT += 'E'; } else if (k === '−' && /E$/.test(calcT)) calcT += '-'; else if (calcT.length < 60) calcT += k; v(); };
  $$('[data-c]', h).forEach(b => b.onclick = () => t(b.dataset.c)); $('#us').onclick = () => { const x = val; Sonido.toca('paso'); cierra(); usa(x); };
  teclaHoja = k => { const m = {'*':'×','/':'÷','-':'−',Backspace:'<',e:'EXP',E:'EXP',',':'.'}[k] || k; if (/^[\d.()+×÷−<]$|^EXP$/.test(m)){ t(m); return true; } if (k === 'Enter' && val > 0){ $('#us').click(); return true; } }; v();
}
/* ---------- Pensamiento crítico ---------- */
const TK = {dos:'Decide y justifica', error:'Encuentra el error', abierta:'Argumenta'};
function retos(){
  const n = RETOS.filter(r => D.retos[r.id]).length;
  monta(cab('Piensa', btSon()) + `<div class="cuerpo"><h3>Aquí no basta con el número</h3><p>Decide, justifica y detecta errores. ${n ? `Has resuelto ${n} de ${RETOS.length}.` : ''}</p>${['dos','error','abierta'].map(k => `<h4>${TK[k]}</h4><div class="ops">${RETOS.filter(r => r.k === k).map(r => `<button data-r="${r.id}" class="${D.retos[r.id]?'sel':''}"><b>${r.t}</b>${D.retos[r.id] ? ' <span style="color:var(--perm)">✓</span>' : ''}</button>`).join('')}</div>`).join('')}</div>`, inicio);
  $$('[data-r]').forEach(b => b.onclick = () => { Sonido.toca('toque'); reto(RETOS.findIndex(r => r.id === b.dataset.r)); });
}
function reto(i){
  const r = RETOS[i], sg = RETOS[i+1];
  const logra = () => { if (!D.retos[r.id]){ D.retos[r.id] = 1; D.pts += 15; } guarda(); if (Object.keys(D.retos).length >= 10) medalla('crit'); };
  const cierre = (c, t) => { $('#fb').innerHTML = `<div class="fb ${c}"><b class="t">${t}</b>${nb(r.e)}</div>${barraVoz()}`; $('#sg').disabled = false; $('#sg').textContent = sg ? 'Siguiente reto' : 'Volver a los retos'; $('#sg').onclick = () => { Sonido.toca('paso'); sg ? reto(i+1) : retos(); }; $('#fb').scrollIntoView({block:'start',behavior:REDUCE?'auto':'smooth'}); explica([{h:t + '. ' + r.e, el:$('#fb .fb')}]); };
  const cuerpo = r.k === 'abierta' ? `<textarea class="campo" id="tx" maxlength="900" placeholder="Escribe tu razonamiento" aria-label="Tu razonamiento">${esc(D.txt[r.id]||'')}</textarea>` :
    r.k === 'error' ? `<div class="ops lin" id="o1">${r.l.map((o,k) => `<button data-k="${k}">${o}</button>`).join('')}</div>` : `<div class="ops" id="o1">${r.o.map((o,k) => `<button data-k="${k}">${o}</button>`).join('')}</div><div id="jz"></div>`;
  monta(cab(TK[r.k], btSon()) + `<div class="cuerpo"><h3>${r.t}</h3>${r.il ? `<div class="ilu">${r.il()}</div>` : ''}<p class="enun">${r.p}</p>${cuerpo}<div id="fb" aria-live="polite"></div></div><footer class="pieb"><button class="pri" id="sg" disabled>${r.k === 'abierta' ? 'Comparar mi respuesta' : r.k === 'error' ? 'Comprobar' : 'Comprobar ambas'}</button></footer>`, retos);
  let a = null, b = null; const elige = (id, f) => $$(`#${id} button`).forEach(x => x.onclick = () => { Sonido.toca('tecla'); $$(`#${id} button`).forEach(y => y.classList.toggle('sel', y === x)); f(+x.dataset.k); });
  const marca = (id, c, e) => $$(`#${id} button`).forEach((x,k) => { x.disabled = true; x.className = k === c ? 'si' : k === e ? 'no' : ''; });
  if (r.k === 'error'){ elige('o1', k => { a = k; $('#sg').disabled = false; }); $('#sg').onclick = () => { const ok = a === r.c; marca('o1', r.c, a); Sonido.toca(ok?'bien':'mal'); if (ok) logra(); cierre(ok?'b':'m', ok ? 'Lo encontraste' : 'El error está en otra línea'); }; }
  else if (r.k === 'dos'){
    elige('o1', k => { a = k; if (!$('#o2')){ $('#jz').innerHTML = `<h4 style="margin:16px 0 9px">¿Por qué?</h4><div class="ops" id="o2">${r.r.map((o,k) => `<button data-k="${k}">${nb(o)}</button>`).join('')}</div>`; $('#jz').scrollIntoView({block:'nearest',behavior:REDUCE?'auto':'smooth'}); elige('o2', q => { b = q; $('#sg').disabled = false; }); } });
    $('#sg').onclick = () => { const x = a === r.c, y = b === r.rc; marca('o1', r.c, a); marca('o2', r.rc, b); Sonido.toca(x&&y?'bien':'mal'); if (x && y) logra(); cierre(x&&y?'b':x||y?'i':'m', x && y ? 'Respuesta y razón correctas' : x ? 'Acertaste, pero por otra razón' : y ? 'La razón es buena, pero no lleva a esa respuesta' : 'Ni la respuesta ni la razón'); };
  } else {
    const tx = $('#tx'), u = () => { D.txt[r.id] = tx.value; $('#sg').disabled = tx.value.trim().length < 40; $('#fb').innerHTML = $('#sg').disabled ? '<p style="color:var(--suave)">Escribe al menos un par de oraciones para poder comparar.</p>' : ''; }; tx.oninput = u; u();
    $('#sg').onclick = () => { guarda(); Sonido.toca('paso'); tx.oninput = null; tx.readOnly = true; tx.blur();
      cierre('i', 'Una respuesta posible'); $('#fb').insertAdjacentHTML('beforeend', `<h4 style="margin-top:16px">Sé honesto: ¿qué incluiste tú?</h4><ul class="crit">${r.g.map(g => `<li><label><input type="checkbox"><span>${g}</span></label></li>`).join('')}</ul><p id="nc">Marca lo que aparece en tu texto.</p>`);
      const cs = $$('.crit input'); cs.forEach(c => c.onchange = () => { const n = cs.filter(x => x.checked).length; Sonido.toca('tecla'); $('#nc').textContent = `${n} de ${cs.length} ideas. ${n === cs.length ? 'Argumento completo.' : 'Piensa cómo agregarías lo que falta.'}`; }); logra(); };
  }
}
/* ---------- Laboratorio ---------- */
const MIS = [
  {t:'Pon exactamente 36.0 g de agua en la balanza.', f:e => e.s.f === 'H2O' && cerca(e.m,36.03,.004)},
  {t:'Reúne 1.20 × 10<sup>24</sup> átomos de hierro.', f:e => e.s.f === 'Fe' && cerca(e.N,1.204e24,.006)},
  {t:'Consigue 100 g de cobre, con 1 g de margen.', f:e => e.s.f === 'Cu' && Math.abs(e.m-100) <= 1},
  {t:'Haz que 1.00 mol de O<sub>2</sub> ocupe cerca de 45 L sin cambiar los moles.', f:e => e.s.f === 'O2' && cerca(e.n,1,.001) && cerca(e.V,45,.03)},
  {t:'Encierra 44 g de CO<sub>2</sub> en menos de 10 L.', f:e => e.s.f === 'CO2' && cerca(e.m,44.01,.006) && e.V < 10},
  {t:'Iguala con helio la masa de 1 mol de hidrógeno, H<sub>2</sub>. ¿Cuántos moles hacen falta?', f:e => e.s.f === 'He' && cerca(e.m,2.016,.012)}
];
function laboratorio(){
  let s = S('H2O'), n = 1, tC = 0, P = 1, gas = null, mi = MIS.findIndex((_,i) => !D.mis[i]), espera = false;
  const L = ['H2O','Cu','Fe','Au','NaCl','C12H22O11','He','H2','O2','N2','CO2','CH4'];
  monta(cab('Laboratorio', btSon()) + `<div class="cuerpo"><div id="mis"></div><div class="chips" id="su">${L.map(f => `<button data-f="${f}" aria-pressed="${f===s.f}">${fx(f)}</button>`).join('')}</div><div id="es"></div><div class="lb"><div class="lm"><b id="lm"></b>masa</div><div class="lp"><b id="lp"></b><span id="lpt"></span></div><div class="lv"><b id="lv"></b>volumen</div></div><div class="fila"><button id="me" aria-label="Quitar 0.01 mol">−</button>${desliza('n','Cantidad',.05,5,.01,1)}<button id="ma" aria-label="Agregar 0.01 mol">+</button></div><div id="tp"></div><p id="nt" style="font-size:15px"></p></div>`, inicio);
  const pm = () => { $('#mis').innerHTML = mi < 0 ? '<div class="mis ok"><b>Todas las misiones cumplidas.</b> Sigue experimentando con libertad.</div>' : `<div class="mis"><b>Misión ${mi+1} de ${MIS.length}.</b> ${MIS[mi].t}</div>`; };
  const u = () => { const M = masaMolar(s.f), T = tC+T0, m = n*M, N = n*NA, V = s.gas ? n*R_ATM*T/P : m/s.rho/1000;
    $('#lm').innerHTML = num(m,m>=1000?4:3)+' g'; $('#lp').innerHTML = num(N); $('#lpt').textContent = s.p; $('#lv').innerHTML = V >= .1 ? num(V)+' L' : num(V*1000)+' mL'; $('#n-o').textContent = n.toFixed(2)+' mol';
    if (s.gas) gas.set({f:s.f, n, T, V}); else $('#es').innerHTML = `<div class="ilu">${balanza((x,y) => cubo(x, y, Math.min(82, ladoCm(s,n)*(['C12H22O11'].includes(s.f)?7.9:16)), s.col), (m>=1000?m.toFixed(0):m.toFixed(1))+' g', {alto:200})}</div>`;
    const e = {s,n,m,N,V}; if (mi >= 0 && !espera && MIS[mi].f(e)){ espera = true; D.mis[mi] = 1; D.pts += 10; guarda(); Sonido.toca('bien'); vibra(35); const k = mi; mi = MIS.findIndex((_,i) => !D.mis[i]); $('#mis').innerHTML = `<div class="mis ok"><b>Misión cumplida.</b> Lo lograste con ${n.toFixed(2)} mol de ${s.n}.<br><button id="om">${mi < 0 ? 'Entendido' : 'Siguiente misión'}</button></div>`; $('.cuerpo').scrollTo({top:0,behavior:'smooth'}); $('#om').onclick = () => { Sonido.toca('paso'); espera = false; pm(); }; if (mi < 0) medalla('lab'); } };
  const arma = () => { if (gas){ gas.vivo = false; gas = null; }
    if (s.gas){ $('#es').innerHTML = '<canvas class="gas" id="lg" role="img" aria-label="Cilindro con pistón"></canvas>'; $('#tp').innerHTML = desliza('t','Temperatura',-50,300,1,tC) + desliza('p','Presión',.5,5,.05,P); gas = new Gas($('#lg'), {f:s.f, Vmax:120}); const w = () => { tC = +$('#t').value; P = +$('#p').value; $('#t-o').textContent = `${tC} °C (${(tC+T0).toFixed(0)} K)`; $('#p-o').textContent = P.toFixed(2)+' atm'; u(); }; $('#t').oninput = $('#p').oninput = w; w();
      $('#nt').innerHTML = `Modelo de gas ideal. Cada molécula dibujada representa unas 4 × 10<sup>22</sup> reales.`; }
    else { $('#tp').innerHTML = ''; $('#nt').innerHTML = `${s.n[0].toUpperCase()+s.n.slice(1)}, densidad aproximada ${s.rho} g/cm³ a temperatura ambiente. En sólidos y líquidos la presión casi no cambia el volumen.`; u(); } };
  $('#n').oninput = e => { n = +e.target.value; u(); }; $('#n').onchange = () => Sonido.toca('pesar'); const paso = d => { n = Math.min(5, Math.max(.05, Math.round((n+d)*100)/100)); $('#n').value = n; Sonido.toca('tecla'); u(); }; $('#me').onclick = () => paso(-.01); $('#ma').onclick = () => paso(.01);
  $$('#su button').forEach(b => b.onclick = () => { Sonido.toca('paso'); $$('#su button').forEach(x => x.setAttribute('aria-pressed', x===b)); s = S(b.dataset.f); arma(); });
  pm(); arma(); limpia = () => { if (gas) gas.vivo = false; };
}
/* ---------- Avance ---------- */
function avance(){
  const pc = ([a,b]) => b ? Math.round(a/b*100) : 0, G = {masa:'Mol y masa',part:'Mol y partículas',gas:'Mol y volumen de gas',dos:'Dos pasos'};
  monta(cab('Mi avance', btSon()) + `<div class="cuerpo"><p class="gran">${D.pts}</p><p>puntos. Mejor racha: ${D.mejor}. Lecciones: ${Object.keys(D.lec).length} de ${LECCIONES.length}. Retos: ${Object.keys(D.retos).length} de ${RETOS.length}.</p><label><b>Tu nombre</b> (aparece al compartir)<input class="campo" id="nm" maxlength="60" autocomplete="off" value="${esc(D.nombre)}"></label><h4>Aciertos al primer intento</h4><div class="bar">${Object.keys(G).map(k => `<div><span>${G[k]}</span><span>${D.ac[k][1] ? `${pc(D.ac[k])} % de ${D.ac[k][1]}` : 'Sin practicar'}</span></div><i><u style="width:${pc(D.ac[k])}%"></u></i>`).join('')}<div><span>Estimaciones</span><span>${D.est[1] ? pc(D.est)+' % de '+D.est[1] : 'Sin practicar'}</span></div><i><u style="width:${pc(D.est)}%"></u></i></div><h4>Medallas</h4><div class="med">${Object.keys(MED).map(k => `<div class="${D.med[k]?'on':''}"><b>${MED[k][0]}</b>${D.med[k] ? 'Conseguida' : MED[k][1]}</div>`).join('')}</div><button class="sec ancho" id="co">Compartir mi avance</button><button class="ancho" style="min-height:48px;color:var(--mal);font-weight:700" id="bo">Borrar mi avance</button></div>`, inicio);
  $('#nm').onchange = e => { D.nombre = e.target.value.trim(); guarda(); };
  $('#co').onclick = () => { D.nombre = $('#nm').value.trim(); guarda(); comparte(`ChemMOL, avance${D.nombre?`\nEstudiante: ${D.nombre}`:''}\nPuntos: ${D.pts}\nLecciones: ${Object.keys(D.lec).length} de ${LECCIONES.length}\nRetos de pensamiento crítico: ${Object.keys(D.retos).length} de ${RETOS.length}\n${Object.keys(G).map(k => `${G[k]}: ${D.ac[k][1] ? `${pc(D.ac[k])} % al primer intento (${D.ac[k][1]} problemas)` : 'sin practicar'}`).join('\n')}\nFecha: ${new Date().toLocaleString('es-PA')}`); };
  $('#bo').onclick = () => { const h = hoja('¿Borrar todo tu avance?', `<p>Se pierden puntos, medallas, lecciones y textos escritos. No se puede deshacer.</p><button class="pri ancho" id="bs">Borrar mi avance</button>`); $('#bs', h).onclick = () => { const son = D.son; D = VACIO(); D.son = son; guarda(); Sonido.toca('volver'); avance(); aviso('Avance borrado'); }; };
}
function info(){
  monta(cab('Créditos y referencias') + `<div class="cuerpo"><h3>ChemMOL</h3><p><b>Autor:</b> Dr. Pedro González Beermann<br>Universidad Autónoma de Chiriquí, Panamá, 2026<br>Versión 1.1</p><h4>Constantes que usa la aplicación</h4><p><i>N</i><sub>A</sub> = 6.022 140 76 × 10<sup>23</sup> mol<sup>−1</sup> (exacta)<br>R = 8.314 462 618 J/(mol·K) = 0.082 057 L·atm/(mol·K)<br>1 atm = 101.325 kPa = 760 mmHg</p><p>Los gases se tratan como ideales. Los gases reales, como NH<sub>3</sub> o SO<sub>2</sub>, se desvían un poco, sobre todo a presión alta.</p><h4>Referencias</h4><ul class="refs">
  <li>Marquardt, R., Meija, J., Mester, Z., Towns, M., Weir, R., Davis, R. y Stohner, J. (2018). Definition of the mole (IUPAC Recommendation 2017). <i>Pure and Applied Chemistry, 90</i>(1), 175–180. <a href="https://doi.org/10.1515/pac-2017-0106" target="_blank" rel="noopener">doi.org/10.1515/pac-2017-0106</a></li>
  <li>Prohaska, T., Irrgeher, J., Benefield, J. y otros (2022). Standard atomic weights of the elements 2021 (IUPAC Technical Report). <i>Pure and Applied Chemistry, 94</i>(5), 573–600. <a href="https://doi.org/10.1515/pac-2019-0603" target="_blank" rel="noopener">doi.org/10.1515/pac-2019-0603</a></li>
  <li>Fang, S.-C., Hart, C. y Clarke, D. (2014). Unpacking the meaning of the mole concept for secondary school teachers and students. <i>Journal of Chemical Education, 91</i>(3), 351–356. <a href="https://doi.org/10.1021/ed400128x" target="_blank" rel="noopener">doi.org/10.1021/ed400128x</a></li>
  <li>Furió, C., Azcona, R. y Guisasola, J. (2002). The learning and teaching of the concepts «amount of substance» and «mole»: a review of the literature. <i>Chemistry Education Research and Practice, 3</i>(3), 277–292. <a href="https://doi.org/10.1039/B2RP90023H" target="_blank" rel="noopener">doi.org/10.1039/B2RP90023H</a></li></ul><p style="font-size:14.5px">Tipografía Archivo, licencia SIL OFL 1.1. Voz sintética generada con Piper, modelo es_MX-claude-high, licencia Apache 2.0; sin conexión se usa la voz del dispositivo. Tu avance queda en este dispositivo. Para crear el audio solo se envía al servidor el texto de la explicación.</p></div>`, inicio);
}
/* ---------- Presentación: partículas dispersas que se ordenan en un cubo ---------- */
function presentacion(){
  const sp = $('#splash'), c = $('#spc'), d = Math.min(2, devicePixelRatio||1), W = c.clientWidth, H = c.clientHeight; c.width = W*d; c.height = H*d; const x = c.getContext('2d'); x.scale(d, d);
  const P = [], a = Math.min(W*.075, H*.043), cx = W/2, cy = H*.27, N = 4;
  for (let i=0;i<N;i++) for (let j=0;j<N;j++) for (let k=0;k<N;k++) if (i===N-1||j===N-1||k===N-1) P.push({X:cx+(i-j)*a*.866, Y:cy+(i+j)*a*.5-k*a+a*0, z:i+j+k, col:k===N-1?'#FFE07A':i>=j?'#D9A400':'#FFCF33', x:Math.random()*W, y:Math.random()*H, r:Math.random()*.35});
  P.sort((p,q) => p.z-q.z); const t0 = performance.now(); let vivo = true;
  const L = t => { if (!vivo) return; const s = (t-t0)/1000; x.clearRect(0,0,W,H); for (const p of P){ const k = REDUCE ? 1 : Math.max(0, Math.min(1, (s-.15-p.r)/1.3)), e = k*k*(3-2*k), fl = k>=1 && !REDUCE ? Math.sin(s*2+p.z*.5)*1.6 : 0; x.beginPath(); x.arc(p.x+(p.X-p.x)*e, p.y+(p.Y-p.y)*e+fl, a*.56, 0, 6.3); x.fillStyle = p.col; x.fill(); x.lineWidth = 1.5; x.strokeStyle = '#4A1173'; x.stroke(); } requestAnimationFrame(L); }; requestAnimationFrame(L);
  let ya = false; const sale = g => { if (ya) return; ya = true; if (g === true) Sonido.toca('inicio'); sp.classList.add('fuera'); setTimeout(() => { vivo = false; sp.remove(); }, 480); };
  sp.onclick = () => sale(true); setTimeout(sale, 4200);
}
document.addEventListener('visibilitychange', () => { if (document.hidden){ Voz.para(); Sonido.silencio(); } });
inicio(); presentacion();
if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
