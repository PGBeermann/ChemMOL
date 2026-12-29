/* ChemMOL · Núcleo químico: constantes, masas atómicas, sustancias y formato.
   Masas atómicas estándar abreviadas: IUPAC/CIAAW 2021 (doi:10.1515/pac-2019-0603).
   Constantes: SI 2019 (N_A exacta) y R = 8.314 462 618 J/(mol·K). */
'use strict';
const NA = 6.02214076e23;          // mol⁻¹, valor exacto
const R_ATM = 8.314462618 / 101.325; // L·atm/(mol·K) = 0.082057
const T0 = 273.15;                 // K
const VM = R_ATM * T0;             // 22.414 L/mol a 0 °C y 1 atm

const ELEM = {
  H:['hidrógeno',1.008], He:['helio',4.0026], Li:['litio',6.94], C:['carbono',12.011], N:['nitrógeno',14.007],
  O:['oxígeno',15.999], F:['flúor',18.998], Ne:['neón',20.180], Na:['sodio',22.990], Mg:['magnesio',24.305],
  Al:['aluminio',26.982], Si:['silicio',28.085], P:['fósforo',30.974], S:['azufre',32.06], Cl:['cloro',35.45],
  Ar:['argón',39.95], K:['potasio',39.098], Ca:['calcio',40.078], Cr:['cromo',51.996], Mn:['manganeso',54.938],
  Fe:['hierro',55.845], Cu:['cobre',63.546], Zn:['zinc',65.38], Br:['bromo',79.904], Ag:['plata',107.87],
  I:['yodo',126.90], Au:['oro',196.97], Hg:['mercurio',200.59], Pb:['plomo',207.2]
};
const ELEM_Z = {H:1,He:2,Li:3,C:6,N:7,O:8,F:9,Ne:10,Na:11,Mg:12,Al:13,Si:14,P:15,S:16,Cl:17,Ar:18,K:19,Ca:20,Cr:24,Mn:25,Fe:26,Cu:29,Zn:30,Br:35,Ag:47,I:53,Au:79,Hg:80,Pb:82};

/* p: entidad elemental · gas · d: dato de contexto · nv: nivel mínimo · rho: g/cm³ · col: color */
const SUST = [
  {f:'Cu', n:'cobre', p:'átomos', nv:1, d:'metal de los cables eléctricos', rho:8.96, col:'#C8693A'},
  {f:'Fe', n:'hierro', p:'átomos', nv:1, d:'componente principal del acero', rho:7.874, col:'#7C8794'},
  {f:'Al', n:'aluminio', p:'átomos', nv:1, d:'metal de las latas de bebida', rho:2.70, col:'#B9C3CE'},
  {f:'Au', n:'oro', p:'átomos', nv:1, d:'metal de joyería y contactos electrónicos', rho:19.3, col:'#F0B429'},
  {f:'Ag', n:'plata', p:'átomos', nv:2, d:'el mejor conductor eléctrico entre los metales', rho:10.49, col:'#CBD2DA'},
  {f:'Zn', n:'zinc', p:'átomos', nv:2, d:'recubre el acero galvanizado', rho:7.14, col:'#93A1B0'},
  {f:'Mg', n:'magnesio', p:'átomos', nv:2, d:'arde con una luz blanca intensa', rho:1.74, col:'#AEB7C2'},
  {f:'He', n:'helio', p:'átomos', gas:1, nv:1, d:'gas de los globos que flotan', col:'#F3A6C8'},
  {f:'Ne', n:'neón', p:'átomos', gas:1, nv:2, d:'gas de los letreros luminosos rojos', col:'#FF7A59'},
  {f:'Ar', n:'argón', p:'átomos', gas:1, nv:2, d:'atmósfera inerte para soldar', col:'#7FA8F5'},
  {f:'H2', n:'hidrógeno', p:'moléculas', gas:1, nv:1, d:'el gas menos denso que existe', col:'#DCE3EE', dia:1},
  {f:'N2', n:'nitrógeno', p:'moléculas', gas:1, nv:1, d:'cerca del 78 % del volumen del aire seco', col:'#3F6BE0', dia:1},
  {f:'O2', n:'oxígeno', p:'moléculas', gas:1, nv:1, d:'el gas que sostiene la respiración', col:'#E23B3B', dia:1},
  {f:'Cl2', n:'cloro', p:'moléculas', gas:1, nv:2, d:'se usa para potabilizar agua', col:'#9AC63B', dia:1},
  {f:'H2O', n:'agua', p:'moléculas', nv:1, d:'el disolvente de la vida', rho:0.998, col:'#4FB3F0'},
  {f:'CO2', n:'dióxido de carbono', p:'moléculas', gas:1, nv:1, d:'el gas de las bebidas carbonatadas', col:'#5B6470'},
  {f:'CH4', n:'metano', p:'moléculas', gas:1, nv:1, d:'componente principal del gas natural', col:'#46505C'},
  {f:'NH3', n:'amoníaco', p:'moléculas', gas:1, nv:1, d:'materia prima de los fertilizantes', col:'#4C7DF0'},
  {f:'SO2', n:'dióxido de azufre', p:'moléculas', gas:1, nv:2, d:'gas volcánico y contaminante del aire', col:'#D9B91F'},
  {f:'C3H8', n:'propano', p:'moléculas', gas:1, nv:2, d:'uno de los gases del tanque de cocina', col:'#4B4F57'},
  {f:'NaCl', n:'cloruro de sodio', p:'unidades fórmula', nv:1, d:'la sal de mesa', rho:2.165, col:'#EDEFF5'},
  {f:'CaCO3', n:'carbonato de calcio', p:'unidades fórmula', nv:2, d:'forma conchas, corales y mármol', rho:2.71, col:'#E9E2D0'},
  {f:'NaHCO3', n:'bicarbonato de sodio', p:'unidades fórmula', nv:2, d:'ingrediente de repostería y antiácido', rho:2.20, col:'#F1F3F7'},
  {f:'NaOH', n:'hidróxido de sodio', p:'unidades fórmula', nv:2, d:'la soda cáustica', rho:2.13, col:'#EEF1F6'},
  {f:'H2SO4', n:'ácido sulfúrico', p:'moléculas', nv:2, d:'uno de los compuestos más producidos por la industria', rho:1.83, col:'#DDE7C2'},
  {f:'C2H5OH', n:'etanol', p:'moléculas', nv:2, d:'el alcohol de los desinfectantes', rho:0.789, col:'#CFE8F7'},
  {f:'C6H12O6', n:'glucosa', p:'moléculas', nv:2, d:'el azúcar que circula en la sangre', rho:1.54, col:'#FBF3E2'},
  {f:'C12H22O11', n:'sacarosa', p:'moléculas', nv:2, d:'el azúcar de mesa', rho:1.587, col:'#FFFDF6'},
  {f:'Ca(OH)2', n:'hidróxido de calcio', p:'unidades fórmula', nv:3, d:'la cal hidratada de construcción', rho:2.21, col:'#EFEDE6'},
  {f:'Al2(SO4)3', n:'sulfato de aluminio', p:'unidades fórmula', nv:3, d:'clarifica el agua en potabilizadoras', rho:2.67, col:'#EDF0F4'},
  {f:'Fe2O3', n:'óxido de hierro(III)', p:'unidades fórmula', nv:3, d:'componente del óxido rojizo del hierro', rho:5.24, col:'#A33B21'},
  {f:'CuSO4·5H2O', n:'sulfato de cobre(II) pentahidratado', p:'unidades fórmula', nv:3, d:'cristales azules clásicos del laboratorio', rho:2.286, col:'#1F74E8'}
];
const S = f => SUST.find(s => s.f === f);

/* Composición a partir de la fórmula; admite paréntesis e hidratos. */
function composicion(f){
  const tot = {};
  for (const parte of f.split('·')){
    const m0 = parte.match(/^(\d+)(.*)$/);
    const mult = m0 ? +m0[1] : 1, s = m0 ? m0[2] : parte;
    const pila = [{}]; let i = 0;
    const num = () => { let t=''; while (/\d/.test(s[i]||'')) t += s[i++]; return t ? +t : 1; };
    while (i < s.length){
      if (s[i] === '('){ pila.push({}); i++; }
      else if (s[i] === ')'){ i++; const k = num(), g = pila.pop(), d = pila[pila.length-1]; for (const e in g) d[e] = (d[e]||0) + g[e]*k; }
      else { let e = s[i++]; while (/[a-z]/.test(s[i]||'')) e += s[i++]; if (!ELEM[e]) throw Error('Elemento desconocido: '+e); const k = num(), d = pila[pila.length-1]; d[e] = (d[e]||0) + k; }
    }
    for (const e in pila[0]) tot[e] = (tot[e]||0) + pila[0][e]*mult;
  }
  return tot;
}
/* Los decimales se redondean a los que sostienen las masas abreviadas. */
function masaMolar(f){ let m = 0; const c = composicion(f); for (const e in c) m += c[e]*ELEM[e][1]; return Math.round(m*1000)/1000; }
const esElemento = f => Object.keys(composicion(f)).length === 1;

/* ---------- Formato ---------- */
const am = e => ({Ne:'20.180', Na:'22.990', I:'126.90'}[e] || String(ELEM[e][1]));  // conserva los ceros significativos
/* Espacio duro entre número y unidad, y en la notación científica */
const nb = h => h.replace(/(\d) (°C|g|mol|L|atm|K|u|kPa|mmHg|mL|kg|mg|km|m|cm)(?![\wáéíóúñ])/g, '$1\u00a0$2').replace(/ × 10<sup>/g, '\u00a0×\u00a010<sup>');
const fx = f => f.replace(/([A-Za-z)])(\d+)/g, '$1<sub>$2</sub>');
function num(x, sig = 3){
  if (x === 0) return '0';
  const a = Math.abs(x);
  if (a >= 1e5 || a < 1e-2){
    const [m, e] = x.toExponential(sig-1).split('e');
    return `${m}\u00a0×\u00a010<sup>${(+e < 0 ? '−' : '') + Math.abs(+e)}</sup>`;
  }
  const p = x.toPrecision(sig);
  return p.includes('e') ? String(Math.round(+p)) : p;
}
const mm = f => { const m = masaMolar(f); return m >= 100 ? m.toFixed(2) : m.toFixed(3); };
const fr = (a, b) => `<span class="fr"><span>${a}</span><span>${b}</span></span>`;
const tach = u => `<s>${u}</s>`;
const sumaMM = f => { const c = composicion(f); return Object.keys(c).map(e => c[e] > 1 ? `${c[e]} × ${am(e)}` : am(e)).join(' + '); };
const az = a => a[Math.floor(Math.random()*a.length)];
const baraja = a => { a = a.slice(); for (let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; };
if (typeof module !== 'undefined') Object.assign(globalThis, {am,nb,NA,R_ATM,T0,VM,ELEM,ELEM_Z,SUST,S,composicion,masaMolar,esElemento,fx,num,mm,fr,tach,sumaMM,az,baraja});
