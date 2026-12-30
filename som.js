// Sons e musica gerados no navegador (WebAudio), sem arquivos.
const CHAVE_SOM = 'liga-da-arena-som';
const som = (() => {
  let ajustes = { efeitos: 0.7, musica: 0.35 };
  try { Object.assign(ajustes, JSON.parse(localStorage.getItem(CHAVE_SOM))); } catch (_) {}
  let ac = null, saida = {}, chiado = null, passoMusica = 0, proximo = 0, calado = false;
  const ultimo = {};

  function ligar() {
    if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
    const Contexto = window.AudioContext || window.webkitAudioContext;
    if (!Contexto) return;
    ac = new Contexto();
    for (const k of ['efeitos', 'musica']) {
      saida[k] = ac.createGain();
      saida[k].gain.value = ajustes[k];
      saida[k].connect(ac.destination);
    }
    chiado = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
    const d = chiado.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    proximo = ac.currentTime + 0.1;
    setInterval(tocarMusica, 60);
  }

  function envelope(t, dur, vol, destino) {
    const g = ac.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    g.connect(saida[destino]);
    return g;
  }

  // nota com a frequencia escorregando de f ate fim
  function tom(f, dur, vol, { onda = 'square', fim = f, atraso = 0, destino = 'efeitos', quando } = {}) {
    const t = (quando ?? ac.currentTime) + atraso, o = ac.createOscillator();
    o.type = onda;
    o.frequency.setValueAtTime(f, t);
    o.frequency.exponentialRampToValueAtTime(Math.max(20, fim), t + dur);
    o.connect(envelope(t, dur, vol, destino));
    o.start(t); o.stop(t + dur + 0.02);
  }

  function ruido(dur, vol, { tipo = 'lowpass', f = 1200, fim = f, atraso = 0 } = {}) {
    const t = ac.currentTime + atraso, o = ac.createBufferSource(), filtro = ac.createBiquadFilter();
    o.buffer = chiado;
    filtro.type = tipo;
    filtro.frequency.setValueAtTime(f, t);
    filtro.frequency.exponentialRampToValueAtTime(Math.max(40, fim), t + dur);
    o.connect(filtro); filtro.connect(envelope(t, dur, vol, 'efeitos'));
    o.start(t, Math.random() * 0.5); o.stop(t + dur + 0.02);
  }

  // [intervalo minimo entre repeticoes em ms, receita]
  const SONS = {
    tiro: [60, () => { ruido(0.28, 0.5, { f: 3800, fim: 200 }); tom(130, 0.18, 0.35, { onda: 'sine', fim: 40 }); }],
    recarga: [200, () => { for (const a of [0, 0.22, 0.34]) ruido(0.05, 0.16, { tipo: 'bandpass', f: 2600, atraso: a }); }],
    flecha: [60, () => { tom(520, 0.12, 0.14, { onda: 'triangle', fim: 140 }); ruido(0.16, 0.1, { tipo: 'highpass', f: 2000, fim: 5000 }); }],
    espada: [70, () => ruido(0.14, 0.22, { tipo: 'bandpass', f: 700, fim: 4200 })],
    martelo: [90, () => { ruido(0.16, 0.2, { tipo: 'bandpass', f: 300, fim: 1400 }); tom(90, 0.2, 0.3, { onda: 'sine', fim: 45, atraso: 0.06 }); }],
    cura: [250, () => [523, 659, 784].forEach((f, i) => tom(f, 0.22, 0.07, { onda: 'sine', atraso: i * 0.07 }))],
    sino: [200, () => [392, 587, 988].forEach((f, i) => tom(f, 0.9 - i * 0.2, 0.14 - i * 0.03, { onda: 'sine' }))],
    pipa: [150, () => ruido(0.45, 0.14, { tipo: 'bandpass', f: 2400, fim: 500 })],
    enxame: [300, () => { for (const f of [180, 196]) tom(f, 0.6, 0.06, { onda: 'sawtooth', fim: f * 1.15 }); }],
    cavar: [150, () => ruido(0.3, 0.25, { f: 700, fim: 120 })],
    estouro: [90, () => { ruido(0.35, 0.55, { f: 2200, fim: 90 }); tom(95, 0.3, 0.4, { onda: 'sine', fim: 30 }); ruido(0.18, 0.2, { tipo: 'bandpass', f: 700, fim: 250, atraso: 0.08 }); }],
    golpe: [60, () => { ruido(0.035, 0.34, { tipo: 'highpass', f: 2600, fim: 1500 }); ruido(0.08, 0.26, { f: 1400, fim: 200 }); tom(190, 0.08, 0.2, { onda: 'sine', fim: 70 }); }], // estalo seco
    pancada: [110, () => { ruido(0.05, 0.45, { tipo: 'highpass', f: 2000, fim: 900 }); ruido(0.18, 0.4, { f: 900, fim: 90 }); tom(120, 0.22, 0.5, { onda: 'sine', fim: 35 }); }],
    rebitadeira: [80, () => { for (const a of [0, 0.045, 0.09]) { ruido(0.03, 0.26, { tipo: 'bandpass', f: 3000, atraso: a }); tom(240, 0.035, 0.14, { fim: 120, atraso: a }); } }],
    tinido: [70, () => { tom(2100, 0.09, 0.09, { onda: 'triangle', fim: 1700 }); tom(3150, 0.07, 0.05, { onda: 'sine', atraso: 0.03 }); }],
    cravada: [200, () => { ruido(0.12, 0.4, { tipo: 'lowpass', f: 700 }); tom(160, 0.3, 0.3, { fim: 45 }); tom(90, 1.8, 0.14, { onda: 'sawtooth', fim: 230, atraso: 0.08 }); }],
    implosao: [200, () => { ruido(0.45, 0.45, { tipo: 'lowpass', f: 1400 }); tom(320, 0.5, 0.3, { fim: 35 }); tom(1200, 0.2, 0.12, { onda: 'triangle', fim: 300 }); }],
    torreta: [70, () => { ruido(0.05, 0.3, { tipo: 'highpass', f: 1800, fim: 900 }); tom(160, 0.07, 0.22, { fim: 60 }); ruido(0.09, 0.14, { f: 900, fim: 200 }); }],
    montar: [200, () => { for (const a of [0, 0.13, 0.24, 0.42]) { ruido(0.05, 0.22, { tipo: 'bandpass', f: 1900, atraso: a }); tom(420 + a * 500, 0.05, 0.08, { atraso: a }); } }],
    // especiais: camadas de grave, estalo e cauda de detritos
    baque: [120, () => { tom(70, 0.55, 0.6, { onda: 'sine', fim: 26 }); ruido(0.05, 0.5, { tipo: 'highpass', f: 1600, fim: 700 }); ruido(0.5, 0.4, { f: 700, fim: 60 }); for (const a of [0.14, 0.21, 0.31, 0.4]) ruido(0.04, 0.12, { tipo: 'bandpass', f: 900 + a * 2000, atraso: a }); }],
    metal: [120, () => { tom(880, 0.5, 0.12, { onda: 'triangle', fim: 840 }); tom(1370, 0.35, 0.08, { onda: 'sine', fim: 1320 }); ruido(0.04, 0.35, { tipo: 'highpass', f: 3000 }); tom(110, 0.25, 0.4, { onda: 'sine', fim: 40 }); }],
    trovoada: [90, () => { ruido(0.07, 0.6, { tipo: 'highpass', f: 3000, fim: 900 }); ruido(0.9, 0.45, { f: 500, fim: 45, atraso: 0.04 }); tom(55, 0.8, 0.45, { onda: 'sine', fim: 28, atraso: 0.03 }); }],
    labareda: [200, () => { ruido(0.8, 0.4, { tipo: 'bandpass', f: 350, fim: 1500 }); ruido(0.6, 0.3, { f: 900, fim: 100, atraso: 0.1 }); for (const a of [0.15, 0.27, 0.34, 0.5]) ruido(0.025, 0.2, { tipo: 'highpass', f: 2500, atraso: a }); }],
    gelo_quebra: [120, () => { ruido(0.2, 0.3, { tipo: 'highpass', f: 4000, fim: 2000 }); for (const a of [0, 0.05, 0.11, 0.18]) tom(2400 + a * 6000, 0.09, 0.07, { onda: 'sine', atraso: a }); tom(130, 0.2, 0.25, { onda: 'sine', fim: 60 }); }],
    arranque: [150, () => { ruido(0.4, 0.35, { tipo: 'bandpass', f: 400, fim: 2600 }); tom(90, 0.3, 0.3, { onda: 'sine', fim: 45 }); }],
    gosma: [150, () => { ruido(0.3, 0.35, { f: 600, fim: 150 }); tom(140, 0.35, 0.3, { onda: 'sine', fim: 40 }); tom(300, 0.12, 0.1, { fim: 90, atraso: 0.12 }); }],
    aurea: [200, () => { [262, 392, 523].forEach((f, i) => tom(f, 1.1, 0.09, { onda: 'sine', fim: f * 1.01, atraso: i * 0.05 })); ruido(0.7, 0.08, { tipo: 'highpass', f: 3500, fim: 6000 }); }],
    esquiva: [120, () => ruido(0.12, 0.12, { tipo: 'highpass', f: 1200, fim: 4000 })],
    rolar: [100, () => ruido(0.2, 0.12, { f: 500, fim: 1500 })],
    morte: [80, () => tom(330, 0.35, 0.14, { fim: 70 })],
    queda: [80, () => { ruido(0.22, 0.3, { f: 420, fim: 90 }); tom(80, 0.16, 0.25, { onda: 'sine', fim: 40 }); }],
    round: [500, () => [392, 523].forEach((f, i) => tom(f, 0.18, 0.12, { atraso: i * 0.14 }))],
    vitoria: [500, () => [523, 659, 784, 1047].forEach((f, i) => tom(f, i === 3 ? 0.6 : 0.16, 0.13, { atraso: i * 0.13 }))],
    derrota: [500, () => [392, 330, 262, 196].forEach((f, i) => tom(f, i === 3 ? 0.6 : 0.2, 0.13, { onda: 'triangle', atraso: i * 0.17 }))],
    clique: [30, () => tom(660, 0.05, 0.07, { fim: 880 })],
    moeda: [100, () => { tom(988, 0.08, 0.1); tom(1319, 0.2, 0.1, { atraso: 0.08 }); }],
  };

  function tocar(nome) {
    if (!ac || calado || !ajustes.efeitos || !SONS[nome]) return; // som que falta nunca pode parar o jogo
    const [espera, receita] = SONS[nome], agora = performance.now();
    if (agora - (ultimo[nome] || 0) < espera) return;
    ultimo[nome] = agora;
    receita();
  }

  // musica dos menus: baixo e melodia curtos em la menor; fica de fora durante a luta
  const BAIXO = [110, 0, 110, 0, 87, 0, 87, 0, 131, 0, 131, 0, 98, 0, 98, 0];
  const MELODIA = [440, 0, 0, 523, 0, 494, 0, 0, 392, 0, 440, 0, 330, 0, 0, 0,
    440, 0, 523, 0, 659, 0, 0, 587, 523, 0, 494, 0, 392, 0, 0, 0];
  function tocarMusica() {
    const emLuta = document.getElementById('luta').classList.contains('visivel');
    while (proximo < ac.currentTime + 0.2) {
      if (ajustes.musica && !emLuta) {
        const b = BAIXO[passoMusica % BAIXO.length], m = MELODIA[passoMusica % MELODIA.length];
        if (b) tom(b, 0.3, 0.16, { onda: 'triangle', destino: 'musica', quando: proximo });
        if (m) tom(m, 0.34, 0.05, { destino: 'musica', quando: proximo });
      }
      passoMusica++;
      proximo += 0.21;
    }
    proximo = Math.max(proximo, ac.currentTime);
  }

  function ajustar(k, v) {
    ajustes[k] = v;
    if (saida[k]) saida[k].gain.value = v;
    try { localStorage.setItem(CHAVE_SOM, JSON.stringify(ajustes)); } catch (_) {}
  }

  return { ligar, tocar, ajustar, ajustes, calar: v => { calado = v; } };
})();
