/* ChemMOL · Ilustraciones: cubos a escala real, balanza, moléculas y gas en movimiento. */
'use strict';
const REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches;
const tono = (hex, k) => { const n=parseInt(hex.slice(1),16); return '#'+[n>>16,n>>8&255,n&255].map(v=>Math.max(0,Math.min(255,Math.round(k<0?v*(1+k):v+(255-v)*k))).toString(16).padStart(2,'0')).join(''); };
/* Cubo isométrico cuya base se apoya en (cx, by) */
function cubo(cx, by, a, col){
  const w=a*.866, h=a*.5;
  return `<g><polygon points="${cx},${by} ${cx-w},${by-h} ${cx-w},${by-h-a} ${cx},${by-a}" fill="${tono(col,-.12)}"/><polygon points="${cx},${by} ${cx+w},${by-h} ${cx+w},${by-h-a} ${cx},${by-a}" fill="${tono(col,-.32)}"/><polygon points="${cx},${by-a} ${cx-w},${by-h-a} ${cx},${by-2*h-a} ${cx+w},${by-h-a}" fill="${tono(col,.28)}"/></g>`;
}
const ladoCm = (s, n=1) => Math.cbrt(n*masaMolar(s.f)/s.rho);
function balanza(contenido, lectura, {alto=190, id=''}={}){
  const y=alto-62;
  return `<svg class="balanza" viewBox="0 0 280 ${alto}" role="img" aria-label="Balanza con lectura ${String(lectura).replace(/<[^>]+>/g,'')}">
  <g ${id?`id="${id}-c"`:''}>${contenido(140,y-3)}</g>
  <ellipse cx="140" cy="${y+2}" rx="92" ry="10" fill="#E6DDF3"/><ellipse cx="140" cy="${y-1}" rx="92" ry="10" fill="#fff" opacity=".0"/>
  <rect x="128" y="${y+8}" width="24" height="12" fill="#B9A6D3"/>
  <path d="M44 ${y+18}h192l14 36a6 6 0 0 1-6 8H36a6 6 0 0 1-6-8z" fill="#F4EFFB"/>
  <rect x="72" y="${y+25}" width="136" height="29" rx="4" fill="#1D0A33"/>
  <text ${id?`id="${id}-l"`:''} x="140" y="${y+46}" text-anchor="middle" class="lcd">${lectura}</text></svg>`;
}
/* Moléculas: [elemento, x, y] en unidades de radio */
const CPK = {H:['#FFFFFF',.62],O:['#E23B3B',.92],N:['#3F6BE0',.95],C:['#3A4048',1],Cl:['#7DB52A',1.2],S:['#E0BE1E',1.15],He:['#F3A6C8',.75],Ne:['#FF7A59',.85],Ar:['#7FA8F5',1.1],Cu:['#C8693A',1.05],Fe:['#7C8794',1.05],Na:['#A66BE0',.9]};
const GEO = {H2O:[['O',0,-.15],['H',-.95,.55],['H',.95,.55]],O2:[['O',-.62,0],['O',.62,0]],N2:[['N',-.58,0],['N',.58,0]],H2:[['H',-.42,0],['H',.42,0]],Cl2:[['Cl',-.8,0],['Cl',.8,0]],
 CO2:[['O',-1.3,0],['O',1.3,0],['C',0,0]],CH4:[['H',-1,-.6],['H',1,-.6],['H',-.75,.95],['C',0,0],['H',.75,.95]],NH3:[['H',-1,.55],['H',1,.55],['N',0,-.1],['H',0,.95]],
 SO2:[['O',-1.15,.5],['O',1.15,.5],['S',0,-.15]],C3H8:[['H',-2,-.5],['H',-1.7,.95],['H',2,-.5],['H',1.7,.95],['C',-1.2,.15],['C',1.2,.15],['C',0,-.4],['H',-.4,-1.35],['H',.4,-1.35]],
 O3:[['O',-1.1,.4],['O',1.1,.4],['O',0,-.25]],He:[['He',0,0]],Ne:[['Ne',0,0]],Ar:[['Ar',0,0]],Cu:[['Cu',0,0]],Fe:[['Fe',0,0]]};
const mol = (f,x,y,r) => (GEO[f]||[['C',0,0]]).map(([e,a,b])=>`<circle cx="${(x+a*r).toFixed(1)}" cy="${(y+b*r).toFixed(1)}" r="${(CPK[e][1]*r).toFixed(1)}" fill="${CPK[e][0]}" stroke="#22123A" stroke-opacity=".35" stroke-width="${Math.max(.6,r*.09).toFixed(1)}"/>`).join('');
const molSvg = (f, w=70, r=13) => `<svg viewBox="0 0 ${w} ${w*.8}" width="${w}" height="${w*.8}" aria-hidden="true">${mol(f,w/2,w*.4,r)}</svg>`;

/* Gas en un cilindro con pistón: rapidez ∝ √T, altura ∝ V */
class Gas {
  constructor(cv, o){ this.cv=cv; Object.assign(this,{f:'O2',n:1,T:T0,V:22.4,Vmax:60},o); this.h=this.V; this.ps=[]; this.vivo=true; this.ajusta(); this.t=0; const L=t=>{ if(!this.vivo||!cv.isConnected) return; this.dib(Math.min(40,t-(this.t||t))); this.t=t; requestAnimationFrame(L); }; requestAnimationFrame(L); }
  ajusta(){ const n=Math.max(2,Math.min(90,Math.round(this.n*16))); while(this.ps.length<n){ const a=Math.random()*6.28; this.ps.push({x:Math.random(),y:Math.random(),a:Math.cos(a),b:Math.sin(a),g:Math.random()*6.28}); } this.ps.length=n; }
  set(o){ Object.assign(this,o); this.ajusta(); }
  dib(dt){
    const cv=this.cv, d=Math.min(2,devicePixelRatio||1), W=cv.clientWidth, H=cv.clientHeight; if(!W) return;
    if(cv.width!==Math.round(W*d)||cv.height!==Math.round(H*d)){ cv.width=Math.round(W*d); cv.height=Math.round(H*d); }
    const c=cv.getContext('2d'); c.setTransform(d,0,0,d,0,0); c.clearRect(0,0,W,H);
    this.h += (this.V-this.h)*Math.min(1,dt/180);
    const ancho=Math.min(W*.62,190), x0=(W-ancho)/2, base=H-10, util=H-44, alt=Math.max(12,Math.min(1,this.h/this.Vmax)*util), top=base-alt;
    const frio=Math.max(0,Math.min(1,(this.T-200)/500));
    c.fillStyle=`rgba(${Math.round(120+130*frio)},${Math.round(170-20*frio)},${Math.round(245-150*frio)},.22)`; c.fillRect(x0,top,ancho,alt);
    const r=5.2, v=REDUCE?0:.052*Math.sqrt(this.T/T0)*dt;
    for(const p of this.ps){ p.x+=p.a*v/ancho*1.6; p.y+=p.b*v/alt*1.6; if(p.x<0){p.x=0;p.a=Math.abs(p.a)} if(p.x>1){p.x=1;p.a=-Math.abs(p.a)} if(p.y<0){p.y=0;p.b=Math.abs(p.b)} if(p.y>1){p.y=1;p.b=-Math.abs(p.b)} p.g+=v*.03;
      const m=8, X=x0+m+p.x*(ancho-2*m), Y=top+Math.min(m,alt/2)+p.y*Math.max(0,alt-2*m), C=Math.cos(p.g), Sn=Math.sin(p.g);
      for(const [e,a,b] of (GEO[this.f]||GEO.He)){ c.beginPath(); c.arc(X+(a*C-b*Sn)*r,Y+(a*Sn+b*C)*r,CPK[e][1]*r,0,6.283); c.fillStyle=CPK[e][0]; c.fill(); c.strokeStyle='rgba(34,18,58,.35)'; c.lineWidth=.7; c.stroke(); } }
    c.strokeStyle='#4A1173'; c.lineWidth=4; c.lineJoin='round'; c.beginPath(); c.moveTo(x0-2,8); c.lineTo(x0-2,base+2); c.lineTo(x0+ancho+2,base+2); c.lineTo(x0+ancho+2,8); c.stroke();
    c.fillStyle='#8C6BB1'; c.fillRect(x0,top-11,ancho,11); c.fillRect(W/2-5,Math.max(0,top-70),10,60);
    c.fillStyle='#22123A'; c.font='700 13px Archivo,sans-serif'; c.textAlign='left'; c.fillText(this.h.toFixed(1)+' L',x0+ancho+9,Math.max(16,top+4));
  }
}
const anima = (de, a, ms, f, fin) => { if (REDUCE){ f(a); fin&&fin(); return ()=>{}; } let vivo=true; const t0=performance.now(); const L=t=>{ if(!vivo) return; const k=Math.min(1,Math.max(0,(t-t0)/ms)), e=1-Math.pow(1-k,3); f(de+(a-de)*e); k<1?requestAnimationFrame(L):fin&&fin(); }; requestAnimationFrame(L); return ()=>{vivo=false}; };
