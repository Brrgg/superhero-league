// Uma queda para cada heroi: so o corpo caindo (e a poeira do tombo), para nao parecer habilidade.
// Cada queda e uma lista de poses no tempo; tudo sai do tempo desde a morte, sem estado guardado.
const Morte = (() => {
  const RAD = Math.PI / 180;
  const limita = v => Math.max(0, Math.min(1, v));
  const CURVA = { s: t => t * t * (3 - 2 * t), cai: t => t * t, sobe: t => 1 - (1 - t) * (1 - t), l: t => t };

  // pose: r = corpo inteiro girando nos pes (graus, + para a frente), b = tronco dobrando no quadril,
  // k = joelhos dobrados (0 a 1), x = avanco, y = altura do chao, ex/ey = esticar, m = eixo do giro (altura)
  const EM_PE = { r: 0, b: 0, k: 0, x: 0, y: 0, ex: 1, ey: 1, m: 0 };
  // cada passo: [instante, o que muda, curva]
  const QUEDAS = {
    zenite: [ // jogado para tras, quica duas vezes de costas
      [0.12, { r: -20, b: -12, k: 0.2 }], [0.42, { r: -70, x: -16, y: 22 }, 'sobe'], [0.66, { r: -90, b: 0, k: 0, x: -26, y: 5 }, 'cai'],
      [0.84, { r: -82, x: -32, y: 18 }, 'sobe'], [1.02, { r: -90, x: -37, y: 5 }, 'cai'], [1.15, { x: -40, y: 11 }, 'sobe'], [1.28, { x: -42, y: 5 }, 'cai']],
    baluarte: [ // ajoelha, pensa um pouco e tomba de cara
      [0.45, { k: 1, b: 8 }, 'cai'], [0.62, { b: -4 }], [1.15, { b: 18 }], [1.55, { r: 90, b: 0, y: 6, x: -6 }, 'cai'], [1.68, { r: 84 }, 'sobe'], [1.8, { r: 90 }, 'cai']],
    vulto: [ // as pernas cedem e ele desaba sentado, escorregando para tras
      [0.35, { k: 0.7, b: 35 }, 'cai'], [0.55, { k: 0.55, b: 22 }, 'sobe'], [0.95, { k: 1, b: 30 }, 'cai'], [1.3, { b: -40 }], [1.65, { r: -90, b: 0, k: 0.3, y: 6 }, 'cai'], [1.78, { y: 9 }, 'sobe'], [1.9, { y: 6 }, 'cai']],
    prisma: [ // desmaio de novela: rodopia, leva o corpo para tras e deita
      [0.2, { ex: 0.2, y: 3 }], [0.4, { ex: -1 }], [0.6, { ex: 0.2 }], [0.8, { ex: 1, y: 0 }], [1.1, { b: -35, k: 0.25 }], [1.55, { r: -90, b: 0, k: 0, y: 6 }, 'cai'], [1.68, { r: -86 }, 'sobe'], [1.8, { r: -90 }, 'cai']],
    colosso: [ // cambaleia para frente e para tras e despenca pesado
      [0.3, { r: 14, x: 8 }], [0.65, { r: -14, x: -4 }], [1.0, { r: 9, x: 6 }], [1.25, { r: -3, x: 3 }], [1.75, { r: 90, y: 8 }, 'cai'], [1.92, { r: 80, y: 13 }, 'sobe'], [2.08, { r: 90, y: 8 }, 'cai']],
    abissal: [ // treme como gelatina e se esparrama
      [0.15, { ey: 1.3, ex: 0.75 }], [0.32, { ey: 0.75, ex: 1.25 }], [0.5, { ey: 1.15, ex: 0.88, b: -10 }], [0.68, { ey: 0.88, ex: 1.12, b: 8 }], [1.3, { ey: 0.32, ex: 1.65, b: 0 }, 'cai'], [1.45, { ey: 0.4, ex: 1.55 }, 'sobe'], [1.6, { ey: 0.3, ex: 1.68 }, 'cai']],
    bigorna: [ // cai sentado, fica um instante e deita para tras
      [0.12, { y: 9, b: -6 }, 'sobe'], [0.4, { y: 0, k: 1, b: 14, x: -6 }, 'cai'], [0.52, { y: 4 }, 'sobe'], [0.64, { y: 0 }, 'cai'], [1.2, { b: 6 }], [1.6, { r: -90, b: 0, k: 0.4, y: 7 }, 'cai'], [1.75, { r: -83 }, 'sobe'], [1.9, { r: -90 }, 'cai']],
    aurora: [ // desfalece devagar, arqueando para tras
      [0.6, { b: -28, y: 5 }], [1.1, { b: -45, k: 0.6, y: 0 }], [1.9, { r: -90, b: -8, k: 0.1, y: 6 }], [2.2, { b: 0 }]],
    estalo: [ // tropeca correndo e desliza de cara
      [0.14, { r: 12, x: 6 }, 'l'], [0.26, { r: -6, x: 12, y: 5 }, 'l'], [0.4, { r: 20, x: 18, y: 0 }, 'l'], [0.65, { r: 90, x: 25, y: 7, k: 0.3 }, 'cai'], [1.25, { x: 36, k: 0 }, 'sobe']],
    geada: [ // fica dura, balanca na ponta dos pes e cai de tabua para a frente
      [0.3, { r: -7 }], [0.6, { r: 6 }], [0.85, { r: -4 }], [1.05, { r: 2 }], [1.55, { r: 90, y: 6 }, 'cai'], [1.7, { r: 77 }, 'sobe'], [1.85, { r: 90 }, 'cai'], [1.94, { r: 86 }, 'sobe'], [2.02, { r: 90 }, 'cai']],
    brasa: [ // de joelhos, olha para o ceu e cai de costas
      [0.35, { k: 1 }, 'cai'], [0.75, { b: -30 }], [1.2, { b: -38 }], [1.65, { r: -90, b: 0, k: 0.5, y: 6 }, 'cai'], [1.8, { r: -83, k: 0.2 }, 'sobe'], [1.95, { r: -90, k: 0 }, 'cai']],
    cerne: [ // range e tomba para tras como arvore
      [0.25, { r: 4 }], [0.5, { r: -3 }], [0.75, { r: 3 }], [1.0, { r: -5 }], [1.8, { r: -90, y: 8 }, 'cai'], [1.98, { r: -81, y: 12 }, 'sobe'], [2.14, { r: -90, y: 8 }, 'cai']],
    mariposa: [ // cai como folha, balancando de um lado para o outro
      [0.3, { y: 24, r: -18 }, 'sobe'], [0.7, { y: 17, r: 24, x: 11 }], [1.1, { y: 11, r: -30, x: -9 }], [1.5, { y: 6, r: 34, x: 7 }], [1.9, { y: 5, r: -90, x: -2 }]],
    rebite: [ // senta, o tronco despenca para a frente e ele rola de lado
      [0.35, { k: 1, x: -4 }, 'cai'], [0.5, { y: 3 }, 'sobe'], [0.62, { y: 0 }, 'cai'], [1.0, { b: 75 }, 'cai'], [1.1, { b: 66 }, 'sobe'], [1.22, { b: 75 }, 'cai'], [1.6, { b: 75 }], [1.95, { r: 90, b: 15, k: 0.5, y: 7 }, 'cai']],
    zeus: [ // tres passos cambaleando para tras e desaba
      [0.2, { x: -8, y: 6, r: -8 }, 'sobe'], [0.34, { x: -13, y: 0 }, 'cai'], [0.54, { x: -20, y: 5, r: -12 }, 'sobe'], [0.68, { x: -24, y: 0 }, 'cai'], [0.9, { x: -30, y: 4, r: -18 }, 'sobe'], [1.04, { x: -33, y: 0 }, 'cai'],
      [1.3, { r: -6, b: 22 }], [1.75, { r: -90, b: 0, y: 6, x: -30 }, 'cai'], [1.9, { r: -84 }, 'sobe'], [2.02, { r: -90 }, 'cai']],
    nebula: [ // mortal para tras e aterrissa de costas
      [0.15, { k: 0.6 }], [0.42, { m: 26, r: -180, x: -14, y: 34, k: 0.3 }, 'sobe'], [0.72, { r: -360, x: -26, y: 6, k: 0 }, 'cai'], [0.9, { m: 0, r: -450, x: -28, y: 6 }, 'cai'], [1.04, { y: 14 }, 'sobe'], [1.18, { y: 6 }, 'cai']],
    yara: [ // cai num joelho, tenta levantar, nao aguenta e vai de frente
      [0.3, { k: 0.8, b: 24 }, 'cai'], [0.7, { b: 30 }], [1.15, { k: 0.2, b: 4, y: 0 }], [1.35, { b: -5 }], [1.6, { k: 0.9, b: 28 }, 'cai'], [2.0, { r: 90, b: 0, k: 0, y: 6 }, 'cai'], [2.15, { y: 9 }, 'sobe'], [2.28, { y: 6 }, 'cai']],
    colmeia: [ // dois pulinhos tonto e cai com o bumbum para cima
      [0.18, { y: 14, r: -10 }, 'sobe'], [0.34, { y: 0, k: 0.3 }, 'cai'], [0.54, { y: 11, r: 10, k: 0 }, 'sobe'], [0.7, { y: 0, r: 0, k: 0.4 }, 'cai'], [1.15, { b: 100, k: 0.5, x: 4 }, 'cai'], [1.28, { b: 92 }, 'sobe'], [1.4, { b: 103 }, 'cai'], [2.0, { x: 6 }], [2.3, { r: 18, b: 92 }]],
    nox: [ // encolhe no proprio manto
      [0.3, { b: -18 }], [0.7, { ey: 0.8, ex: 1.15, b: 10 }], [1.4, { ey: 0.3, ex: 1.5, b: 0 }, 'cai'], [1.55, { ey: 0.36, ex: 1.42 }, 'sobe'], [1.7, { ey: 0.3, ex: 1.5 }, 'cai']],
    gepeto: [ // desmonta como uma marionete sem fios
      [0.25, { k: 0.4, b: 25 }, 'cai'], [0.5, { b: -20 }], [0.85, { k: 1, b: 55 }, 'cai'], [1.4, { r: 90, b: 0, k: 0.3, y: 6 }, 'cai'], [1.52, { r: 82 }, 'sobe'], [1.65, { r: 90 }, 'cai']],
    kyrion: [ // ajoelha apoiado e cai de costas
      [0.35, { k: 1, b: 16 }, 'cai'], [1.0, { b: 24 }], [1.4, { b: -20 }], [1.85, { r: -90, b: 0, k: 0.2, y: 6 }, 'cai'], [1.98, { r: -84 }, 'sobe'], [2.1, { r: -90 }, 'cai']],
    sol: [ // pirueta, cai de joelhos e vai para a frente
      [0.18, { y: 10, ex: 0.15 }, 'sobe'], [0.34, { ex: -1, y: 14 }], [0.5, { ex: 0.15, y: 9 }], [0.68, { ex: 1, y: 0 }, 'cai'], [1.0, { k: 1, b: -10 }, 'cai'], [1.45, { b: 12 }], [1.85, { r: 90, b: 0, k: 0.2, y: 6 }, 'cai'], [1.97, { y: 10 }, 'sobe'], [2.1, { y: 6 }, 'cai']]
  };
  // poeira de cada batida no chao: [instante, onde (a partir dos pes), forca]
  const POEIRA = {
    zenite: [[0.66, -54, 1], [1.02, -65, 0.6]], baluarte: [[0.45, 0, 0.6], [1.55, 22, 1.2]], vulto: [[0.95, 0, 0.6], [1.65, -28, 0.9]],
    prisma: [[1.55, -30, 1]], colosso: [[1.75, 36, 1.8]], abissal: [[1.3, 0, 1]], bigorna: [[0.4, -6, 1], [1.6, -34, 1]],
    aurora: [[1.9, -28, 0.6]], estalo: [[0.65, 52, 1.1], [0.95, 62, 0.8]], geada: [[1.55, 30, 1.1]], brasa: [[0.35, 0, 0.5], [1.65, -28, 1]],
    cerne: [[1.8, -38, 1.8]], mariposa: [[1.9, -26, 0.5]], rebite: [[0.35, -4, 0.7], [1.95, 24, 0.9]], zeus: [[0.34, -13, 0.5], [0.68, -24, 0.5], [1.04, -33, 0.5], [1.75, -58, 1]],
    nebula: [[0.9, -52, 1.1]], yara: [[0.3, 4, 0.5], [2.0, 30, 1]], colmeia: [[0.34, 0, 0.5], [0.7, 0, 0.5], [1.15, 22, 0.8]], sol: [[1.0, 0, 0.6], [1.85, 28, 0.9]], nox: [[1.4, 0, 0.6]], gepeto: [[0.85, 0, 0.5], [1.4, 28, 0.9]], kyrion: [[0.35, 0, 0.6], [1.85, -28, 1]]
  };

  // completa cada passo com o que veio do anterior
  const LINHAS = {};
  for (const [classe, passos] of Object.entries(QUEDAS)) {
    let pose = { ...EM_PE };
    LINHAS[classe] = [[0, pose, 's'], ...passos.map(([t, muda, curva = 's']) => [t, pose = { ...pose, ...muda }, curva])];
  }

  function poseEm(classe, e) {
    const l = LINHAS[classe];
    let i = 1;
    while (i < l.length && l[i][0] < e) i++;
    if (i === l.length) return l[i - 1][1];
    const [t0, a] = l[i - 1], [t1, b, curva] = l[i], t = CURVA[curva](limita((e - t0) / (t1 - t0))), pose = {};
    for (const c in a) pose[c] = a[c] + (b[c] - a[c]) * t;
    return pose;
  }

  // boneco de pano: canela, coxa, tronco e cabeca, cada parte atrasando e balancando sozinha
  const QUADRIL = 21, JOELHO = 11, PESCOCO = { bigorna: 31, cerne: 37 }, CABECA = { cerne: 14 };
  const teto = (v, m) => Math.max(-m, Math.min(m, v));

  // quanto cada parte dobra alem da pose: o atraso do movimento mais o balanco de cada batida
  function moleza(classe, e, p) {
    const antes = poseEm(classe, Math.max(0, e - 0.09));
    const giro = teto(p.r - antes.r, 45), sobe = teto(p.y - antes.y, 14), anda = teto(p.x - antes.x, 14);
    const m = {
      tronco: -giro * 0.55 - anda * 0.9 + sobe * 0.5, cabeca: -giro * 0.95 - anda * 1.4 - sobe * 1.3,
      coxa: -giro * 0.6 + anda * 1.1, canela: giro * 0.5 + sobe * 1.6, esmaga: 0
    };
    const deitado = Math.abs(p.r) > 45 ? Math.sign(p.r) : 0;
    for (const [quando, , forca] of POEIRA[classe]) {
      const s = e - quando;
      if (s <= 0 || s > 0.9) continue;
      const f = Math.min(1.2, forca) * Math.exp(-s * 5), onda = atraso => s > atraso ? Math.sin((s - atraso) * 17) : 0;
      if (deitado) { // no chao so da para pular para cima, nunca afundar
        const pula = atraso => f * Math.abs(onda(atraso));
        m.tronco -= deitado * 22 * pula(0); m.cabeca -= deitado * 34 * pula(0.05);
        m.coxa += deitado * 30 * pula(0.03); m.canela -= deitado * 22 * pula(0.1);
      } else {
        m.tronco += 15 * f * onda(0); m.cabeca += 28 * f * onda(0.06);
        m.coxa -= 16 * f * Math.abs(onda(0)); m.canela += 30 * f * Math.abs(onda(0));
      }
      m.esmaga += 0.22 * f * Math.exp(-s * 6) * Math.cos(s * 22);
    }
    return m;
  }

  function boneco(u, x, y, p, m) {
    const [folha, coluna, linha] = recorte(u.time, META.anim[u.classe].parado[0], 0);
    const pe = META.peY, meio = META.peX;
    // fatia do desenho entre duas alturas (contadas a partir dos pes), com a origem na altura "eixo"
    const fatia = (de, ate, eixo, x0 = -meio, x1 = META.w - meio) =>
      g.drawImage(folha, coluna + meio + x0, linha + pe - ate, x1 - x0, ate - de, x0, eixo - ate, x1 - x0, ate - de);
    g.save();
    g.translate(x + lado(u) * p.x, y - p.y); g.scale(lado(u), 1);
    g.translate(0, -p.m); g.rotate(p.r * RAD); g.translate(0, p.m);
    g.scale(p.ex * (1 + m.esmaga), p.ey * (1 - m.esmaga));
    if (u.classe === 'abissal') { // gosma: uma peca so, que entorta
      g.transform(1, 0, teto(m.tronco, 30) * -0.012, 1, 0, 0);
      fatia(-6, pe, 0);
      g.restore(); return;
    }
    const perna = 1 - 0.45 * p.k;
    g.translate(0, -QUADRIL * perna);
    // pernas penduradas no quadril: coxa e, nela, a canela
    g.save(); g.rotate((teto(m.coxa, 42) - 28 * p.k) * RAD); g.scale(1, perna);
    g.save(); g.translate(0, QUADRIL - JOELHO); g.rotate((teto(m.canela, 55) + 56 * p.k) * RAD);
    fatia(-6, JOELHO + 1, JOELHO);
    g.restore();
    fatia(JOELHO - 1, QUADRIL, QUADRIL);
    g.restore();
    // tronco e, por cima, a cabeca (armas que passam do pescoco continuam no tronco)
    const pescoco = PESCOCO[u.classe] || 38, larga = CABECA[u.classe] || 9;
    g.rotate((p.b + teto(m.tronco, 38)) * RAD);
    fatia(QUADRIL - 2, pescoco, QUADRIL);
    fatia(pescoco - 1, pe, QUADRIL, -meio, -larga);
    fatia(pescoco - 1, pe, QUADRIL, larga, META.w - meio);
    g.translate(0, QUADRIL - pescoco); g.rotate(teto(m.cabeca, 42) * RAD);
    fatia(pescoco - 2, pe, pescoco, -larga, larga);
    g.restore();
  }

  function poeira(x, y, t, forca) {
    if (t <= 0 || t >= 1) return;
    g.save(); g.globalAlpha *= 0.85 * (1 - t);
    for (let i = 0; i < 12; i++) {
      const a = i / 12 * Math.PI * 2, d = (6 + 20 * CURVA.sobe(t)) * forca, r = (3 + i % 3) * (1 - 0.5 * t) * Math.min(1.3, forca);
      g.fillStyle = i % 2 ? '#e6bd86' : '#f2d3a0';
      g.beginPath(); g.ellipse(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.3 - t * 5, r, r * 0.7, 0, 0, Math.PI * 2); g.fill();
    }
    g.restore();
  }

  return {
    tem: classe => classe in QUEDAS,
    desenhar(u, x, y) {
      const e = Math.max(0, RENASCE - u.t);
      g.save(); g.globalAlpha = limita(u.t / 0.35);
      const pose = poseEm(u.classe, e);
      boneco(u, x, y, pose, moleza(u.classe, e, pose));
      for (const [quando, onde, forca] of POEIRA[u.classe]) poeira(x + lado(u) * onde, y, (e - quando) / 0.45, forca);
      g.restore();
    }
  };
})();
