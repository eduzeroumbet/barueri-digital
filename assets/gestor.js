/* Barueri Digital: centro de comando do gestor (módulos por hash routing) */
(function () {
  'use strict';
  const S = DADOS.simulado, R = DADOS.reais;
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const I = BD.icone, sim = BD.seloSim, real = BD.seloReal, esc = BD.esc;
  const soma = (l, f) => l.reduce((a, x) => a + f(x), 0);
  const media = (l, f) => soma(l, f) / l.length;
  BD.configurarGraficos();

  const MODULOS = [
    { id: 'visao', nome: 'Visão geral', icone: 'grafico', desc: 'A cidade em tempo real: indicadores, mapa e ocorrências' },
    { id: 'receita', nome: 'Receita e Tributos', icone: 'moeda', desc: 'Execução 2025, cobrança inteligente e malha fina do ISS' },
    { id: 'transito', nome: 'Trânsito inteligente', icone: 'semaforo', desc: 'Câmeras LPR, semáforos adaptativos e alertas de placa' },
    { id: 'escolas', nome: 'Escolas conectadas', icone: 'escola', desc: 'Link de internet das 107 escolas municipais' },
    { id: 'saude', nome: 'Saúde em tempo real', icone: 'coracao', desc: 'Filas, equipes e insumos das 22 UBS' },
    { id: 'licitacoes', nome: 'Licitações', icone: 'martelo', desc: 'Funil da Lei 14.133 com análise de risco' },
    { id: 'contratos', nome: 'Contratos e Jurídico', icone: 'balanca', desc: 'Vigências, aditivos, garantias e prazos processuais' },
    { id: 'mapa', nome: 'Mapa de serviços', icone: 'mapa', desc: 'Equipamentos públicos e pedidos abertos em camadas' },
    { id: 'indicadores', nome: 'Indicadores', icone: 'alvo', desc: 'Connected Smart Cities e ODS com metas' },
    { id: 'atendimento', nome: 'Atendimento ao cidadão', icone: 'megafone', desc: 'Pedidos, SLA, satisfação e ranking de secretarias' }
  ];

  // ---------- estado ao vivo ----------
  const vivo = { ocorrencias: [], placas: [], saude: [], alertas: [], naoLidos: 0, pedidosAbertos: soma(S.atendimento.categorias, c => c.abertos), alertasTransito: S.transito.alertasAtivos };
  const ouvintes = {};
  function emitir(tipo, d) { (ouvintes[tipo] || []).slice().forEach(fn => fn(d)); }
  function ouvir(tipo, fn) { (ouvintes[tipo] = ouvintes[tipo] || []).push(fn); aoSair(() => { ouvintes[tipo] = ouvintes[tipo].filter(f => f !== fn); }); }
  let seq = 0;

  function novaOcorrencia(silencioso) {
    const d = BD.gerarDemanda(); d.id = ++seq;
    vivo.ocorrencias.unshift(d); vivo.ocorrencias.length = Math.min(vivo.ocorrencias.length, 40);
    if (!silencioso) { vivo.pedidosAbertos++; emitir('cidadao', d); }
  }
  function novaPlaca(silencioso) {
    const p = BD.gerarPlaca(); p.id = ++seq;
    vivo.placas.unshift(p); vivo.placas.length = Math.min(vivo.placas.length, 30);
    if (!silencioso) {
      if (p.grave) { vivo.alertasTransito++; alerta(`${p.tipo}: placa ${p.placa} em ${p.via}`, 'camera', 'transito'); }
      emitir('placa', p);
    }
  }
  function novaSaude(silencioso) {
    const s = BD.gerarDemandaSaude(); s.id = ++seq;
    vivo.saude.unshift(s); vivo.saude.length = Math.min(vivo.saude.length, 30);
    if (!silencioso) { if (s.prioridade === 'alta') alerta(`${s.ubs}: ${s.texto}`, s.icone, 'saude'); emitir('saude', s); }
  }
  for (let i = 0; i < 6; i++) novaOcorrencia(true);
  for (let i = 0; i < 4; i++) novaPlaca(true);
  for (let i = 0; i < 5; i++) novaSaude(true);
  BD.aCada(4, 7, () => novaOcorrencia());
  BD.aCada(5, 9, () => novaPlaca());
  BD.aCada(6, 10, () => novaSaude());
  setInterval(() => {
    S.ubs.forEach(u => { u.fila = Math.max(0, u.fila + Math.round(Math.random() * 2 - 1)); u.espera = Math.round(8 + u.fila * 1.9); });
    emitir('ubs');
  }, 5000);
  const CICLO = { verde: 'amarelo', amarelo: 'vermelho', vermelho: 'verde' };
  setInterval(() => { S.semaforos.forEach((s, i) => { if ((i + Math.floor(Date.now() / 3000)) % 3 === 0) s.estado = CICLO[s.estado]; }); emitir('semaforo'); }, 3000);

  // ---------- alertas (sino) ----------
  function alerta(texto, icone, rota) {
    vivo.alertas.unshift({ texto, icone, rota, hora: BD.hora() });
    vivo.alertas.length = Math.min(vivo.alertas.length, 25);
    vivo.naoLidos++;
    desenharAlertas();
  }
  function desenharAlertas() {
    const b = $('#badge');
    b.textContent = vivo.naoLidos > 99 ? '99+' : vivo.naoLidos;
    b.classList.toggle('oculto', vivo.naoLidos === 0);
    $('#lista-alertas').innerHTML = vivo.alertas.length ? vivo.alertas.map(a => `<a class="feed-item" href="#/${a.rota}" style="color:inherit;text-decoration:none">${I(a.icone)}<div><strong>${esc(a.texto)}</strong><div class="meta">${a.hora}</div></div></a>`).join('') : '<p class="peq mut">Nenhum alerta no momento.</p>';
  }
  // alertas iniciais
  S.escolas.filter(e => e.status === 'offline').forEach(e => vivo.alertas.push({ texto: `${e.nome} sem conexão`, icone: 'escola', rota: 'escolas', hora: BD.hora() }));
  S.contratos.filter(c => c.diasParaVencer >= 0 && c.diasParaVencer <= 15).forEach(c => vivo.alertas.push({ texto: `Contrato ${c.numero} vence em ${c.diasParaVencer} dias`, icone: 'documento', rota: 'contratos', hora: BD.hora() }));
  vivo.naoLidos = vivo.alertas.length;

  // ---------- componentes ----------
  function kpi(o) {
    return `<div class="cartao kpi ${o.cor || ''}"><div class="topo-k">${I(o.icone, 'k')}${o.selo || sim()}</div><div class="rot">${o.rot}</div><div class="val" ${o.id ? `id="${o.id}"` : ''}>${o.val}</div>${o.det ? `<div class="det">${o.det}</div>` : ''}</div>`;
  }
  function cab(m, extra) { return `<div class="modulo-cab"><div><h1>${m.nome}</h1><p>${m.desc}</p></div>${extra || ''}</div>`; }
  function topoCartao(titulo, icone, direita) { return `<div class="cartao-topo"><h2>${icone ? I(icone) : ''}${titulo}</h2><div class="selos">${direita || ''}</div></div>`; }
  function pilulaPrio(p) { return `<span class="pilula ${p === 'alta' ? 'critico' : p === 'média' ? 'alerta' : 'neutro'}">${p}</span>`; }
  function itemOcorrencia(d) { return `<div class="feed-item">${I(d.icone)}<div><strong>${esc(d.categoria)}</strong> · ${esc(d.bairro)}<div class="meta">${d.protocolo} · ${d.canal} · ${d.hora}</div></div><div class="acoes">${pilulaPrio(d.prioridade)}</div></div>`; }
  function itemPlaca(p, botao) { return `<div class="feed-item" data-id="${p.id}">${I('camera')}<div><span class="placa">${p.placa}</span> <strong style="color:${p.grave ? '#B91C1C' : '#B45309'}">${esc(p.tipo)}</strong><div class="meta">${p.camera} · ${esc(p.via)} · ${p.hora}</div></div><div class="acoes">${botao ? (p.despachado ? '<span class="pilula ok">viatura a caminho</span>' : `<button class="btn peq ${p.grave ? '' : 'sec'}" data-despachar="${p.id}">Despachar</button>`) : `<span class="pilula ${p.grave ? 'critico' : 'alerta'}">placa</span>`}</div></div>`; }
  function itemSaude(s, botao) { return `<div class="feed-item" data-id="${s.id}">${I(s.icone)}<div><strong>${esc(s.tipo)}</strong>: ${esc(s.texto)}<div class="meta">${esc(s.ubs)} · ${s.hora}</div></div><div class="acoes">${pilulaPrio(s.prioridade)}${botao ? (s.atribuido ? `<span class="pilula ok sem-ponto">${esc(s.atribuido)}</span>` : `<button class="btn peq" data-atribuir="${s.id}">Atribuir</button>`) : ''}</div></div>`; }
  function barraMini(v, max, cor, rotulo) { return `<div class="linha" style="gap:8px"><div class="barra" style="flex:1;min-width:60px"><span style="width:${Math.min(100, v / max * 100)}%;background:${cor || 'var(--azul)'}"></span></div><span class="num" style="min-width:26px;text-align:right">${rotulo || BD.num(v)}</span></div>`; }

  // ---------- ciclo de vida dos módulos ----------
  let limpezas = [];
  const depoisFns = [];
  function depois(fn) { depoisFns.push(fn); }
  function aoSair(fn) { limpezas.push(fn); }
  function mapaEm(id, opts) {
    const m = BD.criarMapa(document.getElementById(id), opts);
    if (m) { setTimeout(() => m.invalidateSize(), 60); aoSair(() => m.remove()); }
    return m;
  }
  const g = (lista, cor, raio, fn) => L.layerGroup(lista.map(x => BD.ponto(x.lat, x.lng, typeof cor === 'function' ? cor(x) : cor, raio, fn(x))));
  const pop = {
    ubs: u => `<b>${esc(u.nome)}</b><br>Fila: ${u.fila} · espera ${u.espera} min<br>Médicos: ${u.medicos}`,
    escola: e => `<b>${esc(e.nome)}</b><br>Link ${e.status}${e.latencia ? ' · ' + e.latencia + ' ms' : ''}<br>${BD.num(e.conectados)} conectados`,
    camera: c => `<b>${c.id}</b> (LPR)<br>${esc(c.via)}<br>${BD.num(c.leiturasHoje)} leituras hoje`,
    wifi: w => `<b>${esc(w.local)}</b><br>${w.usuarios} usuários agora`
  };
  const M = {};

  // ===== a. Visão geral =====
  M.visao = function (m) {
    const arrec = soma(S.arrecadacao2026, x => x.valor);
    const online = S.escolas.filter(e => e.status === 'online').length;
    const venc60 = S.contratos.filter(c => c.diasParaVencer >= 0 && c.diasParaVencer <= 60).length;
    const licRisco = S.licitacoes.filter(l => l.riscos.length).length;
    const iptu = R.execucao2025.itens[1];
    depois(() => {
      const mapa = mapaEm('mapa-geral');
      if (mapa) {
        const vivoG = L.layerGroup(vivo.ocorrencias.map(d => BD.ponto(d.lat, d.lng, '#F59E0B', 6, `<b>${esc(d.categoria)}</b><br>${esc(d.bairro)}`)));
        BD.controleCamadas(mapa, $('#cam-geral'), [
          { id: 'ubs', nome: 'UBS', cor: '#EF4444', on: true, grupo: g(S.ubs, '#EF4444', 7, pop.ubs) },
          { id: 'esc', nome: 'Escolas', cor: '#1D4ED8', on: true, grupo: g(S.escolas, e => e.status === 'online' ? '#1D4ED8' : BD.corStatus(e.status), 5, pop.escola) },
          { id: 'cam', nome: 'Câmeras LPR', cor: '#0B2545', on: false, grupo: g(S.cameras, '#0B2545', 5, pop.camera) },
          { id: 'oc', nome: 'Ocorrências ao vivo', cor: '#F59E0B', on: true, grupo: vivoG }
        ]);
        ouvir('cidadao', d => { BD.ponto(d.lat, d.lng, '#F59E0B', 7, `<b>${esc(d.categoria)}</b><br>${esc(d.bairro)} · ${d.hora}`).addTo(vivoG); });
      }
      const feed = $('#feed-geral');
      const desenhar = () => {
        const itens = vivo.ocorrencias.slice(0, 12).map(d => ({ t: d.id, h: itemOcorrencia(d) }))
          .concat(vivo.placas.slice(0, 5).map(p => ({ t: p.id, h: itemPlaca(p) })))
          .concat(vivo.saude.slice(0, 5).map(s => ({ t: s.id, h: itemSaude(s) })))
          .sort((a, b) => b.t - a.t).slice(0, 16);
        feed.innerHTML = itens.map(x => x.h).join('');
        BD.hidratarIcones(feed);
      };
      desenhar();
      ['cidadao', 'placa', 'saude'].forEach(t => ouvir(t, desenhar));
      ouvir('cidadao', () => { $('#k-pedidos').textContent = BD.num(vivo.pedidosAbertos); });
      ouvir('placa', () => { $('#k-transito').textContent = BD.num(vivo.alertasTransito); });
      ouvir('ubs', () => { $('#k-espera').textContent = BD.num(media(S.ubs, u => u.espera), 0) + ' min'; });
      // celular: rótulos curtos (jan, fev...) retos, todos visíveis, com fonte menor
      const celular = window.matchMedia('(max-width: 760px)').matches;
      BD.grafico('g-arrec', {
        type: 'bar',
        data: { labels: S.arrecadacao2026.map(x => x.mes), datasets: [{ label: 'Arrecadação 2026', data: S.arrecadacao2026.map(x => x.valor), backgroundColor: BD.CORES[0], borderRadius: 4, maxBarThickness: 26 }] },
        options: { plugins: { legend: { display: false }, tooltip: { callbacks: { label: c => ' ' + BD.compacto(c.raw) } } }, scales: { y: { ticks: { callback: v => BD.compacto(v) } }, x: { grid: { display: false }, ticks: celular ? { maxRotation: 0, minRotation: 0, autoSkip: false, font: { size: 10 } } : {} } } }
      });
    });
    return cab(m, `<span class="ao-vivo">ao vivo</span>`) + `
      <div class="kpis">
        ${kpi({ icone: 'moeda', rot: 'Arrecadação 2026 (jan a nov)', val: BD.compacto(arrec), det: 'Meta anual de receita tributária: ' + BD.compacto(R.receitaTributaria2026.valor), cor: 'verde' })}
        ${kpi({ icone: 'predio', rot: 'IPTU realizado em 2025', val: BD.pct(iptu.pct), det: BD.compacto(iptu.realizado) + ' de ' + BD.compacto(iptu.previsto), cor: 'ambar', selo: real(R.execucao2025.fonte) })}
        ${kpi({ icone: 'lista', rot: 'Pedidos abertos no 156', val: BD.num(vivo.pedidosAbertos), id: 'k-pedidos', det: 'Atualiza a cada nova solicitação' })}
        ${kpi({ icone: 'relogio', rot: 'Tempo médio de espera nas UBS', val: BD.num(media(S.ubs, u => u.espera), 0) + ' min', id: 'k-espera', det: 'Média das 22 unidades agora' })}
        ${kpi({ icone: 'wifi', rot: 'Escolas online', val: online + ' de ' + R.escolas.valor, det: BD.pct(online / R.escolas.valor * 100) + ' com link estável', cor: 'verde' })}
        ${kpi({ icone: 'alerta', rot: 'Alertas de trânsito ativos', val: BD.num(vivo.alertasTransito), id: 'k-transito', det: 'Câmeras LPR e ocorrências', cor: 'vermelho' })}
        ${kpi({ icone: 'documento', rot: 'Contratos vencendo em 60 dias', val: venc60, det: 'Planejar renovação ou nova licitação', cor: 'ambar' })}
        ${kpi({ icone: 'martelo', rot: 'Licitações com alerta de risco', val: licRisco + ' de ' + S.licitacoes.length, det: 'Ver detalhes em Licitações', cor: 'vermelho' })}
      </div>
      <div class="grade g21">
        <div class="cartao">${topoCartao('Mapa geral da cidade', 'mapa', sim())}<div id="cam-geral"></div><div id="mapa-geral" class="mapa" style="height:420px" role="region" aria-label="Mapa de serviços de Barueri"></div></div>
        <div class="cartao">${topoCartao('Ocorrências ao vivo', 'sino', '<span class="ao-vivo">ao vivo</span>' + sim())}<div class="feed feed-rola feed-vivo" id="feed-geral" aria-live="polite"></div><a class="ver-todas" href="#/transito">Ver todas ${I('seta', '', 16)}</a></div>
      </div>
      <div class="grade g21" style="margin-top:16px">
        <div class="cartao">${topoCartao('Arrecadação mensal 2026', 'barras', sim())}<div class="graf"><canvas id="g-arrec" role="img" aria-label="Gráfico de barras da arrecadação mensal de 2026"></canvas></div></div>
        <div class="cartao">${topoCartao('Cidade em números', 'predio', real('IBGE, LOA 2026, Prefeitura de Barueri e Secretaria de Inovação e Tecnologia'))}
          ${[['População estimada 2024', BD.num(R.populacao2024.valor)], ['Censo 2022', BD.num(R.censo2022.valor)], ['Orçamento 2026', BD.compacto(R.orcamento2026.valor)], ['Estudantes na rede', BD.num(R.estudantes.valor)], ['Profissionais de saúde', BD.num(R.profissionaisSaude.valor)], ['Fibra óptica municipal', R.fibraKm.texto], ['Câmeras de monitoramento', BD.num(R.cameras.valor)]].map(x => `<div class="linha entre" style="padding:7px 0;border-bottom:1px solid #F1F5F9;font-size:13.5px"><span class="mut">${x[0]}</span><b class="num">${x[1]}</b></div>`).join('')}
        </div>
      </div>`;
  };

  // ===== b. Receita e Tributos =====
  M.receita = function (m) {
    const ex = R.execucao2025;
    const iptu = ex.itens[1];
    const gap = iptu.previsto - iptu.realizado;
    const im = S.imoveis;
    const divs = im.filter(x => x.divergencia).map(x => Object.assign({ difPct: (x.areaDetectada / x.areaCadastrada - 1) * 100, iptuAdicional: Math.round(x.valorVenal * (x.areaDetectada / x.areaCadastrada - 1) * 0.55 * 0.01) }, x));
    const comDebito = im.filter(x => x.debito > 0);
    const etapas = [
      ['D-5', 'sino', 'Lembrete', 'Aviso amigável por app e e-mail', im.filter(x => x.debito === 0).length],
      ['D0', 'pix', 'Pix no vencimento', 'QR code Pix enviado no dia', comDebito.filter(x => x.score >= 75).length],
      ['D+15', 'megafone', 'WhatsApp', 'Mensagem com Pix e 2ª via', comDebito.filter(x => x.score >= 58 && x.score < 75).length],
      ['D+60', 'usuarios', 'Negociação', 'Parcelamento com desconto de juros', comDebito.filter(x => x.canal === 'Negociação').length],
      ['D+120', 'martelo', 'Protesto', 'Protesto em cartório e dívida ativa', comDebito.filter(x => x.canal === 'Protesto').length]
    ];
    let filtrados = im;
    depois(() => {
      ex.itens.forEach(x => {
        BD.grafico('g-' + x.imposto.toLowerCase(), {
          type: 'bar',
          data: { labels: ['Previsto', 'Realizado'], datasets: [{ data: [x.previsto, x.realizado], backgroundColor: ['#CBD5E1', x.pct >= 100 ? '#10B981' : '#F59E0B'], borderRadius: 4, maxBarThickness: 46 }] },
          options: { plugins: { legend: { display: false }, tooltip: { callbacks: { label: c => ' ' + BD.brl(c.raw, false) } } }, scales: { y: { beginAtZero: true, ticks: { callback: v => BD.compacto(v), maxTicksLimit: 4 } }, x: { grid: { display: false } } } }
        });
      });
      const faixa = { a: [75, 100], b: [58, 74], c: [35, 57], d: [0, 34] };
      BD.tabela($('#t-imoveis'), {
        dados: im, placeholder: 'Buscar inscrição, bairro ou canal', altura: 420,
        colunas: [
          { chave: 'inscricao', titulo: 'Inscrição', fmt: v => `<span class="num">${v}</span>` },
          { chave: 'bairro', titulo: 'Bairro' },
          { chave: 'valorVenal', titulo: 'Valor venal', dir: true, fmt: v => BD.brl(v, false) },
          { chave: 'debito', titulo: 'Débito', dir: true, fmt: v => v ? BD.brl(v, false) : '<span class="mut">sem débito</span>' },
          { chave: 'score', titulo: 'Score de pagamento', dir: true, fmt: v => barraMini(v, 100, v >= 75 ? 'var(--verde)' : v >= 58 ? 'var(--azul)' : v >= 35 ? 'var(--ambar)' : 'var(--vermelho)') },
          { chave: 'canal', titulo: 'Canal recomendado', fmt: v => `<span class="pilula ${v === 'Protesto' ? 'critico' : v === 'Negociação' ? 'alerta' : v === 'Pix por WhatsApp' ? 'ok' : 'info'} sem-ponto">${v}</span>` },
          { chave: 'divergencia', titulo: 'Cadastro', ordenar: r => r.divergencia ? 1 : 0, fmt: v => v ? '<span class="pilula alerta" title="Área construída maior que a cadastrada detectada por imagem aérea">divergência</span>' : '<span class="mut peq">ok</span>' }
        ],
        filtros: [
          { rotulo: 'Score', opcoes: [{ valor: 'a', rotulo: '75 a 100 (alta)' }, { valor: 'b', rotulo: '58 a 74' }, { valor: 'c', rotulo: '35 a 57' }, { valor: 'd', rotulo: '0 a 34 (baixa)' }], teste: (r, v) => r.score >= faixa[v][0] && r.score <= faixa[v][1] },
          { rotulo: 'Bairro', opcoes: DADOS.bairros.map(b => b.nome), teste: (r, v) => r.bairro === v },
          { rotulo: 'Canal', opcoes: ['Pix por WhatsApp', 'E-mail', 'SMS', 'Negociação', 'Protesto'], teste: (r, v) => r.canal === v }
        ],
        ordem: { col: 4, dir: -1 },
        aoRender: (tb, lista) => { filtrados = lista; const d = soma(lista, x => x.debito); $('#sel-resumo').textContent = `${BD.num(lista.length)} imóveis · ${BD.brl(d, false)} em débito`; }
      });
      $('#disparar').addEventListener('click', () => {
        const n = filtrados.filter(x => x.debito > 0).length;
        BD.toast(n ? `Régua disparada para ${BD.num(n)} imóveis com débito (simulação)` : 'Nenhum imóvel com débito na seleção');
      });
      $('#auto-regua').addEventListener('change', e => BD.toast(e.target.checked ? 'Régua automática ativada' : 'Régua automática pausada'));
      const sl = $('#sl-divida');
      const calc = () => {
        const p = +sl.value, v = R.dividaAtiva2024.valor * p / 100;
        $('#sl-pct').textContent = p + '%';
        $('#sim-valor').textContent = BD.compacto(v);
        $('#sim-iptu').textContent = BD.pct(v / iptu.previsto * 100, 0);
        $('#sim-gap').textContent = BD.num(v / gap, 1) + 'x';
      };
      sl.addEventListener('input', calc); calc();
      BD.tabela($('#t-div'), {
        dados: divs, busca: false, altura: 320, ordem: { col: 4, dir: -1 },
        colunas: [
          { chave: 'inscricao', titulo: 'Inscrição', fmt: v => `<span class="num">${v}</span>` },
          { chave: 'bairro', titulo: 'Bairro' },
          { chave: 'areaCadastrada', titulo: 'Área cadastrada', dir: true, fmt: v => BD.num(v) + ' m²' },
          { chave: 'areaDetectada', titulo: 'Área detectada', dir: true, fmt: (v, r) => `${BD.num(v)} m² <span class="vermelho-t peq forte">+${BD.num(r.difPct, 0)}%</span>` },
          { chave: 'iptuAdicional', titulo: 'IPTU adicional/ano', dir: true, fmt: v => BD.brl(v, false) },
          { chave: 'inscricao', titulo: 'Ação', ordenar: () => 0, fmt: v => `<button class="btn peq sec" data-notificar="${v}">Notificar</button>` }
        ]
      });
      $('#t-div').addEventListener('click', e => { const b = e.target.closest('[data-notificar]'); if (b) { b.outerHTML = '<span class="pilula ok">notificado</span>'; BD.toast('Notificação de revisão cadastral enviada para ' + b.dataset.notificar); } });
      BD.tabela($('#t-malha'), {
        dados: S.malhaISS, busca: false, altura: 360, ordem: { col: 6, dir: -1 },
        colunas: [
          { chave: 'empresa', titulo: 'Empresa' },
          { chave: 'cnpj', titulo: 'CNPJ', fmt: v => `<span class="num peq">${v}</span>` },
          { chave: 'atividade', titulo: 'Atividade' },
          { chave: 'variacaoFaturamento', titulo: 'Faturamento declarado', dir: true, fmt: v => `<span class="vermelho-t forte">${BD.pct(v)}</span>` },
          { chave: 'variacaoNotas', titulo: 'Notas emitidas', dir: true, fmt: v => `<span class="${v >= 0 ? 'verde-t' : 'mut'} forte">${v > 0 ? '+' : ''}${BD.pct(v)}</span>` },
          { chave: 'issPotencial', titulo: 'ISS potencial', dir: true, fmt: v => BD.brl(v, false) },
          { chave: 'indicioScore', titulo: 'Indício', dir: true, fmt: v => barraMini(v, 100, v >= 85 ? 'var(--vermelho)' : 'var(--ambar)') }
        ]
      });
    });
    return cab(m) + `
      <div class="cartao destaque" style="margin-bottom:16px">${I('alerta', 'g')}<div style="flex:1"><h3>IPTU realizou ${BD.pct(iptu.pct)} do previsto: R$ ${BD.num(Math.floor(gap / 1e6))} milhões abaixo da meta em 2025</h3><p class="mut" style="margin:0">Previsto ${BD.brl(iptu.previsto, false)}, realizado ${BD.brl(iptu.realizado, false)}. ISS, ITBI e IRRF ficaram próximos ou acima da meta.</p></div>${real(ex.fonte)}</div>
      <div class="kpis">
        ${kpi({ icone: 'moeda', rot: 'Receita de impostos realizada 2025', val: BD.compacto(ex.receitaImpostosRealizada), det: 'ISS respondeu por ' + BD.pct(ex.itens[0].realizado / ex.receitaImpostosRealizada * 100, 0), cor: 'verde', selo: real(ex.fonte) })}
        ${kpi({ icone: 'documento', rot: 'Dívida ativa (saldo 2024)', val: 'R$ 227,3 mi', det: 'A confirmar no balanço', cor: 'vermelho', selo: real(R.dividaAtiva2024.fonte) })}
        ${kpi({ icone: 'alvo', rot: 'Receita tributária prevista 2026', val: BD.compacto(R.receitaTributaria2026.valor), det: 'LOA de ' + BD.compacto(R.orcamento2026.valor), selo: real(R.receitaTributaria2026.fonte) })}
        ${kpi({ icone: 'camada', rot: 'Divergências cadastrais detectadas', val: divs.length, det: BD.brl(soma(divs, x => x.iptuAdicional), false) + ' por ano em IPTU adicional', cor: 'ambar' })}
      </div>
      <div class="cartao" style="margin-bottom:16px">${topoCartao('Previsto x realizado 2025 por imposto', 'barras', real(ex.fonte))}
        <p class="peq mut" style="margin-top:-6px">Cada imposto na sua própria escala, para comparar a execução sem que o ISS esconda os demais.</p>
        <div class="multiplos">${ex.itens.map(x => `<div class="mult"><div class="linha entre"><b>${x.imposto}</b><span class="pilula ${x.pct >= 100 ? 'ok' : x.pct >= 90 ? 'info' : 'alerta'}">${BD.pct(x.pct)}</span></div><div class="graf peq" style="margin-top:8px"><canvas id="g-${x.imposto.toLowerCase()}" role="img" aria-label="${x.imposto}: previsto ${BD.brl(x.previsto, false)}, realizado ${BD.brl(x.realizado, false)}"></canvas></div><div class="peq mut num" style="margin-top:6px">Realizado ${BD.compacto(x.realizado)} de ${BD.compacto(x.previsto)}</div></div>`).join('')}</div>
      </div>

      <div class="cartao" style="margin-bottom:16px">${topoCartao('Cobrança inteligente do IPTU', 'chip', sim())}
        <p class="peq mut" style="margin-top:-6px">Score de propensão a pagar calculado por histórico, perfil e canal. Cada imóvel recebe o canal de cobrança com maior chance de sucesso e menor custo.</p>
        <div class="linha entre" style="flex-wrap:wrap;margin-bottom:8px"><b class="peq" id="sel-resumo"></b><button class="btn peq" id="disparar">${I('raio')} Disparar régua para a seleção</button></div>
        <div id="t-imoveis"></div>
      </div>

      <div class="grade g2" style="margin-bottom:16px">
        <div class="cartao">${topoCartao('Régua de cobrança automática', 'relogio', sim())}
          <label class="interruptor" style="margin-bottom:14px"><input type="checkbox" id="auto-regua" checked> Automação ativa</label>
          <div class="regua">${etapas.map(e => `<div class="passo">${I(e[1])}<b>${e[0]}</b><span>${e[2]}</span><span>${e[3]}</span><em>${BD.num(e[4])} imóveis</em></div>`).join('')}</div>
        </div>
        <div class="cartao">${topoCartao('Simulador de recuperação da dívida ativa', 'tendencia', real(R.dividaAtiva2024.fonte) + sim())}
          <div class="linha entre"><label for="sl-divida" class="peq forte">Se recuperarmos <span id="sl-pct" class="num">15%</span> da dívida ativa de R$ 227,3 mi</label></div>
          <input type="range" id="sl-divida" min="0" max="60" value="15" aria-label="Percentual de recuperação da dívida ativa">
          <div class="simulador-res">
            <div><b id="sim-valor"></b><span>recuperados para o caixa</span></div>
            <div><b id="sim-iptu"></b><span>da meta de IPTU 2025</span></div>
            <div><b id="sim-gap"></b><span>o déficit do IPTU em 2025</span></div>
          </div>
          <p class="peq mut" style="margin:10px 0 0">Base real: saldo de dívida ativa 2024. Percentuais de recuperação são hipóteses.</p>
        </div>
      </div>

      <div class="grade g2" style="margin-bottom:16px">
        <div class="cartao">${topoCartao('Divergências cadastrais por imagem aérea', 'camada', sim())}<p class="peq mut" style="margin-top:-6px">Área construída maior que a cadastrada, detectada por comparação de imagem aérea com o cadastro imobiliário.</p><div id="t-div"></div></div>
        <div class="cartao">${topoCartao('Malha fina do ISS', 'busca', sim())}<p class="peq mut" style="margin-top:-6px">Empresas com faturamento declarado em queda enquanto a emissão de notas fiscais cresce.</p><div id="t-malha"></div></div>
      </div>

      <div class="cartao info-box">${topoCartao('Atenção: transição da Reforma Tributária', 'alerta', real('Emenda Constitucional 132/2023 e Lei Complementar 214/2025'))}
        <p style="margin:0">O ISS, maior receita própria de Barueri (${BD.compacto(ex.itens[0].realizado)} em 2025), será substituído gradualmente pelo IBS. A alíquota do ISS cai para 9/10 em 2029, segue reduzindo até 6/10 em 2032 e o imposto é extinto em 2033. O IBS é cobrado no <b>destino</b>, o que pressiona municípios que concentram sedes de prestadoras de serviço. Prioridade: fortalecer IPTU, dívida ativa e qualidade cadastral.</p>
        <div class="linha-reforma">${[['2026', 'teste CBS e IBS', 100], ['2029', 'ISS a 9/10', 90], ['2030', 'ISS a 8/10', 80], ['2031', 'ISS a 7/10', 70], ['2032', 'ISS a 6/10', 60], ['2033', 'ISS extinto', 0]].map(x => `<div><b>${x[0]}</b>${x[1]}<div class="barra"><span style="width:${x[2]}%;background:${x[2] ? 'var(--azul)' : 'var(--vermelho)'}"></span></div></div>`).join('')}</div>
      </div>`;
  };

  // ===== c. Trânsito inteligente =====
  M.transito = function (m) {
    const T = S.transito;
    const horas = Array.from({ length: 24 }, (_, h) => h);
    const vel = horas.map(h => Math.round(42 - 16 * Math.exp(-Math.pow(h - 8, 2) / 3) - 18 * Math.exp(-Math.pow(h - 18, 2) / 3) + (h % 3) - 1));
    depois(() => {
      const mapa = mapaEm('mapa-transito');
      if (mapa) {
        const COR_SEM = { verde: '#10B981', amarelo: '#F59E0B', vermelho: '#EF4444' };
        const semMarc = S.semaforos.map(s => BD.ponto(s.lat, s.lng, COR_SEM[s.estado], 7, `<b>${s.id}</b><br>${esc(s.cruzamento)}<br>Ciclo ${s.ciclo}s${s.adaptativo ? ' · adaptativo' : ''}`));
        const gSem = L.layerGroup(semMarc);
        const gLent = L.layerGroup(S.lentidao.map(l => L.polyline(l.pontos, { color: l.nivel === 'intensa' ? '#EF4444' : '#F59E0B', weight: 7, opacity: .8, lineCap: 'round' }).bindPopup(`<b>${esc(l.via)}</b><br>Lentidão ${l.nivel} · ${l.velocidade} km/h`)));
        const gCam = L.layerGroup(S.cameras.map(c => L.marker([c.lat, c.lng], { icon: L.divIcon({ className: '', html: `<div style="width:22px;height:22px;border-radius:6px;background:${c.online ? '#0B2545' : '#94A3B8'};color:#fff;padding:4px;box-shadow:0 2px 6px rgba(0,0,0,.3)">${I('camera')}</div>`, iconSize: [22, 22], iconAnchor: [11, 11] }) }).bindPopup(pop.camera(c) + (c.online ? '' : '<br><b>offline</b>'))));
        BD.controleCamadas(mapa, $('#cam-transito'), [
          { id: 'lpr', nome: 'Câmeras LPR', cor: '#0B2545', on: true, grupo: gCam },
          { id: 'sem', nome: 'Semáforos', cor: '#10B981', on: true, grupo: gSem },
          { id: 'lent', nome: 'Lentidão', cor: '#EF4444', on: true, grupo: gLent }
        ]);
        ouvir('semaforo', () => S.semaforos.forEach((s, i) => semMarc[i].setStyle({ fillColor: COR_SEM[s.estado] })));
        ouvir('placa', p => {
          if (!p.grave) return;
          const c = L.circleMarker([p.lat, p.lng], { radius: 16, color: '#EF4444', weight: 3, fillOpacity: .15 }).addTo(mapa).bindPopup(`<b>${esc(p.tipo)}</b><br>Placa ${p.placa}<br>${esc(p.via)}`);
          setTimeout(() => { if (mapa.hasLayer(c)) mapa.removeLayer(c); }, 10000);
        });
      }
      const feed = $('#feed-placas');
      const desenhar = () => { feed.innerHTML = vivo.placas.map(p => itemPlaca(p, true)).join(''); BD.hidratarIcones(feed); };
      desenhar(); ouvir('placa', desenhar);
      feed.addEventListener('click', e => {
        const b = e.target.closest('[data-despachar]'); if (!b) return;
        const p = vivo.placas.find(x => x.id === +b.dataset.despachar);
        if (p) { p.despachado = true; BD.toast(`Viatura despachada para ${p.via} (placa ${p.placa})`); desenhar(); }
      });
      BD.grafico('g-vel', {
        type: 'line',
        data: { labels: horas.map(h => h + 'h'), datasets: [{ label: 'Velocidade média (km/h)', data: vel, borderColor: BD.CORES[0], backgroundColor: 'rgba(29,78,216,.08)', fill: true, tension: .35, borderWidth: 2, pointRadius: 0, pointHoverRadius: 5 }] },
        options: { interaction: { mode: 'index', intersect: false }, plugins: { legend: { display: false }, tooltip: { callbacks: { label: c => ` ${c.raw} km/h` } } }, scales: { y: { suggestedMin: 0, ticks: { callback: v => v + ' km/h' } }, x: { grid: { display: false }, ticks: { maxTicksLimit: 12 } } } }
      });
    });
    return cab(m, `<span class="ao-vivo">ao vivo</span>`) + `
      <div class="kpis k5">
        ${kpi({ icone: 'carro', rot: 'Velocidade média agora', val: T.velocidadeMedia + ' km/h', det: 'Vias monitoradas' })}
        ${kpi({ icone: 'alerta', rot: 'Acidentes no mês', val: T.acidentesMes, det: '12% abaixo de novembro de 2025', cor: 'vermelho' })}
        ${kpi({ icone: 'relogio', rot: 'Tempo de resposta', val: T.tempoRespostaMin + ' min', det: 'Da detecção à chegada da equipe', cor: 'verde' })}
        ${kpi({ icone: 'camera', rot: 'Câmeras LPR online', val: S.cameras.filter(c => c.online).length + ' de ' + S.cameras.length, det: BD.num(soma(S.cameras, c => c.leiturasHoje)) + ' leituras hoje' })}
        ${kpi({ icone: 'semaforo', rot: 'Semáforos adaptativos', val: S.semaforos.filter(s => s.adaptativo).length + ' de ' + S.semaforos.length, det: 'Ciclo ajustado pelo fluxo', cor: 'verde' })}
      </div>
      <div class="grade g21">
        <div class="cartao">${topoCartao('Mapa do trânsito', 'mapa', sim())}<div id="cam-transito"></div><div id="mapa-transito" class="mapa" style="height:440px"></div></div>
        <div class="cartao">${topoCartao('Alertas de placa', 'camera', '<span class="ao-vivo">ao vivo</span>' + sim())}<div class="feed" id="feed-placas" style="max-height:490px" aria-live="polite"></div></div>
      </div>
      <div class="grade g21" style="margin-top:16px">
        <div class="cartao">${topoCartao('Velocidade média ao longo do dia', 'grafico', sim())}<div class="graf"><canvas id="g-vel" role="img" aria-label="Gráfico de linha da velocidade média por hora"></canvas></div></div>
        <div class="cartao">${topoCartao('Integrações', 'servidor', sim())}
          <div class="integracao">${I('escudo')}<div style="flex:1"><b>Muralha Paulista</b><br><span class="peq mut">Leituras de placa compartilhadas com a SSP-SP</span></div><span class="pilula ok">conectado</span></div>
          <div class="integracao">${I('camera')}<div style="flex:1"><b>CIM: Centro Integrado de Monitoramento</b><br><span class="peq mut">Videomonitoramento e despacho de viaturas</span></div><span class="pilula ok">conectado</span></div>
          <div class="integracao">${I('semaforo')}<div style="flex:1"><b>Central semafórica</b><br><span class="peq mut">Planos adaptativos por horário</span></div><span class="pilula ok">conectado</span></div>
          <p class="peq mut" style="margin:10px 0 0">Parque municipal de ${BD.num(R.cameras.valor)} câmeras ${real(R.cameras.fonte)}</p>
        </div>
      </div>`;
  };

  // ===== d. Escolas conectadas =====
  M.escolas = function (m) {
    const E = S.escolas;
    const cont = st => E.filter(e => e.status === st).length;
    const online = E.filter(e => e.latencia !== null);
    let tab;
    depois(() => {
      const mapa = mapaEm('mapa-escolas');
      if (mapa) {
        BD.controleCamadas(mapa, $('#cam-escolas'), ['online', 'instável', 'offline'].map(st => ({ id: st, nome: st[0].toUpperCase() + st.slice(1), cor: BD.corStatus(st), on: true, grupo: g(E.filter(e => e.status === st), BD.corStatus(st), st === 'online' ? 5 : 8, pop.escola) })));
      }
      tab = BD.tabela($('#t-escolas'), {
        dados: E, placeholder: 'Buscar escola ou bairro', altura: 480, ordem: { col: 2, dir: -1 },
        colunas: [
          { chave: 'nome', titulo: 'Escola' },
          { chave: 'bairro', titulo: 'Bairro' },
          { chave: 'status', titulo: 'Link', ordenar: r => ({ online: 0, 'instável': 1, offline: 2 })[r.status], fmt: v => `<span class="pilula ${BD.classeStatus(v)}">${v}</span>` },
          { chave: 'latencia', titulo: 'Latência', dir: true, fmt: v => v === null ? '<span class="mut">sem sinal</span>' : `<span class="${v > 80 ? 'ambar-t forte' : ''}">${v} ms</span>` },
          { chave: 'conectados', titulo: 'Conectados agora', dir: true, fmt: v => BD.num(v) },
          { chave: 'matriculas', titulo: 'Matrículas', dir: true, fmt: v => BD.num(v) },
          { chave: 'uptime30', titulo: 'Uptime 30 dias', dir: true, fmt: v => `<span class="${v < 97 ? 'vermelho-t' : v < 99 ? 'ambar-t' : 'verde-t'} forte">${BD.pct(v, 2)}</span>` },
          { chave: 'banda', titulo: 'Banda', dir: true, fmt: v => v >= 1000 ? (v / 1000) + ' Gbps' : v + ' Mbps' },
          { chave: 'id', titulo: 'Ação', ordenar: () => 0, fmt: (v, r) => r.chamado ? `<span class="pilula info sem-ponto">${r.chamado}</span>` : `<button class="btn peq ${r.status === 'online' ? 'fantasma' : ''}" data-chamado="${v}">Abrir chamado</button>` }
        ],
        filtros: [{ rotulo: 'Status', opcoes: ['online', 'instável', 'offline'], teste: (r, v) => r.status === v }, { rotulo: 'Tipo', opcoes: ['EMEF', 'EMEI'], teste: (r, v) => r.tipo === v }]
      });
      $('#t-escolas').addEventListener('click', e => {
        const b = e.target.closest('[data-chamado]'); if (!b) return;
        const esc0 = E.find(x => x.id === b.dataset.chamado);
        BD.modal('Abrir chamado técnico', `<p><b>${esc(esc0.nome)}</b><br><span class="mut peq">${esc(esc0.bairro)} · link ${esc0.status}</span></p>
          <div class="campo"><label for="ch-tipo">Problema</label><select id="ch-tipo"><option>Sem conexão</option><option>Lentidão / latência alta</option><option>Wi\u2011Fi interno com falha</option><option>Equipamento danificado</option></select></div>
          <div class="campo"><label for="ch-prio">Prioridade</label><select id="ch-prio"><option>Alta (SLA 4h)</option><option selected>Média (SLA 8h)</option><option>Baixa (SLA 24h)</option></select></div>
          <button class="btn bloco" id="ch-ok">Abrir chamado</button>`, (corpo, fechar) => {
          $('#ch-ok', corpo).addEventListener('click', () => {
            esc0.chamado = 'SIT-' + String(Math.floor(10000 + Math.random() * 89999));
            fechar(); BD.toast(`Chamado ${esc0.chamado} aberto para a equipe de rede`); tab.atualizar(E);
          });
        });
      });
      const t = setInterval(() => {
        E.forEach(e => { if (e.status !== 'offline') e.conectados = Math.max(0, Math.round(e.conectados * (0.94 + Math.random() * 0.12))); });
        const k = $('#k-conectados'); if (k) k.textContent = BD.num(soma(E, e => e.conectados));
      }, 6000);
      aoSair(() => clearInterval(t));
    });
    return cab(m) + `
      <div class="kpis k5">
        ${kpi({ icone: 'wifi', rot: 'Escolas online', val: cont('online'), det: 'de ' + R.escolas.valor + ' escolas municipais', cor: 'verde' })}
        ${kpi({ icone: 'alerta', rot: 'Link instável', val: cont('instável'), det: 'Latência acima de 80 ms', cor: 'ambar' })}
        ${kpi({ icone: 'x', rot: 'Offline', val: cont('offline'), det: 'Chamado automático aberto', cor: 'vermelho' })}
        ${kpi({ icone: 'usuarios', rot: 'Alunos conectados agora', val: BD.num(soma(E, e => e.conectados)), id: 'k-conectados', det: 'de ' + BD.num(R.estudantes.valor) + ' estudantes' })}
        ${kpi({ icone: 'raio', rot: 'Latência média', val: BD.num(media(online, e => e.latencia), 0) + ' ms', det: 'Rede de fibra de ' + R.fibraKm.texto })}
      </div>
      <p class="peq mut" style="margin:-4px 0 14px">Total de escolas e estudantes ${real(R.escolas.fonte)} · status, latência e conexões ${sim()}</p>
      <div class="grade g12">
        <div class="cartao">${topoCartao('Mapa das escolas', 'mapa', sim())}<div id="cam-escolas"></div><div id="mapa-escolas" class="mapa" style="height:500px"></div></div>
        <div class="cartao">${topoCartao('Status do link por escola', 'servidor', sim())}<div id="t-escolas"></div></div>
      </div>`;
  };

  // ===== e. Saúde em tempo real =====
  M.saude = function (m) {
    const U = S.ubs;
    let tab;
    depois(() => {
      tab = BD.tabela($('#t-ubs'), {
        dados: U, placeholder: 'Buscar UBS ou insumo', altura: 520, ordem: { col: 1, dir: -1 },
        colunas: [
          { chave: 'nome', titulo: 'Unidade' },
          { chave: 'fila', titulo: 'Fila', dir: true, fmt: v => barraMini(v, 35, v > 25 ? 'var(--vermelho)' : v > 15 ? 'var(--ambar)' : 'var(--verde)') },
          { chave: 'espera', titulo: 'Espera', dir: true, fmt: v => `<span class="${v > 60 ? 'vermelho-t forte' : ''}">${v} min</span>` },
          { chave: 'medicos', titulo: 'Médicos', dir: true },
          { chave: 'enfermagem', titulo: 'Enfermagem', dir: true },
          { chave: 'atendimentosHoje', titulo: 'Atendimentos hoje', dir: true, fmt: v => BD.num(v) },
          { chave: 'estoqueCritico', titulo: 'Estoque crítico', ordenar: r => r.estoqueCritico.length, fmt: v => v.length ? v.map(x => `<span class="pilula critico sem-ponto" style="margin:1px">${esc(x)}</span>`).join(' ') : '<span class="pilula ok">normal</span>' }
        ],
        filtros: [{ rotulo: 'Estoque', opcoes: [{ valor: 'c', rotulo: 'Com item crítico' }, { valor: 'n', rotulo: 'Normal' }], teste: (r, v) => v === 'c' ? r.estoqueCritico.length > 0 : r.estoqueCritico.length === 0 }]
      });
      const graf = BD.grafico('g-fila', {
        type: 'bar',
        data: { labels: U.map(u => u.nome.replace('UBS ', '')), datasets: [{ label: 'Pessoas na fila', data: U.map(u => u.fila), backgroundColor: BD.CORES[0], borderRadius: 4, maxBarThickness: 14 }] },
        options: { indexAxis: 'y', plugins: { legend: { display: false } }, scales: { x: { beginAtZero: true, suggestedMax: 35 }, y: { grid: { display: false }, ticks: { font: { size: 11 } } } } }
      });
      ouvir('ubs', () => {
        tab.atualizar(U);
        if (graf) { graf.data.datasets[0].data = U.map(u => u.fila); graf.update('none'); }
        $('#k-fila').textContent = BD.num(soma(U, u => u.fila));
        $('#k-esp').textContent = BD.num(media(U, u => u.espera), 0) + ' min';
      });
      const feed = $('#feed-saude');
      const desenhar = () => { feed.innerHTML = vivo.saude.map(s => itemSaude(s, true)).join(''); BD.hidratarIcones(feed); };
      desenhar(); ouvir('saude', desenhar);
      feed.addEventListener('click', e => {
        const b = e.target.closest('[data-atribuir]'); if (!b) return;
        const s = vivo.saude.find(x => x.id === +b.dataset.atribuir);
        const equipes = s.tipo === 'Transferência' ? ['Regulação (CROSS)', 'SAMU 192', 'Transporte sanitário'] : s.tipo === 'Falta de insumo' ? ['Almoxarifado central', 'Farmácia central', 'Compras emergenciais'] : ['Engenharia clínica', 'Manutenção predial', 'Fornecedor em garantia'];
        BD.modal('Atribuir demanda', `<p><b>${esc(s.tipo)}</b>: ${esc(s.texto)}<br><span class="mut peq">${esc(s.ubs)}</span></p><div class="campo"><label for="eq">Equipe responsável</label><select id="eq">${equipes.map(x => `<option>${x}</option>`).join('')}</select></div><button class="btn bloco" id="eq-ok">Atribuir</button>`, (corpo, fechar) => {
          $('#eq-ok', corpo).addEventListener('click', () => { s.atribuido = $('#eq', corpo).value; fechar(); BD.toast('Demanda atribuída a ' + s.atribuido); desenhar(); });
        });
      });
    });
    return cab(m, `<span class="ao-vivo">ao vivo</span>`) + `
      <div class="kpis k5">
        ${kpi({ icone: 'usuarios', rot: 'Pessoas na fila agora', val: BD.num(soma(U, u => u.fila)), id: 'k-fila', det: 'Soma das 22 UBS' })}
        ${kpi({ icone: 'relogio', rot: 'Espera média', val: BD.num(media(U, u => u.espera), 0) + ' min', id: 'k-esp', det: 'Da chegada ao atendimento', cor: 'ambar' })}
        ${kpi({ icone: 'coracao', rot: 'Médicos em plantão', val: soma(U, u => u.medicos), det: soma(U, u => u.enfermagem) + ' profissionais de enfermagem', cor: 'verde' })}
        ${kpi({ icone: 'caixa', rot: 'UBS com estoque crítico', val: U.filter(u => u.estoqueCritico.length).length + ' de ' + R.ubs.valor, det: 'Reposição pelo almoxarifado', cor: 'vermelho' })}
        ${kpi({ icone: 'usuario', rot: 'Profissionais de saúde', val: BD.num(R.profissionaisSaude.valor), det: 'Rede municipal', selo: real(R.profissionaisSaude.fonte) })}
      </div>
      <div class="grade g21">
        <div class="cartao">${topoCartao('Situação das 22 UBS', 'predio', real(R.ubs.fonte) + sim())}<div id="t-ubs"></div></div>
        <div class="cartao">${topoCartao('Demandas das unidades', 'sino', '<span class="ao-vivo">ao vivo</span>' + sim())}<div class="feed" id="feed-saude" style="max-height:590px" aria-live="polite"></div></div>
      </div>
      <div class="cartao" style="margin-top:16px">${topoCartao('Fila por unidade', 'barras', sim())}<div class="graf" style="height:440px"><canvas id="g-fila" role="img" aria-label="Gráfico de barras da fila por UBS"></canvas></div></div>`;
  };

  // ===== f. Licitações =====
  M.licitacoes = function (m) {
    const Lc = S.licitacoes;
    const FASES = ['planejamento', 'edital', 'disputa', 'homologação', 'contrato'];
    const CORES_F = ['#93C5FD', '#60A5FA', '#3B82F6', '#1D4ED8', '#0B2545'];
    const maxF = Math.max.apply(null, FASES.map(f => Lc.filter(l => l.fase === f).length));
    const COR_R = { 'fornecedor único': 'critico', 'preço acima da mediana do PNCP': 'alerta', 'prazo curto de edital': 'alerta', 'aditivo acima de 25%': 'critico' };
    const economia = soma(Lc.filter(l => l.valorEstimado > l.medianaPNCP), l => l.valorEstimado - l.medianaPNCP);
    let selecionada = Lc.find(l => l.riscos.indexOf('preço acima da mediana do PNCP') >= 0) || Lc[0];
    function detalhar() {
      const l = selecionada;
      $('#cmp-titulo').innerHTML = `<b>${l.numero}</b> · ${esc(l.objeto)}`;
      $('#cmp-desvio').innerHTML = `<span class="pilula ${l.desvioPNCP > 10 ? 'critico' : l.desvioPNCP > 0 ? 'alerta' : 'ok'}">${l.desvioPNCP > 0 ? '+' : ''}${BD.pct(l.desvioPNCP)} em relação à mediana</span>`;
      BD.grafico('g-cmp', {
        type: 'bar',
        data: { labels: ['Valor estimado', 'Mediana PNCP'], datasets: [{ data: [l.valorEstimado, l.medianaPNCP], backgroundColor: [l.desvioPNCP > 0 ? '#F59E0B' : '#10B981', '#94A3B8'], borderRadius: 4, maxBarThickness: 30 }] },
        options: { indexAxis: 'y', plugins: { legend: { display: false }, tooltip: { callbacks: { label: c => ' ' + BD.brl(c.raw, false) } } }, scales: { x: { beginAtZero: true, ticks: { callback: v => BD.compacto(v), maxTicksLimit: 5 } }, y: { grid: { display: false } } } }
      });
      $('#cmp-tempo').innerHTML = '<ol class="linha-tempo-g">' + l.linhaTempo.map(t => { const passou = t.data <= DADOS.geradoEm; return `<li class="${passou ? 'feito' : ''}"><b>${t.etapa}</b><span>${BD.data(t.data)}</span></li>`; }).join('') + '</ol>';
    }
    depois(() => {
      BD.tabela($('#t-lic'), {
        dados: Lc, placeholder: 'Buscar número, objeto ou secretaria', altura: 460, ordem: { col: 4, dir: -1 },
        colunas: [
          { chave: 'numero', titulo: 'Número', fmt: v => `<span class="num forte">${v}</span>` },
          { chave: 'objeto', titulo: 'Objeto' },
          { chave: 'modalidade', titulo: 'Modalidade' },
          { chave: 'secretaria', titulo: 'Secretaria' },
          { chave: 'valorEstimado', titulo: 'Valor estimado', dir: true, fmt: v => BD.brl(v, false) },
          { chave: 'fase', titulo: 'Fase', ordenar: r => FASES.indexOf(r.fase), fmt: v => `<span class="pilula info sem-ponto">${v}</span>` },
          { chave: 'riscos', titulo: 'Alertas de risco', ordenar: r => r.riscos.length, fmt: v => v.length ? v.map(x => `<span class="pilula ${COR_R[x]}" style="margin:1px">${x}</span>`).join(' ') : '<span class="pilula ok">sem alerta</span>' },
          { chave: 'participantes', titulo: 'Participantes', dir: true }
        ],
        filtros: [
          { rotulo: 'Modalidade', opcoes: ['Pregão eletrônico', 'Concorrência', 'Dispensa', 'Inexigibilidade', 'CPSI'], teste: (r, v) => r.modalidade === v },
          { rotulo: 'Fase', opcoes: FASES, teste: (r, v) => r.fase === v },
          { rotulo: 'Risco', opcoes: Object.keys(COR_R).concat([{ valor: 'qualquer', rotulo: 'Qualquer alerta' }]), teste: (r, v) => v === 'qualquer' ? r.riscos.length > 0 : r.riscos.indexOf(v) >= 0 }
        ],
        aoRender: tb => $$('tr', tb).forEach(tr => { tr.style.cursor = 'pointer'; tr.title = 'Clique para comparar com o PNCP'; })
      });
      $('#t-lic').addEventListener('click', e => {
        const tr = e.target.closest('tbody tr[data-idx]'); if (!tr) return;
        selecionada = Lc[+tr.dataset.idx]; detalhar();
        if (window.innerWidth < 1100) $('#cmp-card').scrollIntoView({ behavior: 'smooth' });
      });
      detalhar();
    });
    return cab(m) + `
      <div class="kpis">
        ${kpi({ icone: 'moeda', rot: 'Valor estimado em carteira', val: BD.compacto(soma(Lc, l => l.valorEstimado)), det: Lc.length + ' processos em 2026' })}
        ${kpi({ icone: 'alerta', rot: 'Com alerta de risco', val: Lc.filter(l => l.riscos.length).length, det: 'Análise automática de cada processo', cor: 'vermelho' })}
        ${kpi({ icone: 'queda', rot: 'Economia potencial (PNCP)', val: BD.compacto(economia), det: 'Se os preços seguirem a mediana do PNCP', cor: 'verde' })}
        ${kpi({ icone: 'chip', rot: 'Contratações de inovação (CPSI)', val: Lc.filter(l => l.modalidade === 'CPSI').length, det: 'Marco Legal das Startups (LC 182/2021)', cor: 'ambar' })}
      </div>
      <div class="grade g12" style="margin-bottom:16px">
        <div class="cartao">${topoCartao('Funil por fase', 'filtro', sim())}
          <div class="funil">${FASES.map((f, i) => { const l = Lc.filter(x => x.fase === f); return `<div class="etapa" style="width:${55 + l.length / maxF * 45}%;background:${CORES_F[i]};${i < 2 ? 'color:#0B2545' : ''}"><b>${f[0].toUpperCase() + f.slice(1)}</b><span>${l.length} · ${BD.compacto(soma(l, x => x.valorEstimado))}</span></div>`; }).join('')}</div>
        </div>
        <div class="cartao" id="cmp-card">${topoCartao('Comparador de preço com o PNCP', 'balanca', sim())}
          <p class="peq" id="cmp-titulo" style="margin-top:-4px"></p><div id="cmp-desvio"></div>
          <div class="graf" style="height:130px;margin-top:8px"><canvas id="g-cmp" role="img" aria-label="Comparação do valor estimado com a mediana do PNCP"></canvas></div>
          <b class="peq" style="display:block;margin-top:10px">Linha do tempo</b><div id="cmp-tempo"></div>
        </div>
      </div>
      <div class="cartao">${topoCartao('Processos licitatórios (Lei 14.133/2021)', 'martelo', sim())}<p class="peq mut" style="margin-top:-6px">Clique em uma linha para comparar o preço e ver a linha do tempo.</p><div id="t-lic"></div></div>`;
  };

  // ===== g. Contratos e Jurídico =====
  M.contratos = function (m, sub) {
    const C = S.contratos, Pr = S.processos;
    const aba = sub === 'processos' ? 'processos' : 'contratos';
    const pilDias = d => d < 0 ? `<span class="pilula critico">vencido há ${-d} d</span>` : d <= 30 ? `<span class="pilula critico">${d} dias</span>` : d <= 60 ? `<span class="pilula alerta">${d} dias</span>` : d <= 120 ? `<span class="pilula info">${d} dias</span>` : `<span class="pilula ok">${d} dias</span>`;
    depois(() => {
      $$('.abas-g button').forEach(b => b.addEventListener('click', () => { location.hash = '#/contratos' + (b.dataset.aba === 'processos' ? '/processos' : ''); }));
      if (aba === 'contratos') {
        BD.tabela($('#t-contratos'), {
          dados: C, placeholder: 'Buscar contrato, fornecedor, objeto ou fiscal', altura: 520, ordem: { col: 5, dir: 1 },
          colunas: [
            { chave: 'numero', titulo: 'Contrato', fmt: v => `<span class="num forte">${v}</span>` },
            { chave: 'fornecedor', titulo: 'Fornecedor' },
            { chave: 'objeto', titulo: 'Objeto' },
            { chave: 'valor', titulo: 'Valor', dir: true, fmt: v => BD.brl(v, false) },
            { chave: 'fim', titulo: 'Fim da vigência', fmt: v => BD.data(v) },
            { chave: 'diasParaVencer', titulo: 'Vence em', fmt: pilDias },
            { chave: 'pctAditivado', titulo: '% aditivado', dir: true, fmt: v => `<div style="min-width:120px">${barraMini(v, 35, v > 25 ? 'var(--vermelho)' : v > 20 ? 'var(--ambar)' : 'var(--azul)', BD.pct(v))}${v > 25 ? '<span class="vermelho-t peq forte">acima do limite do art. 125</span>' : ''}</div>` },
            { chave: 'garantia', titulo: 'Garantia', fmt: (v, r) => v === 'Sem garantia' ? '<span class="pilula alerta">sem garantia</span>' : `${v}<br><span class="peq mut">${BD.brl(r.valorGarantia, false)}</span>` },
            { chave: 'fiscal', titulo: 'Fiscal' }
          ],
          filtros: [{ rotulo: 'Situação', opcoes: [{ valor: 'v60', rotulo: 'Vencendo em 60 dias' }, { valor: 'venc', rotulo: 'Vencidos' }, { valor: 'adt', rotulo: 'Aditivo acima de 25%' }, { valor: 'gar', rotulo: 'Sem garantia' }], teste: (r, v) => v === 'v60' ? r.diasParaVencer >= 0 && r.diasParaVencer <= 60 : v === 'venc' ? r.diasParaVencer < 0 : v === 'adt' ? r.pctAditivado > 25 : r.garantia === 'Sem garantia' }]
        });
      } else {
        BD.tabela($('#t-proc'), {
          dados: Pr, placeholder: 'Buscar processo, assunto ou responsável', altura: 460, ordem: { col: 5, dir: 1 },
          colunas: [
            { chave: 'numero', titulo: 'Processo', fmt: v => `<span class="num peq forte">${v}</span>` },
            { chave: 'tipo', titulo: 'Tipo', fmt: v => `<span class="pilula ${v === 'TCE-SP' ? 'alerta' : v === 'Execução fiscal' ? 'ok' : 'info'} sem-ponto">${v}</span>` },
            { chave: 'assunto', titulo: 'Assunto' },
            { chave: 'polo', titulo: 'Polo' },
            { chave: 'valorRisco', titulo: 'Valor em risco', dir: true, fmt: (v, r) => r.polo === 'Ativo' ? `<span class="verde-t">${BD.brl(v, false)}</span>` : BD.brl(v, false) },
            { chave: 'prazo', titulo: 'Prazo', fmt: v => BD.data(v) },
            { chave: 'probabilidade', titulo: 'Probabilidade de perda', ordenar: r => ['remota', 'possível', 'provável'].indexOf(r.probabilidade), fmt: v => `<span class="pilula ${v === 'provável' ? 'critico' : v === 'possível' ? 'alerta' : 'ok'}">${v}</span>` },
            { chave: 'responsavel', titulo: 'Responsável' }
          ],
          filtros: [{ rotulo: 'Tipo', opcoes: ['Execução fiscal', 'Ação civil pública', 'Trabalhista', 'TCE-SP'], teste: (r, v) => r.tipo === v }]
        });
      }
    });
    const passivo = Pr.filter(p => p.polo === 'Passivo');
    const agenda = Pr.slice().sort((a, b) => a.prazo.localeCompare(b.prazo)).slice(0, 12);
    const MES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
    const hoje = new Date(DADOS.geradoEm + 'T12:00');
    const diasAte = iso => Math.round((new Date(iso + 'T12:00') - hoje) / 864e5);
    return cab(m) + `<div class="abas-g" role="tablist"><button role="tab" data-aba="contratos" class="${aba === 'contratos' ? 'on' : ''}" aria-selected="${aba === 'contratos'}">Contratos</button><button role="tab" data-aba="processos" class="${aba === 'processos' ? 'on' : ''}" aria-selected="${aba === 'processos'}">Processos e prazos</button></div>` + (aba === 'contratos' ? `
      <div class="kpis">
        ${kpi({ icone: 'moeda', rot: 'Valor total dos contratos', val: BD.compacto(soma(C, c => c.valor)), det: C.length + ' contratos monitorados' })}
        ${kpi({ icone: 'relogio', rot: 'Vencendo em 60 dias', val: C.filter(c => c.diasParaVencer >= 0 && c.diasParaVencer <= 60).length, det: C.filter(c => c.diasParaVencer < 0).length + ' já vencidos', cor: 'ambar' })}
        ${kpi({ icone: 'alerta', rot: 'Aditivo acima de 25%', val: C.filter(c => c.pctAditivado > 25).length, det: 'Limite do art. 125 da Lei 14.133', cor: 'vermelho' })}
        ${kpi({ icone: 'escudo', rot: 'Sem garantia contratual', val: C.filter(c => c.garantia === 'Sem garantia').length, det: 'Avaliar exigência no próximo aditivo', cor: 'ambar' })}
      </div>
      <div class="cartao">${topoCartao('Contratos vigentes', 'documento', sim())}<p class="peq mut" style="margin-top:-6px">Semáforo de vigência: vermelho até 30 dias, âmbar até 60, azul até 120. Acréscimos acima de 25% do valor inicial excedem o limite do art. 125 da Lei 14.133/2021 (50% para reforma de edifício ou equipamento).</p><div id="t-contratos"></div></div>` : `
      <div class="kpis">
        ${kpi({ icone: 'balanca', rot: 'Valor em risco (polo passivo)', val: BD.compacto(soma(passivo, p => p.valorRisco)), det: passivo.length + ' processos contra o município', cor: 'vermelho' })}
        ${kpi({ icone: 'alerta', rot: 'Perda provável', val: BD.compacto(soma(passivo.filter(p => p.probabilidade === 'provável'), p => p.valorRisco)), det: 'Provisionar no orçamento', cor: 'ambar' })}
        ${kpi({ icone: 'moeda', rot: 'Execuções fiscais (polo ativo)', val: BD.compacto(soma(Pr.filter(p => p.polo === 'Ativo'), p => p.valorRisco)), det: 'Créditos em cobrança judicial', cor: 'verde' })}
        ${kpi({ icone: 'calendario', rot: 'Prazos nos próximos 7 dias', val: Pr.filter(p => diasAte(p.prazo) <= 7).length, det: Pr.filter(p => p.tipo === 'TCE-SP').length + ' processos no TCE-SP' })}
      </div>
      <div class="grade g12">
        <div class="cartao">${topoCartao('Agenda de prazos', 'calendario', sim())}<div class="agenda">${agenda.map(p => { const d = new Date(p.prazo + 'T12:00'), n = diasAte(p.prazo); return `<div class="dia"><div class="data-box"><b>${d.getDate()}</b><span>${MES[d.getMonth()]}</span></div><div class="txt"><b>${esc(p.assunto)}</b><span class="mut">${p.tipo} · ${esc(p.responsavel)}</span></div><span class="pilula ${n <= 7 ? 'critico' : n <= 20 ? 'alerta' : 'neutro'}">${n} d</span></div>`; }).join('')}</div></div>
        <div class="cartao">${topoCartao('Processos judiciais e administrativos', 'balanca', sim())}<div id="t-proc"></div></div>
      </div>`);
  };

  // ===== h. Mapa de serviços =====
  M.mapa = function (m) {
    depois(() => {
      const mapa = mapaEm('mapa-cheio');
      if (!mapa) return;
      const calor = L.layerGroup(S.pedidosAbertos.concat(vivo.ocorrencias).map(p => L.circle([p.lat, p.lng], { radius: 260, stroke: false, fillColor: '#EF4444', fillOpacity: .14 })));
      BD.controleCamadas(mapa, $('#cam-cheio'), [
        { id: 'ubs', nome: 'UBS (' + S.ubs.length + ')', cor: '#EF4444', on: true, grupo: g(S.ubs, '#DC2626', 8, pop.ubs) },
        { id: 'esc', nome: 'Escolas (' + S.escolas.length + ')', cor: '#1D4ED8', on: true, grupo: g(S.escolas, '#1D4ED8', 5, pop.escola) },
        { id: 'wifi', nome: 'Wi\u2011Fi público (' + S.wifi.length + ')', cor: '#10B981', on: false, grupo: g(S.wifi, '#10B981', 4, pop.wifi) },
        { id: 'cam', nome: 'Câmeras LPR (' + S.cameras.length + ')', cor: '#0B2545', on: false, grupo: g(S.cameras, '#0B2545', 5, pop.camera) },
        { id: 'ped', nome: 'Pedidos abertos (calor)', cor: '#F87171', on: true, grupo: calor }
      ]);
      ouvir('cidadao', d => L.circle([d.lat, d.lng], { radius: 260, stroke: false, fillColor: '#EF4444', fillOpacity: .14 }).addTo(calor));
    });
    return cab(m, `<div class="selos">${sim()}<span class="peq mut">Quantidade de Wi\u2011Fi ${real(R.wifiPontos.fonte)}</span></div>`) + `
      <div class="cartao"><div id="cam-cheio"></div><div id="mapa-cheio" class="mapa mapa-cheio" role="region" aria-label="Mapa de serviços de Barueri"></div><p class="peq mut" style="margin:8px 0 0">Posições ilustrativas. A camada de pedidos abertos sobrepõe círculos translúcidos: quanto mais vermelho, maior a concentração.</p></div>`;
  };

  // ===== i. Indicadores =====
  M.indicadores = function (m) {
    const csc = R.connectedSmartCities, Ix = S.indicadoresCSC;
    const COR_ODS = { 3: '#4C9F38', 4: '#C5192D', 6: '#26BDE2', 9: '#FD6925', 11: '#FD9D24', 16: '#00689D' };
    depois(() => {
      BD.grafico('g-csc', {
        type: 'bar',
        data: { labels: Ix.map(x => x.eixo), datasets: [
          { label: '2024', data: Ix.map(x => x.nota2024), backgroundColor: '#93C5FD', borderRadius: 3, maxBarThickness: 10 },
          { label: '2025', data: Ix.map(x => x.nota2025), backgroundColor: BD.CORES[0], borderRadius: 3, maxBarThickness: 10 },
          { label: 'Meta 2026', data: Ix.map(x => x.meta2026), backgroundColor: BD.CORES[1], borderRadius: 3, maxBarThickness: 10 }
        ] },
        options: { indexAxis: 'y', plugins: { legend: { position: 'top', align: 'end' } }, scales: { x: { beginAtZero: true, ticks: { callback: v => BD.num(v) } }, y: { grid: { display: false } } } }
      });
    });
    return cab(m) + `
      <div class="grade g12" style="margin-bottom:16px">
        <div class="cartao">${topoCartao('Ranking Connected Smart Cities', 'estrela', real(csc.fonte))}
          <div class="ranking-csc"><div><div class="pos">${csc.r2025}º<small> lugar</small></div><span class="mut">Brasil, edição 2025</span></div>
          <div><span class="pilula ok sem-ponto">${I('tendencia')} subiu ${csc.r2024 - csc.r2025} posições</span><p class="peq mut" style="margin:8px 0 0">Em 2024, Barueri ficou em ${csc.r2024}º lugar nacional.</p></div></div>
          <div style="margin-top:18px">${[['Fibra óptica municipal', R.fibraKm.texto, R.fibraKm.fonte], ['Pontos de Wi\u2011Fi público', BD.num(R.wifiPontos.valor), R.wifiPontos.fonte], ['Câmeras de monitoramento', BD.num(R.cameras.valor), R.cameras.fonte], ['Escolas municipais', BD.num(R.escolas.valor), R.escolas.fonte]].map(x => `<div class="linha entre" style="padding:8px 0;border-bottom:1px solid #F1F5F9;font-size:13.5px"><span class="mut">${x[0]}</span><span class="linha"><b class="num">${x[1]}</b>${real(x[2])}</span></div>`).join('')}</div>
        </div>
        <div class="cartao">${topoCartao('Notas por eixo: evolução e meta', 'barras', sim())}<div class="graf" style="height:400px"><canvas id="g-csc" role="img" aria-label="Notas por eixo do Connected Smart Cities em 2024, 2025 e meta 2026"></canvas></div></div>
      </div>
      <div class="cartao">${topoCartao('Objetivos de Desenvolvimento Sustentável', 'globo', sim())}
        <div class="ods">${S.ods.map(o => `<div class="item"><div class="linha"><span class="num-ods" style="background:${COR_ODS[o.num]}">${o.num}</span><b class="peq">${o.nome}</b></div><p class="peq mut" style="margin:8px 0 6px">${o.indicador}</p><div class="linha entre peq"><b class="num" style="font-size:20px">${o.valor}${o.unidade}</b><span class="mut">meta ${o.meta}${o.unidade}</span></div><div class="barra" style="margin-top:6px"><span style="width:${o.valor / o.meta * 100}%;background:${o.valor >= o.meta ? 'var(--verde)' : 'var(--azul)'}"></span></div></div>`).join('')}</div>
      </div>`;
  };

  // ===== j. Atendimento ao cidadão =====
  M.atendimento = function (m) {
    const A = S.atendimento;
    const ult = A.mensal[A.mensal.length - 1];
    const noPrazo = soma(A.categorias, c => c.noPrazo * c.abertos) / soma(A.categorias, c => c.abertos);
    const satisf = media(A.secretarias, s => s.satisfacao);
    const ranking = A.secretarias.slice().sort((a, b) => b.noPrazo - a.noPrazo || b.satisfacao - a.satisfacao).map((s, i) => Object.assign({ pos: i + 1 }, s));
    const estrelas = v => `<span class="ambar-t">${'★'.repeat(Math.round(v))}</span><span style="color:#E2E8F0">${'★'.repeat(5 - Math.round(v))}</span> <span class="num">${BD.num(v, 1)}</span>`;
    depois(() => {
      BD.grafico('g-cat', {
        type: 'bar',
        data: { labels: A.categorias.map(c => c.nome), datasets: [{ label: 'Pedidos abertos', data: A.categorias.map(c => c.abertos), backgroundColor: BD.CORES[0], borderRadius: 4, maxBarThickness: 22 }] },
        options: { indexAxis: 'y', plugins: { legend: { display: false } }, scales: { x: { beginAtZero: true }, y: { grid: { display: false } } } }
      });
      BD.grafico('g-mensal', {
        type: 'line',
        data: { labels: A.mensal.map(x => x.mes), datasets: [
          { label: 'Recebidos', data: A.mensal.map(x => x.recebidos), borderColor: BD.CORES[0], backgroundColor: BD.CORES[0], borderWidth: 2, tension: .3, pointRadius: 4 },
          { label: 'Resolvidos', data: A.mensal.map(x => x.resolvidos), borderColor: BD.CORES[1], backgroundColor: BD.CORES[1], borderWidth: 2, tension: .3, pointRadius: 4 }
        ] },
        options: { interaction: { mode: 'index', intersect: false }, plugins: { legend: { position: 'top', align: 'end' } }, scales: { y: { ticks: { callback: v => BD.num(v) } }, x: { grid: { display: false } } } }
      });
      BD.tabela($('#t-sla'), {
        dados: A.categorias, busca: false, ordem: { col: 3, dir: 1 },
        colunas: [
          { chave: 'nome', titulo: 'Categoria' },
          { chave: 'abertos', titulo: 'Abertos', dir: true },
          { chave: 'slaHoras', titulo: 'SLA', dir: true, fmt: v => v + 'h' },
          { chave: 'noPrazo', titulo: 'No prazo', dir: true, fmt: v => barraMini(v, 100, v >= 85 ? 'var(--verde)' : v >= 75 ? 'var(--ambar)' : 'var(--vermelho)', v + '%') },
          { chave: 'satisfacao', titulo: 'Satisfação', dir: true, fmt: estrelas }
        ]
      });
      BD.tabela($('#t-rank'), {
        dados: ranking, busca: false, ordem: { col: 0, dir: 1 },
        colunas: [
          { chave: 'pos', titulo: '#', fmt: v => `<b class="num">${v}º</b>` },
          { chave: 'nome', titulo: 'Secretaria' },
          { chave: 'resolvidos', titulo: 'Resolvidos', dir: true, fmt: v => BD.num(v) },
          { chave: 'noPrazo', titulo: 'No prazo', dir: true, fmt: v => v + '%' },
          { chave: 'satisfacao', titulo: 'Satisfação', dir: true, fmt: estrelas }
        ]
      });
      const feed = $('#feed-atend');
      const desenhar = () => { feed.innerHTML = vivo.ocorrencias.slice(0, 10).map(itemOcorrencia).join(''); BD.hidratarIcones(feed); };
      desenhar(); ouvir('cidadao', desenhar);
    });
    return cab(m, `<span class="ao-vivo">ao vivo</span>`) + `
      <div class="kpis">
        ${kpi({ icone: 'lista', rot: 'Pedidos recebidos em novembro', val: BD.num(ult.recebidos), det: BD.num(ult.resolvidos) + ' resolvidos no mês' })}
        ${kpi({ icone: 'relogio', rot: 'Atendidos dentro do SLA', val: BD.pct(noPrazo, 0), det: 'Média ponderada das categorias', cor: 'verde' })}
        ${kpi({ icone: 'estrela', rot: 'Satisfação média', val: BD.num(satisf, 1) + ' de 5', det: 'Avaliação após o atendimento', cor: 'ambar' })}
        ${kpi({ icone: 'globo', rot: 'Pedidos pelo app', val: A.canais[0].pct + '%', det: A.canais.slice(1).map(c => c.nome + ' ' + c.pct + '%').join(' · ') })}
      </div>
      <div class="grade g2" style="margin-bottom:16px">
        <div class="cartao">${topoCartao('Pedidos abertos por categoria', 'barras', sim())}<div class="graf"><canvas id="g-cat" role="img" aria-label="Pedidos abertos por categoria"></canvas></div></div>
        <div class="cartao">${topoCartao('Recebidos x resolvidos por mês', 'grafico', sim())}<div class="graf"><canvas id="g-mensal" role="img" aria-label="Pedidos recebidos e resolvidos por mês"></canvas></div></div>
      </div>
      <div class="grade g2" style="margin-bottom:16px">
        <div class="cartao">${topoCartao('SLA por categoria', 'relogio', sim())}<div id="t-sla"></div></div>
        <div class="cartao">${topoCartao('Ranking de secretarias', 'estrela', sim())}<div id="t-rank"></div></div>
      </div>
      <div class="cartao">${topoCartao('Últimos pedidos recebidos', 'sino', '<span class="ao-vivo">ao vivo</span>' + sim())}<div class="feed" id="feed-atend" aria-live="polite"></div></div>`;
  };

  // ---------- navegação ----------
  $('#nav').innerHTML = '<div class="grupo">Módulos</div>' + MODULOS.map(m => `<a class="nav-item" href="#/${m.id}" data-m="${m.id}">${I(m.icone)}<span>${m.nome}</span>${m.id === 'licitacoes' ? `<span class="cont">${S.licitacoes.filter(l => l.riscos.length).length}</span>` : ''}</a>`).join('');
  let buscaPendente = '';
  const area = $('#area');
  function render(r) {
    const mod = MODULOS.find(x => x.id === r.rota) || MODULOS[0];
    limpezas.forEach(f => { try { f(); } catch (e) { /* camada já removida */ } });
    limpezas = [];
    depoisFns.length = 0;
    BD.destruirGraficos();
    area.innerHTML = M[mod.id](mod, r.sub);
    $('#titulo-modulo').textContent = mod.nome;
    document.title = mod.id === 'visao' ? 'Barueri Digital, Centro de comando' : mod.nome + ' | Barueri Digital, Centro de comando';
    $$('.nav-item[data-m]').forEach(a => { const on = a.dataset.m === mod.id; a.classList.toggle('ativo', on); if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    BD.hidratarIcones(area);
    depoisFns.splice(0).forEach(fn => fn());
    document.body.classList.remove('menu-aberto');
    window.scrollTo(0, 0);
    if (buscaPendente) {
      const inp = $('input[type=search]', area);
      if (inp) { inp.value = buscaPendente; inp.dispatchEvent(new Event('input')); const c = inp.closest('.cartao'); if (c) c.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
      buscaPendente = '';
    }
  }
  BD.rotear('visao', render);

  // ---------- topo: relógio, menu, sino, busca ----------
  const relogio = () => {
    const d = new Date();
    $('#relogio').textContent = BD.hora(d);
    $('#data-hoje').textContent = d.toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: 'long' });
  };
  relogio(); setInterval(relogio, 1000);
  $('#menu-btn').addEventListener('click', () => document.body.classList.toggle('menu-aberto'));
  $('#fundo-menu').addEventListener('click', () => document.body.classList.remove('menu-aberto'));

  desenharAlertas();
  const painel = $('#painel-alertas');
  $('#sino').addEventListener('click', e => { e.stopPropagation(); const ab = painel.classList.toggle('oculto'); $('#sino').setAttribute('aria-expanded', !ab); });
  $('#limpar-alertas').addEventListener('click', () => { vivo.naoLidos = 0; desenharAlertas(); });
  painel.addEventListener('click', e => { if (e.target.closest('a')) painel.classList.add('oculto'); });
  document.addEventListener('click', e => {
    if (!e.target.closest('.painel-alertas') && !e.target.closest('#sino')) painel.classList.add('oculto');
    if (!e.target.closest('.busca-g')) $('#resultados').classList.add('oculto');
  });

  const indice = MODULOS.map(m => ({ t: m.nome, tipo: 'Módulo', rota: m.id, icone: m.icone }))
    .concat(S.escolas.map(e => ({ t: e.nome, tipo: 'Escola', rota: 'escolas', icone: 'escola', q: e.nome })))
    .concat(S.ubs.map(u => ({ t: u.nome, tipo: 'UBS', rota: 'saude', icone: 'coracao', q: u.nome })))
    .concat(S.contratos.map(c => ({ t: c.numero + ' · ' + c.fornecedor, tipo: 'Contrato', rota: 'contratos', icone: 'documento', q: c.numero })))
    .concat(S.licitacoes.map(l => ({ t: l.numero + ' · ' + l.objeto, tipo: 'Licitação', rota: 'licitacoes', icone: 'martelo', q: l.numero })))
    .concat(S.processos.map(p => ({ t: p.numero + ' · ' + p.assunto, tipo: 'Processo', rota: 'contratos/processos', icone: 'balanca', q: p.numero })))
    .concat(S.imoveis.map(i => ({ t: 'Imóvel ' + i.inscricao + ' · ' + i.bairro, tipo: 'Imóvel', rota: 'receita', icone: 'predio', q: i.inscricao })));
  const busca = $('#busca-global'), res = $('#resultados');
  let achados = [], sel = -1;
  function mostrar() {
    res.innerHTML = achados.length ? achados.map((a, i) => `<a href="#/${a.rota}" data-n="${i}"class="${i === sel ? 'sel' : ''}" role="option">${I(a.icone)}<span>${esc(a.t)}</span><small>${a.tipo}</small></a>`).join('') : '<p class="peq mut" style="padding:8px 10px;margin:0">Nada encontrado</p>';
    res.classList.remove('oculto');
  }
  function ir(a) { buscaPendente = a.q || ''; res.classList.add('oculto'); busca.value = ''; if (location.hash === '#/' + a.rota) render({ rota: a.rota.split('/')[0], sub: a.rota.split('/')[1] || '' }); else location.hash = '#/' + a.rota; }
  busca.addEventListener('input', () => {
    const q = busca.value.trim().toLowerCase();
    if (q.length < 2) { res.classList.add('oculto'); return; }
    achados = indice.filter(a => a.t.toLowerCase().indexOf(q) >= 0).slice(0, 8); sel = -1; mostrar();
  });
  busca.addEventListener('keydown', e => {
    if (res.classList.contains('oculto')) return;
    if (e.key === 'ArrowDown') { sel = Math.min(achados.length - 1, sel + 1); mostrar(); e.preventDefault(); }
    else if (e.key === 'ArrowUp') { sel = Math.max(0, sel - 1); mostrar(); e.preventDefault(); }
    else if (e.key === 'Enter' && achados.length) { ir(achados[Math.max(0, sel)]); e.preventDefault(); }
    else if (e.key === 'Escape') res.classList.add('oculto');
  });
  res.addEventListener('click', e => { const a = e.target.closest('a[data-n]'); if (!a) return; e.preventDefault(); ir(achados[+a.dataset.n]); });
})();
