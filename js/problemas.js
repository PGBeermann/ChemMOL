/* ChemMOL · Generador de problemas, solución por factores unitarios y diagnóstico de errores. */
'use strict';
const TIPOS = {
  nm:{t:'Mol a masa', g:'masa'}, mn:{t:'Masa a mol', g:'masa'},
  nN:{t:'Mol a partículas', g:'part'}, Nn:{t:'Partículas a mol', g:'part'}, nA:{t:'Mol a átomos', g:'part'},
  nV:{t:'Mol a volumen de gas', g:'gas'}, Vn:{t:'Volumen de gas a mol', g:'gas'},
  mN:{t:'Masa a partículas', g:'dos'}, mV:{t:'Masa a volumen de gas', g:'dos'}, Vm:{t:'Volumen de gas a masa', g:'dos'}
};
const GRUPOS = {
  mixto:{t:'Todo mezclado', d:'Decide tú qué relación usar'},
  masa:{t:'Mol y masa', d:'Con la masa molar'},
  part:{t:'Mol y partículas', d:'Con la constante de Avogadro'},
  gas:{t:'Mol y volumen de gas', d:'A distintas T y P'},
  dos:{t:'Dos pasos', d:'Masa, partículas y volumen pasando por el mol'}
};
const NIVELES = {
  1:{t:'Inicial', d:'Te damos la masa molar. Gases a 0 °C y 1 atm.'},
  2:{t:'Intermedio', d:'Calculas la masa molar. Gases a cualquier T y P.'},
  3:{t:'Avanzado', d:'Solo la fórmula, y las unidades hay que convertirlas.'}
};
function tiposDe(grupo, nivel){
  if (grupo === 'dos') return ['mN','mV','Vm'];
  const base = Object.keys(TIPOS).filter(k => TIPOS[k].g !== 'dos' && (nivel > 1 || k !== 'nA'));
  if (grupo === 'mixto') return nivel === 3 ? [...base,'mN','mV','Vm'] : base;
  return base.filter(k => TIPOS[k].g === grupo);
}
const redondea = (x, s=3) => +x.toPrecision(s);
const entre = (a, b) => a + Math.random()*(b-a);
const cerca = (a, b, tol=0.02) => Math.abs(a-b) <= Math.abs(b)*tol;

function condicionesGas(nivel){
  if (nivel === 1) return {tC:0, T:T0, P:1, txt:'0 °C y 1 atm', tpn:true, uP:'atm', Pd:1};
  const tC = az([15,20,25,27,30,37,50,75,100]);
  if (nivel === 2){ const P = az([0.80,0.95,1.20,1.50,2.00,2.50,3.00]); return {tC, T:tC+T0, P, txt:`${tC} °C y ${P.toFixed(2)} atm`, uP:'atm', Pd:P}; }
  if (Math.random() < .5){ const k = az([85.0,95.0,120,150,200,250]); return {tC, T:tC+T0, P:k/101.325, txt:`${tC} °C y ${k.toFixed(k<100?1:0)} kPa`, uP:'kPa', Pd:k, f:101.325}; }
  const h = az([650,700,720,800,900,1140]); return {tC, T:tC+T0, P:h/760, txt:`${tC} °C y ${h} mmHg`, uP:'mmHg', Pd:h, f:760};
}

function crearProblema(tipo, nivel, sust){
  for (let k = 0; k < 60; k++){
    const gas = ['nV','Vn','mV','Vm'].includes(tipo);
    const pool = SUST.filter(s => s.nv <= nivel && (!gas || s.gas) && (tipo !== 'nA' || !esElemento(s.f) || s.dia));
    const s = sust && pool.includes(sust) ? sust : az(pool);
    const p = armar(tipo, nivel, s);
    if (Math.abs(p.resp/p.pred.ref - 1) > 0.06) return p;
  }
  return armar(tipo, nivel, sust || S('O2'));
}

function armar(tipo, nivel, s){
  const M = masaMolar(s.f), F = fx(s.f), Mt = mm(s.f), sm = sumaMM(s.f), comp = composicion(s.f);
  const nR = nivel === 1 ? az([0.25,0.5,1.5,2,2.5,3,4,5]) : redondea(az([entre(.05,.95), entre(1.1,6)]));
  const nT = nivel === 1 ? String(nR) : num(nR);
  const gas = ['nV','Vn','mV','Vm'].includes(tipo), c = gas ? condicionesGas(nivel) : null;
  const err = [], pasos = [], pistas = [];
  const mm1 = s.dia ? M/2 : null;                              // error: masa atómica en vez de molecular
  const Msin = Object.keys(comp).reduce((a,e) => a+ELEM[e][1], 0); // error: ignorar subíndices
  let texto, resp, unidad, ref, pq, pO;
  const E = (v, m) => { if (isFinite(v) && v > 0) err.push({v, m}); };

  // Masa molar como primer paso cuando hace falta
  const S_ = s.p.replace('átomos','átomo').replace('moléculas','molécula').replace('unidades','unidad');
  const lista = Object.keys(comp).map(e => `${comp[e]} átomo${comp[e]>1?'s':''} de ${ELEM[e][0]}`).join(', ').replace(/, ([^,]*)$/, ' y $1');
  // v: narración para la voz
  const pasoMM = () => {
    if (nivel > 1 && !(esElemento(s.f) && !s.dia)) pasos.push({t:`Calcula la masa molar de ${F}`, h:`<i>M</i> = ${sm} = <b>${Mt} g/mol</b>`, v:`Primero necesitas la masa molar. En cada ${S_} de ${F} hay ${lista}. Suma sus masas atómicas y obtienes ${Mt} g/mol.`});
    else pasos.push({t:`Identifica la masa molar de ${F}`, h:`<i>M</i> = <b>${Mt} g/mol</b>`, v:`La masa molar de ${F} es de ${Mt} g/mol. Esa es la masa de un solo mol.`});
  };
  const pasoGas = () => {
    if (c.tpn) return;
    let h = `<i>T</i> = ${c.tC} + 273.15 = <b>${c.T.toFixed(2)} K</b>`;
    if (c.f) h += `<br><i>P</i> = ${c.Pd} ${tach(c.uP)} × ${fr('1 atm', `${c.f} ${tach(c.uP)}`)} = <b>${num(c.P,4)} atm</b>`;
    pasos.push({t: c.f ? 'Convierte temperatura y presión' : 'Convierte la temperatura a kelvin', h, v:`Pasa la temperatura a kelvin: ${c.tC} más 273.15 son ${c.T.toFixed(2)} K.` + (c.f ? ` Ahora la presión: divide ${c.Pd} ${c.uP} entre ${c.f}, y quedan ${num(c.P,4)} atm.` : '')});
  };
  const erroresGas = (n, V) => {   // n→V ; devuelve pares de error para V o para n
    const o = [];
    if (!c.tpn){
      o.push([c.tC/c.T, 'Usaste la temperatura en °C. La ecuación del gas ideal exige kelvin: suma 273.15.']);
      o.push([(VM)/(R_ATM*c.T/c.P), 'Usaste 22.4 L/mol, que solo vale a 0 °C y 1 atm. Aquí las condiciones son otras: usa <i>PV = nRT</i>.']);
      if (c.f) o.push([1/c.f, `No convertiste la presión de ${c.uP} a atm. Divide entre ${c.f} antes de aplicar la ecuación.`]);
      o.push([c.P*c.P, 'La presión quedó en el lugar contrario: a mayor presión, menor volumen.']);
    }
    return o;
  };
  const mgkg = nivel === 3 && tipo[0] === 'm' ? az(['mg','kg','g']) : 'g';
  const factorM = {g:1, mg:1e3, kg:1e-3}[mgkg];

  const vC = (d, m) => (mgkg === 'mg' ? 'Un gramo tiene mil miligramos' : 'Un kilogramo tiene mil gramos') + `, así que ${num(d)} ${mgkg} son ${num(m)} g.`;
  const vGV = 'De la ecuación del gas ideal, el volumen es igual a los moles por la constante R, por la temperatura, y todo dividido entre la presión.';
  const vGn = 'De la ecuación del gas ideal, los moles son la presión por el volumen, dividido entre la constante R por la temperatura.';

  switch (tipo){
  case 'nm':
    resp = nR*M; unidad = 'g'; ref = M;
    texto = `¿Cuál es la masa de <b>${nT} mol</b> de ${s.n}, ${F}?`;
    pq = '¿El resultado será mayor o menor que la masa de 1 mol?'; pO = ['Menor que la de 1 mol','Mayor que la de 1 mol'];
    pistas.push('Busca un factor que tenga <b>g</b> arriba y <b>mol</b> abajo.', `La masa molar es el puente: <i>m</i> = <i>n</i> × <i>M</i>.`);
    pasoMM();
    pasos.push({t:'Multiplica para que se cancele «mol»', h:`${nT} ${tach('mol')} × ${fr(`${Mt} g`, `1 ${tach('mol')}`)} = <b>${num(resp)} g</b>`, v:`Cada mol tiene una masa de ${Mt} g, y tienes ${nT} mol. Multiplica ${nT} por ${Mt}, y el resultado es ${num(resp)} g.`});
    E(nR/M, 'Dividiste. Revisa las unidades: mol × g/mol da g; mol ÷ (g/mol) da mol²/g, que no es una masa.');
    E(M/nR, 'Dividiste la masa molar entre los moles. Si hay varios moles, la masa es varias veces la de 1 mol.');
    E(M, 'Esa es la masa de 1 mol. Falta tomar en cuenta cuántos moles hay.');
    break;
  case 'mn': {
    const m = redondea(nR*M); const md = m*factorM; resp = m/M; unidad = 'mol'; ref = 1;
    texto = `¿Cuántos moles hay en <b>${num(md)} ${mgkg}</b> de ${s.n}, ${F}?`;
    pq = '¿Habrá más o menos de 1 mol?'; pO = ['Menos de 1 mol','Más de 1 mol'];
    pistas.push('Compara la masa que tienes con la masa de 1 mol: ¿cuántas veces cabe?', 'Usa el factor con <b>mol</b> arriba y <b>g</b> abajo: <i>n</i> = <i>m</i> / <i>M</i>.');
    if (mgkg !== 'g') pasos.push({t:'Convierte la masa a gramos', h:`${num(md)} ${tach(mgkg)} × ${mgkg==='mg'?fr('1 g',`1000 ${tach('mg')}`):fr('1000 g',`1 ${tach('kg')}`)} = <b>${num(m)} g</b>`, v:vC(md,m)});
    pasoMM();
    pasos.push({t:'Multiplica para que se cancele «g»', h:`${num(m)} ${tach('g')} × ${fr('1 mol', `${Mt} ${tach('g')}`)} = <b>${num(resp)} mol</b>`, v:`Pregúntate cuántas veces cabe la masa de un mol en la muestra. Divide ${num(m)} entre ${Mt}, y obtienes ${num(resp)} mol. Los gramos se cancelan.`});
    if (mgkg !== 'g') E(md/M, `Usaste la masa en ${mgkg}. La masa molar está en g/mol, así que primero convierte a gramos.`);
    E(m*M, 'Multiplicaste. Revisa las unidades: g × g/mol da g²/mol, no mol.');
    E(M/m, 'La división quedó invertida. La pregunta es cuántas masas molares caben en la muestra: <i>m</i> / <i>M</i>.');
    break; }
  case 'nN':
    resp = nR*NA; unidad = s.p; ref = NA;
    texto = `¿Cuántas ${s.p} hay en <b>${nT} mol</b> de ${s.n}, ${F}?`.replace('Cuántas átomos','Cuántos átomos');
    pq = '¿Será mayor o menor que 6.022 × 10<sup>23</sup>?'; pO = ['Menor','Mayor'];
    pistas.push('Un mol de cualquier sustancia contiene el mismo número de entidades.', '<i>N</i> = <i>n</i> × <i>N</i><sub>A</sub>. No necesitas la masa molar.');
    pasos.push({t:'Usa la constante de Avogadro como factor', h:`${nT} ${tach('mol')} × ${fr('6.022 × 10<sup>23</sup>', `1 ${tach('mol')}`)} = <b>${num(resp)} ${s.p}</b>`, v:`Cada mol contiene 6.022 × 10<sup>23</sup> ${s.p}. Multiplica ese número por ${nT}, y obtienes ${num(resp)} ${s.p}.`});
    E(NA, 'Ese es el número de partículas de 1 mol. Falta considerar cuántos moles hay.');
    E(nR/NA, 'Dividiste. Un resultado menor que 1 partícula no tiene sentido para una muestra que se puede pesar.');
    E(NA/nR, 'Dividiste N<sub>A</sub> entre los moles. Más moles significa más partículas: multiplica.');
    E(nR*M*NA, 'Aquí sobra la masa molar: el dato ya está en moles.');
    break;
  case 'Nn': {
    const N = redondea(nR*NA); resp = N/NA; unidad = 'mol'; ref = 1;
    texto = `Una muestra contiene <b>${num(N)} ${s.p}</b> de ${s.n}, ${F}. ¿Cuántos moles son?`;
    pq = '¿Habrá más o menos de 1 mol?'; pO = ['Menos de 1 mol','Más de 1 mol'];
    pistas.push('Compara los exponentes: ¿la muestra tiene más o menos que 6.022 × 10<sup>23</sup>?', '<i>n</i> = <i>N</i> / <i>N</i><sub>A</sub>.');
    pasos.push({t:'Divide entre la constante de Avogadro', h:`${num(N)} ${tach(s.p)} × ${fr('1 mol', `6.022 × 10<sup>23</sup> ${tach(s.p)}`)} = <b>${num(resp)} mol</b>`, v:`Un mol son 6.022 × 10<sup>23</sup> ${s.p}. Divide ${num(N)} entre ese número, y obtienes ${num(resp)} mol.`});
    E(N*NA, 'Multiplicaste. Un exponente cercano a 47 es absurdo para una muestra de laboratorio: divide.');
    E(NA/N, 'La división quedó invertida: es <i>N</i> / <i>N</i><sub>A</sub>.');
    break; }
  case 'nA': {
    const el = az(Object.keys(comp).filter(e => comp[e] > 1).concat(Object.keys(comp).length ? [] : [])) || Object.keys(comp)[0];
    const k = comp[el]; resp = nR*k*NA; unidad = `átomos de ${el}`; ref = NA;
    texto = `¿Cuántos átomos de <b>${ELEM[el][0]}</b> hay en <b>${nT} mol</b> de ${s.n}, ${F}?`;
    pq = '¿Será mayor o menor que 6.022 × 10<sup>23</sup>?'; pO = ['Menor','Mayor'];
    const ent = s.p.replace('moléculas','molécula').replace('unidades','unidad');
    pistas.push(`Mira la fórmula: ¿cuántos átomos de ${el} hay en una sola ${ent}?`, `Son dos factores: ${k} átomos de ${el} por ${ent}, y 6.022 × 10<sup>23</sup> por mol.`);
    pasos.push({t:`Cuenta los átomos de ${el} en la fórmula`, h:`1 ${ent} de ${F} tiene <b>${k} átomo${k>1?'s':''} de ${el}</b>`, v:`Mira la fórmula: en cada ${ent} de ${F} hay ${k} átomo${k>1?'s':''} de ${el}.`});
    pasos.push({t:'Encadena los dos factores', h:`${nT} ${tach('mol')} × ${fr('6.022 × 10<sup>23</sup>', `1 ${tach('mol')}`)} × ${k} = <b>${num(resp)} átomos de ${el}</b>`, v:`Al multiplicar ${nT} mol por la constante de Avogadro obtienes el número de ${s.p}. Luego multiplica por ${k}, porque cada ${ent} aporta ${k} átomo${k>1?'s':''} de ${el}. En total son ${num(resp)} átomos de ${el}.`});
    if (k > 1){ E(nR*NA, `Ese es el número de ${s.p}. Cada una tiene ${k} átomos de ${el}: falta multiplicar.`); E(nR*NA/k, `Dividiste entre ${k}. Hay más átomos que ${s.p}, no menos.`); }
    const tot = Object.values(comp).reduce((a,b)=>a+b,0); if (tot !== k) E(nR*NA*tot, `Contaste todos los átomos de la fórmula. La pregunta es solo por ${el}.`);
    E(nR*k, 'Tienes los moles de átomos. Falta multiplicar por 6.022 × 10<sup>23</sup>.');
    break; }
  case 'nV':
    resp = nR*R_ATM*c.T/c.P; unidad = 'L'; ref = VM;
    texto = `¿Qué volumen ocupan <b>${nT} mol</b> de ${s.n}, ${F}, como gas ideal a <b>${c.txt}</b>?`;
    pq = '¿Será mayor o menor que 22.4 L?'; pO = ['Menor que 22.4 L','Mayor que 22.4 L'];
    if (c.tpn){ pistas.push('A 0 °C y 1 atm, un mol de gas ideal ocupa siempre el mismo volumen.', '<i>V</i> = <i>n</i> × 22.4 L/mol.');
      pasos.push({t:'Usa el volumen molar a 0 °C y 1 atm', h:`${nT} ${tach('mol')} × ${fr('22.414 L', `1 ${tach('mol')}`)} = <b>${num(resp)} L</b>`, v:`En estas condiciones, cada mol de gas ocupa 22.4 L. Multiplica por ${nT}, y obtienes ${num(resp)} L.`}); }
    else { pistas.push('No estás a 0 °C y 1 atm, así que 22.4 L/mol no sirve. ¿Qué ecuación relaciona P, V, n y T?', '<i>V</i> = <i>nRT</i> / <i>P</i>, con T en kelvin, P en atm y R = 0.08206 L·atm/(mol·K).');
      pasoGas(); pasos.push({t:'Despeja V de PV = nRT', h:`<i>V</i> = ${fr('<i>nRT</i>','<i>P</i>')} = ${fr(`${nT} × 0.08206 × ${c.T.toFixed(2)}`, num(c.P,4))} = <b>${num(resp)} L</b>`, v:`${vGV} Al sustituir los valores, el volumen es de ${num(resp)} L.`}); }
    erroresGas().forEach(([r,m]) => E(resp*r, m));
    if (c.tpn){ E(nR/VM, 'Dividiste entre 22.4. Más moles ocupan más volumen: multiplica.'); E(VM/nR, 'La división quedó invertida: más moles ocupan más volumen.'); }
    E(nR*M, 'Calculaste la masa. Para el volumen de un gas la masa molar no interviene.');
    break;
  case 'Vn': {
    const Vmc = R_ATM*c.T/c.P, V = redondea(nR*Vmc); resp = V/Vmc; unidad = 'mol'; ref = 1;
    texto = `¿Cuántos moles hay en <b>${num(V)} L</b> de ${s.n} gaseoso, ${F}, medidos a <b>${c.txt}</b>?`;
    pq = '¿Habrá más o menos de 1 mol?'; pO = ['Menos de 1 mol','Más de 1 mol'];
    if (c.tpn){ pistas.push('¿Cuántas veces cabe el volumen de 1 mol en este volumen?', '<i>n</i> = <i>V</i> / 22.4 L/mol.');
      pasos.push({t:'Divide entre el volumen molar', h:`${num(V)} ${tach('L')} × ${fr('1 mol', `22.414 ${tach('L')}`)} = <b>${num(resp)} mol</b>`, v:`En estas condiciones, cada mol de gas ocupa 22.4 L. Divide ${num(V)} L entre ese volumen, y obtienes ${num(resp)} mol.`}); }
    else { pistas.push('Las condiciones no son 0 °C y 1 atm. Usa la ecuación del gas ideal.', '<i>n</i> = <i>PV</i> / <i>RT</i>, con T en kelvin y P en atm.');
      pasoGas(); pasos.push({t:'Despeja n de PV = nRT', h:`<i>n</i> = ${fr('<i>PV</i>','<i>RT</i>')} = ${fr(`${num(c.P,4)} × ${num(V)}`, `0.08206 × ${c.T.toFixed(2)}`)} = <b>${num(resp)} mol</b>`, v:`${vGn} Al sustituir los valores, obtienes ${num(resp)} mol.`}); }
    erroresGas().forEach(([r,m]) => E(resp/r, m));
    if (c.tpn){ E(V*VM, 'Multiplicaste. L × L/mol no da mol: divide entre 22.4.'); E(VM/V, 'La división quedó invertida: es <i>V</i> / 22.4.'); }
    break; }
  case 'mN': {
    const m = redondea(nR*M), md = m*factorM, n = m/M; resp = n*NA; unidad = s.p; ref = NA;
    texto = `¿Cuántas ${s.p} hay en <b>${num(md)} ${mgkg}</b> de ${s.n}, ${F}?`.replace('Cuántas átomos','Cuántos átomos');
    pq = '¿Será mayor o menor que 6.022 × 10<sup>23</sup>?'; pO = ['Menor','Mayor'];
    pistas.push('No hay camino directo de masa a partículas: pasa por el mol.', '<i>N</i> = (<i>m</i> / <i>M</i>) × <i>N</i><sub>A</sub>.');
    if (mgkg !== 'g') pasos.push({t:'Convierte la masa a gramos', h:`${num(md)} ${mgkg} = <b>${num(m)} g</b>`, v:vC(md,m)});
    pasoMM();
    pasos.push({t:'De masa a mol', h:`${num(m)} ${tach('g')} × ${fr('1 mol', `${Mt} ${tach('g')}`)} = <b>${num(n,4)} mol</b>`, v:`Pasa de masa a mol: divide ${num(m)} g entre ${Mt}, y obtienes ${num(n,4)} mol.`});
    pasos.push({t:'De mol a partículas', h:`${num(n,4)} ${tach('mol')} × ${fr('6.022 × 10<sup>23</sup>', `1 ${tach('mol')}`)} = <b>${num(resp)} ${s.p}</b>`, v:`Ya en moles, multiplica por la constante de Avogadro, 6.022 × 10<sup>23</sup>. Son ${num(resp)} ${s.p}.`});
    if (mgkg !== 'g') E(md/M*NA, `Usaste la masa en ${mgkg} con una masa molar en g/mol. Convierte primero a gramos.`);
    E(m*NA, 'Multiplicaste gramos por N<sub>A</sub>. Esa constante cuenta partículas por mol, no por gramo.');
    E(m*M*NA, 'En el primer paso multiplicaste por la masa molar. Para pasar de g a mol se divide.');
    E(n, 'Llegaste a los moles. Falta el segundo paso: multiplicar por 6.022 × 10<sup>23</sup>.');
    break; }
  case 'mV': {
    const m = redondea(nR*M), md = m*factorM, n = m/M; resp = n*R_ATM*c.T/c.P; unidad = 'L'; ref = VM;
    texto = `¿Qué volumen ocupan <b>${num(md)} ${mgkg}</b> de ${s.n}, ${F}, como gas ideal a <b>${c.txt}</b>?`;
    pq = '¿Será mayor o menor que 22.4 L?'; pO = ['Menor que 22.4 L','Mayor que 22.4 L'];
    pistas.push('Primero convierte la masa en moles.', 'Después usa '+(c.tpn?'22.4 L/mol.':'<i>V</i> = <i>nRT</i> / <i>P</i>, con T en kelvin y P en atm.'));
    if (mgkg !== 'g') pasos.push({t:'Convierte la masa a gramos', h:`${num(md)} ${mgkg} = <b>${num(m)} g</b>`, v:vC(md,m)});
    pasoMM();
    pasos.push({t:'De masa a mol', h:`${num(m)} ${tach('g')} × ${fr('1 mol', `${Mt} ${tach('g')}`)} = <b>${num(n,4)} mol</b>`, v:`Pasa de masa a mol: divide ${num(m)} g entre ${Mt}, y obtienes ${num(n,4)} mol.`});
    pasoGas();
    pasos.push({t:'De mol a volumen', h: c.tpn ? `${num(n,4)} ${tach('mol')} × ${fr('22.414 L', `1 ${tach('mol')}`)} = <b>${num(resp)} L</b>` : `<i>V</i> = ${fr(`${num(n,4)} × 0.08206 × ${c.T.toFixed(2)}`, num(c.P,4))} = <b>${num(resp)} L</b>`, v: c.tpn ? `En estas condiciones, cada mol ocupa 22.4 L. Multiplica, y obtienes ${num(resp)} L.` : `${vGV} Al sustituir los valores, el volumen es de ${num(resp)} L.`});
    if (mgkg !== 'g') E(resp*factorM, `Usaste la masa en ${mgkg}. Convierte primero a gramos.`);
    erroresGas().forEach(([r,t]) => E(resp*r, t));
    E(resp*M, 'Usaste los gramos como si fueran moles. Divide primero entre la masa molar.');
    E(n, 'Esos son los moles. Falta convertirlos en volumen.');
    break; }
  case 'Vm': {
    const Vmc = R_ATM*c.T/c.P, V = redondea(nR*Vmc), n = V/Vmc; resp = n*M; unidad = 'g'; ref = M;
    texto = `¿Cuál es la masa de <b>${num(V)} L</b> de ${s.n} gaseoso, ${F}, medidos a <b>${c.txt}</b>?`;
    pq = '¿El resultado será mayor o menor que la masa de 1 mol?'; pO = ['Menor que la de 1 mol','Mayor que la de 1 mol'];
    pistas.push('Primero averigua cuántos moles de gas hay.', (c.tpn?'<i>n</i> = <i>V</i> / 22.4 L/mol':'<i>n</i> = <i>PV</i> / <i>RT</i>')+', y luego <i>m</i> = <i>n</i> × <i>M</i>.');
    pasoGas();
    pasos.push({t:'De volumen a mol', h: c.tpn ? `${num(V)} ${tach('L')} × ${fr('1 mol', `22.414 ${tach('L')}`)} = <b>${num(n,4)} mol</b>` : `<i>n</i> = ${fr(`${num(c.P,4)} × ${num(V)}`, `0.08206 × ${c.T.toFixed(2)}`)} = <b>${num(n,4)} mol</b>`, v: c.tpn ? `En estas condiciones, cada mol de gas ocupa 22.4 L. Divide ${num(V)} L entre ese volumen, y obtienes ${num(n,4)} mol.` : `${vGn} Al sustituir los valores, obtienes ${num(n,4)} mol.`});
    pasoMM();
    pasos.push({t:'De mol a masa', h:`${num(n,4)} ${tach('mol')} × ${fr(`${Mt} g`, `1 ${tach('mol')}`)} = <b>${num(resp)} g</b>`, v:`Por último, pasa de mol a masa: multiplica ${num(n,4)} por ${Mt}, y el resultado es ${num(resp)} g.`});
    erroresGas().forEach(([r,t]) => E(resp/r, t));
    E(n, 'Llegaste a los moles. Falta multiplicar por la masa molar.');
    E(V*M, 'Multiplicaste litros por la masa molar. Pasa primero de volumen a moles.');
    break; }
  }
  // Errores comunes de masa molar
  if (['nm','mn','mN','mV','Vm'].includes(tipo)){
    const dir = (tipo === 'nm' || tipo === 'Vm');
    if (mm1) E(dir ? resp*mm1/M : resp*M/mm1, `Usaste la masa de un átomo. El ${s.n} es diatómico: la molécula es ${F} y su masa molar es ${Mt} g/mol.`);
    else if (Math.abs(Msin-M) > .01) E(dir ? resp*Msin/M : resp*M/Msin, `La masa molar no incluye los subíndices. Para ${F}: ${sm} = ${Mt} g/mol.`);
  }
  let dato;
  if (['nN','Nn','nA','nV','Vn'].includes(tipo)) dato = tipo[1] === 'V' || tipo[0] === 'V' ? (c.tpn ? 'Volumen molar a 0 °C y 1 atm: 22.4 L/mol' : 'R = 0.08206 L·atm/(mol·K)') : '<i>N</i><sub>A</sub> = 6.022 × 10<sup>23</sup> mol<sup>−1</sup>';
  else if (nivel === 1) dato = `<i>M</i>(${F}) = ${Mt} g/mol` + (c ? '. Volumen molar: 22.4 L/mol' : '') + (tipo === 'mN' ? '. <i>N</i><sub>A</sub> = 6.022 × 10<sup>23</sup> mol<sup>−1</sup>' : '');
  else if (nivel === 2) dato = 'Masas atómicas: ' + Object.keys(comp).map(e => `${e} ${am(e)}`).join(', ') + (c ? '. R = 0.08206 L·atm/(mol·K)' : '');
  else dato = 'Consulta las masas atómicas en la tabla si las necesitas.';
  return {tipo, nivel, s, texto, resp, unidad, pasos, pistas, err, dato,
          pred:{q:pq, o:pO, ref, ok: resp > ref ? 1 : 0}, clave: tipo+'|'+s.f};
}

/* Evalúa la respuesta y devuelve un diagnóstico útil. */
function evaluar(p, x){
  if (cerca(x, p.resp)) return {ok:true};
  for (const e of p.err) if (cerca(x, e.v, .015)) return {ok:false, m:e.m, tipo:'concepto'};
  const lg = Math.log10(x/p.resp), k = Math.round(lg);
  if (x > 0 && k !== 0 && Math.abs(lg-k) < .009) return {ok:false, m:'Las cifras son correctas, pero la potencia de 10 no. Revisa el exponente o la posición del punto decimal.', tipo:'potencia'};
  if (x > 0 && cerca(x, p.resp, .08)) return {ok:false, m:'Estás muy cerca. El camino es correcto; revisa el redondeo: conserva al menos 4 cifras en los pasos intermedios.', tipo:'redondeo'};
  const d = (x > p.pred.ref ? 1 : 0) !== p.pred.ok;
  return {ok:false, m: d ? 'Ese tamaño no es razonable. Vuelve a la pregunta de estimación y decide si toca multiplicar o dividir.' : 'El orden de magnitud es posible, pero el número no coincide. Escribe el factor con sus unidades y comprueba que se cancelen.', tipo:'otro'};
}

/* Selección sin repeticiones cercanas: evita la misma sustancia y rota los tipos. */
class Ronda {
  constructor(grupo, nivel, total = 8, recientes = []){ this.grupo=grupo; this.nivel=nivel; this.total=total; this.rec=recientes.slice(-12); this.bolsa=[]; this.i=0; }
  siguiente(){
    if (!this.bolsa.length) this.bolsa = baraja(tiposDe(this.grupo, this.nivel));
    const t = this.bolsa.pop(); let p;
    for (let k=0;k<40;k++){ p = crearProblema(t, this.nivel); const u = this.rec.slice(-3).map(c => c.split('|')[1]); if (!this.rec.includes(p.clave) && !u.includes(p.s.f)) break; }
    this.rec.push(p.clave); if (this.rec.length > 12) this.rec.shift(); this.i++; return p;
  }
}
if (typeof module !== 'undefined') Object.assign(globalThis, {TIPOS,GRUPOS,NIVELES,tiposDe,crearProblema,evaluar,Ronda,cerca});
