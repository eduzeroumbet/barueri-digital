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
    { id: 'retorno', nome: 'Investimento e retorno', icone: 'retorno', desc: 'Não é despesa: quanto a plataforma devolve ao caixa' },
    { id: 'drones', nome: 'Drones 24h', icone: 'drone', desc: 'Monitoramento aéreo contínuo e mapeamento para tributos' },
    { id: 'demandas', nome: 'Mapa de demandas', icone: 'pino', desc: 'Tudo o que a cidade pede, num só mapa, em tempo real' },
    { id: 'agilidade', nome: 'Agilidade nas decisões', icone: 'agilidade', desc: 'Quanto tempo a cidade ganha com dados na hora' },
    { id: 'receita', nome: 'Receita e Tributos', icone: 'moeda', desc: 'Execução 2025, cobrança inteligente e malha fina do ISS' },
    { id: 'transito', nome: 'Trânsito inteligente', icone: 'semaforo', desc: 'Câmeras LPR, semáforos adaptativos e alertas de placa' },
    { id: 'escolas', nome: 'Escolas conectadas', icone: 'escola', desc: 'Link de internet das 107 escolas municipais' },
    { id: 'saude', nome: 'Saúde em tempo real', icone: 'coracao', desc: 'Filas, equipes e insumos das 22 UBS' },
    { id: 'licitacoes', nome: 'Licitações', icone: 'martelo', desc: 'Funil da Lei 14.133 com análise de risco' },
    { id: 'contratos', nome: 'Contratos e Jurídico', icone: 'balanca', desc: 'Vigências, aditivos, garantias e prazos processuais' },
    { id: 'mapa', nome: 'Mapa de serviços', icone: 'mapa', desc: 'Equipamentos públicos e pedidos abertos em camadas' },
    { id: 'indicadores', nome: 'Indicadores', icone: 'alvo', desc: 'Connected Smart Cities e ODS com metas' },
    { id: 'atendimento', nome: 'Atendimento ao cidadão', icone: 'megafone', desc: 'Pedidos, SLA, satisfação e ranking de secretarias' },
    { id: 'juridico', nome: 'Jurídico integrado', icone: 'livro', desc: 'Dívida ativa no formato do STF, prazos, TCE-SP e pareceres' },
    { id: 'editais', nome: 'Editais e oportunidades', icone: 'radar', desc: 'Radar de captação de recursos, licitações e prazos legais' },
    { id: 'comunicacao', nome: 'Central de avisos', icone: 'mensagem', desc: 'Avisos por bairro, tema e perfil, com modo eleitoral' }
  ];

  // ---------- estado ao vivo ----------
  const vivo = { ocorrencias: [], placas: [], saude: [], alertas: [], naoLidos: 0, pedidosAbertos: soma(S.atendimento.categorias, c => c.abertos), alertasTransito: S.transito.alertasAtivos };
  // demandas que chegam ao vivo no Mapa de demandas (somam-se às simuladas de 30 dias)
  const demandasVivas = [];
  const ouvintes = {};
  function emitir(tipo, d) { (ouvintes[tipo] || []).slice().forEach(fn => fn(d)); }
  function ouvir(tipo, fn) { (ouvintes[tipo] = ouvintes[tipo] || []).push(fn); aoSair(() => { ouvintes[tipo] = ouvintes[tipo].filter(f => f !== fn); }); }
  let seq = 0;

  // sem argumentos: evento novo, com a hora atual; os iniciais recebem hora no passado e tipo definido
  function novaOcorrencia(quando, cat) {
    const d = BD.gerarDemanda(quando, cat); d.id = ++seq;
    vivo.ocorrencias.unshift(d); vivo.ocorrencias.length = Math.min(vivo.ocorrencias.length, 40);
    if (!quando) { vivo.pedidosAbertos++; emitir('cidadao', d); }
  }
  function novaPlaca(quando, modelo) {
    const p = BD.gerarPlaca(quando, modelo); p.id = ++seq;
    vivo.placas.unshift(p); vivo.placas.length = Math.min(vivo.placas.length, 30);
    if (!quando) {
      if (p.grave) { vivo.alertasTransito++; alerta(`${p.tipo}: placa ${p.placa} em ${p.via}`, 'camera', 'transito'); }
      emitir('placa', p);
    }
  }
  function novaSaude(quando, modelo) {
    const s = BD.gerarDemandaSaude(quando, modelo); s.id = ++seq;
    vivo.saude.unshift(s); vivo.saude.length = Math.min(vivo.saude.length, 30);
    if (!quando) { if (s.prioridade === 'alta') alerta(`${s.ubs}: ${s.texto}`, s.icone, 'saude'); emitir('saude', s); }
  }
  // eventos iniciais: tipos sem repetição e horários espalhados nos últimos 30 a 60 minutos
  const MF = DADOS.modelosFeed, janela = 30 + Math.random() * 30;
  const iniciais = [].concat(
    BD.embaralhar(MF.cidadao).map(c => q => novaOcorrencia(q, c)),
    BD.embaralhar(MF.placas.filter((p, i, l) => l.findIndex(x => x.tipo === p.tipo) === i)).map(p => q => novaPlaca(q, p)),
    BD.embaralhar(MF.saude).map(s => q => novaSaude(q, s))
  );
  BD.embaralhar(iniciais).forEach((criar, i, l) => criar(BD.minutosAtras(janela - (janela - 2) * (i + Math.random() * 0.8) / l.length)));
  ['ocorrencias', 'placas', 'saude'].forEach(k => vivo[k].sort((a, b) => b.ts - a.ts));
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
  // BD.criarMapa chama invalidateSize quando o container fica visível (rota nova ou troca de aba)
  function mapaEm(id, opts) {
    const m = BD.criarMapa(document.getElementById(id), opts);
    if (m) aoSair(() => m.remove());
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
    const bases = S.drones.bases, RR = BD.resumoRetorno();
    const abertasHoje = demandasVivas.concat(S.demandas).filter(d => d.diasAtras === 0 && d.status === 'aberta');
    const porB = {};
    abertasHoje.forEach(d => { porB[d.bairro] = (porB[d.bairro] || 0) + 1; });
    const topoB = Object.keys(porB).sort((a, b) => porB[b] - porB[a])[0];
    const ppp = R.editaisReais[0];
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
      // um item por tipo de evento (o mais recente), do mais novo para o mais antigo
      const desenhar = () => {
        const itens = vivo.ocorrencias.map(d => ({ ts: d.ts, tipo: d.categoria, h: itemOcorrencia(d) }))
          .concat(vivo.placas.map(p => ({ ts: p.ts, tipo: p.tipo, h: itemPlaca(p) })))
          .concat(vivo.saude.map(s => ({ ts: s.ts, tipo: s.tipo, h: itemSaude(s) })))
          .sort((a, b) => b.ts - a.ts);
        feed.innerHTML = BD.unicosPorTipo(itens, x => x.tipo, 16).map(x => x.h).join('');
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
        ${kpi({ icone: 'lista', rot: 'Pedidos abertos no 156', val: BD.num(vivo.pedidosAbertos), id: 'k-pedidos', det: 'Só a zeladoria 156, acumulado em aberto; atualiza a cada pedido' })}
        ${kpi({ icone: 'relogio', rot: 'Tempo médio de espera nas UBS', val: BD.num(media(S.ubs, u => u.espera), 0) + ' min', id: 'k-espera', det: 'Média das 22 unidades agora' })}
        ${kpi({ icone: 'wifi', rot: 'Escolas online', val: online + ' de ' + R.escolas.valor, det: BD.pct(online / R.escolas.valor * 100) + ' com link estável', cor: 'verde' })}
        ${kpi({ icone: 'alerta', rot: 'Alertas de trânsito ativos', val: BD.num(vivo.alertasTransito), id: 'k-transito', det: 'Câmeras LPR e ocorrências', cor: 'vermelho' })}
        ${kpi({ icone: 'documento', rot: 'Contratos vencendo em 60 dias', val: venc60, det: 'Planejar renovação ou nova licitação', cor: 'ambar' })}
        ${kpi({ icone: 'martelo', rot: 'Licitações com alerta de risco', val: licRisco + ' de ' + S.licitacoes.length, det: 'Ver detalhes em Licitações', cor: 'vermelho' })}
      </div>
      <div class="grade g3 atalhos-mod">
        <a class="cartao atalho-mod" href="#/drones">${I('drone', 'g')}<div><span class="rot">Drones agora nas ${bases.length} bases</span><b>${resumoBases(bases)}</b><span class="det">${bases.length} bases automáticas cobrindo toda a cidade ${sim()}</span></div>${I('seta')}</a>
        <a class="cartao atalho-mod" href="#/demandas">${I('pino', 'g')}<div><span class="rot">Mapa de demandas, todos os canais</span><b>${BD.num(abertasHoje.length)} novas hoje na cidade${topoB ? ' · ' + esc(topoB) + ' lidera com ' + porB[topoB] : ''}</b><span class="det">Abertas hoje em todos os canais (app, 156, WhatsApp, Ouvidoria e outros). Diferente dos pedidos abertos no 156, que somam só a zeladoria acumulada. ${sim()}</span></div>${I('seta')}</a>
        <a class="cartao atalho-mod" href="#/retorno">${I('retorno', 'g')}<div><span class="rot">Retorno estimado em 5 anos</span><b>R$ ${BD.num(RR.conservador.ret)} mi a R$ ${BD.num(RR.meta.ret)} mi</b><span class="det">Investimento que se paga ${BD.seloCalc()}</span></div>${I('seta')}</a>
        <a class="cartao atalho-mod" href="#/juridico">${I('livro', 'g')}<div><span class="rot">Jurídico integrado</span><b>Dívida ativa de ${BD.compacto(R.dividaAtiva2025.bruto)}</b><span class="det">${S.juridico.intimacoes.filter(x => x.dias <= 7).length} intimações vencem em 7 dias ${sim()}</span></div>${I('seta')}</a>
        <a class="cartao atalho-mod" href="#/editais">${I('radar', 'g')}<div><span class="rot">Editais e oportunidades</span><b>PPP de iluminação: janela até ${BD.data(ppp.prazo).slice(0, 5)}</b><span class="det">Barueri elegível, até R$ 50 mi para estudos ${real(ppp.fonte)}</span></div>${I('seta')}</a>
        <a class="cartao atalho-mod" href="#/comunicacao">${I('mensagem', 'g')}<div><span class="rot">Central de avisos</span><b>${BD.pct(S.comunicacao.historico[0].lidos, 0)} leram o alerta de chuva</b><span class="det">Avisos por bairro, tema e canal ${sim()}</span></div>${I('seta')}</a>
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

  // ===== Investimento e retorno =====
  const mi = v => 'R$ ' + BD.num(v, 1) + ' mi';
  M.retorno = function (m) {
    const RT = S.retorno, C = RT.cenarios, calc = BD.seloCalc(), RR = BD.resumoRetorno();
    const acum = l => l.map((_, i) => +soma(l.slice(0, i + 1), x => x).toFixed(1));
    const tot = c => { const inv = soma(c.investimento, x => x), ret = soma(c.retorno, x => x); return { inv, ret, liq: ret - inv, mult: ret / inv }; };
    const T = { conservador: tot(C.conservador), meta: tot(C.meta) };
    const tc = T.conservador, tm = T.meta;
    const totalAlav = k => soma(RT.alavancas, a => a[k]);
    let cen = 'conservador';
    function aplicar() {
      const c = C[cen], t = T[cen];
      $('#r-ret').textContent = mi(t.ret);
      $('#r-inv').textContent = mi(t.inv);
      $('#r-liq').textContent = mi(t.liq);
      $('#r-mult').textContent = 'R$ ' + BD.num(t.mult, 1);
      $('#r-eq').textContent = c.equilibrio[0].toUpperCase() + c.equilibrio.slice(1);
      $$('[data-cen]').forEach(b => { const on = b.dataset.cen === cen; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); });
      $$('.t-alav [data-col]').forEach(td => td.classList.toggle('col-on', td.dataset.col === cen));
      BD.grafico('g-retorno', {
        type: 'line',
        data: { labels: ['Ano 1', 'Ano 2', 'Ano 3', 'Ano 4', 'Ano 5'], datasets: [
          { label: 'Retorno acumulado', data: acum(c.retorno), borderColor: BD.CORES[1], backgroundColor: 'rgba(16,185,129,.12)', fill: true, tension: .3, borderWidth: 3, pointRadius: 4 },
          { label: 'Investimento acumulado', data: acum(c.investimento), borderColor: '#EF4444', backgroundColor: '#EF4444', borderWidth: 2, borderDash: [6, 4], tension: .3, pointRadius: 4 }
        ] },
        options: { interaction: { mode: 'index', intersect: false }, plugins: { legend: { position: 'top', align: 'end' }, tooltip: { callbacks: { label: x => ` ${x.dataset.label}: ${mi(x.raw)}` } } }, scales: { y: { beginAtZero: true, suggestedMax: 400, ticks: { callback: v => 'R$ ' + v + ' mi' } }, x: { grid: { display: false } } } }
      });
    }
    depois(() => {
      $('#cenarios').addEventListener('click', e => { const b = e.target.closest('[data-cen]'); if (b) { cen = b.dataset.cen; aplicar(); } });
      aplicar();
    });
    const ganhos = [
      ['drone', 'Resposta a ocorrências em minutos com drones', 'O drone chega antes da viatura e mostra a cena ao vivo.'],
      ['olho', 'Menos vistorias de campo', 'Imagem aérea substitui boa parte das idas a pé.'],
      ['pino', 'Demandas da cidade mapeadas em tempo real', 'Todos os canais num só mapa, por bairro e por tema.'],
      ['grafico', 'Decisão com dados do dia', 'Custo, impacto e prazo na mesma tela.']
    ];
    return cab(m, `<div class="selos">${calc}</div>`) + `
      <div class="cartao heroi-retorno">
        <div><h2>Barueri Digital não é despesa. É investimento que se paga.</h2><p>Em 5 anos, cada R$ 1 investido volta entre R$ ${BD.num(tc.mult, 1)} e R$ ${BD.num(tm.mult, 1)} ao caixa da prefeitura, com receita que hoje fica na mesa.</p><p class="base-retorno" id="base-retorno">${RR.base} ${RR.cenarios}</p></div>
        <div class="abas-g" id="cenarios" role="tablist" aria-label="Cenário"><button role="tab" data-cen="conservador">Conservador</button><button role="tab" data-cen="meta">Meta</button></div>
      </div>
      <div class="kpis k5">
        ${kpi({ icone: 'retorno', rot: 'Retorno em 5 anos', val: mi(tc.ret), id: 'r-ret', det: `Conservador ${mi(tc.ret)} · meta ${mi(tm.ret)}`, cor: 'verde', selo: calc })}
        ${kpi({ icone: 'moeda', rot: 'Investimento total em 5 anos', val: mi(tc.inv), id: 'r-inv', det: `Conservador ${mi(tc.inv)} · meta ${mi(tm.inv)}`, selo: calc })}
        ${kpi({ icone: 'tendencia', rot: 'Retorno líquido', val: mi(tc.liq), id: 'r-liq', det: `De ${mi(tc.liq)} a ${mi(tm.liq)}`, cor: 'verde', selo: calc })}
        ${kpi({ icone: 'alvo', rot: 'Cada R$ 1 investido volta', val: 'R$ ' + BD.num(tc.mult, 1), id: 'r-mult', det: `De R$ ${BD.num(tc.mult, 1)} (conservador: custo alto, ganho baixo) a R$ ${BD.num(tm.mult, 1)} (meta: custo baixo, ganho alto)`, cor: 'ambar', selo: calc })}
        ${kpi({ icone: 'calendario', rot: 'Ponto de equilíbrio', val: 'Mês 21', id: 'r-eq', det: `Conservador: ${C.conservador.equilibrio} · meta: ${C.meta.equilibrio}`, selo: calc })}
      </div>
      <div class="grade g21" style="margin-bottom:16px">
        <div class="cartao">${topoCartao('Investimento acumulado x retorno acumulado (R$ milhões)', 'grafico', calc)}<div class="graf" style="height:300px"><canvas id="g-retorno" role="img" aria-label="Gráfico de linhas do investimento acumulado e do retorno acumulado do ano 1 ao ano 5"></canvas></div></div>
        <div class="cartao">${topoCartao('Ganhos que não entram na conta', 'estrela')}
          ${ganhos.map(x => `<div class="integracao">${I(x[0])}<div style="flex:1"><b>${x[1]}</b><br><span class="peq mut">${x[2]}</span></div></div>`).join('')}
        </div>
      </div>
      <div class="cartao" style="margin-bottom:16px">${topoCartao('De onde vem o retorno: alavancas por ano em plena operação (R$ milhões)', 'barras', calc)}
        <div class="tabela-wrap"><table class="tabela estatica t-alav"><thead><tr><th scope="col">Alavanca</th><th scope="col" class="dir" data-col="conservador">Conservador</th><th scope="col" class="dir" data-col="meta">Meta</th></tr></thead><tbody>
          ${RT.alavancas.map(a => `<tr><td>${esc(a.nome)}</td><td class="dir num" data-col="conservador">${BD.num(a.conservador, 1)}</td><td class="dir num" data-col="meta">${BD.num(a.meta, 1)}</td></tr>`).join('')}
          <tr class="total"><td>Total por ano</td><td class="dir num" data-col="conservador">${BD.num(totalAlav('conservador'), 1)}</td><td class="dir num" data-col="meta">${BD.num(totalAlav('meta'), 1)}</td></tr>
        </tbody></table></div>
      </div>
      <div class="cartao info-box">${topoCartao('Premissas do cálculo', 'documento', calc)}
        <p style="margin:0">Cálculo a confirmar. Investimento: plataforma R$ 18 a 30 mi em 24 meses, drones R$ 2,5 a 3,5 mi de equipamento e R$ 2 a 3 mi por ano de operação, sustentação R$ 4 a 6 mi por ano a partir do ano 3. Rampa de resultado: 25% no ano 1, 60% no ano 2, 100% a partir do ano 3.</p>
      </div>`;
  };

  // ===== Drones 24h =====
  const COR_DRONE = { pronta: '#10B981', 'em voo': '#1D4ED8', recarregando: '#F59E0B' };
  const CLS_DRONE = { pronta: 'ok', 'em voo': 'info', recarregando: 'alerta' };
  // todos os estados, mesmo com zero, para a soma fechar o total de bases
  function resumoBases(B) {
    const n = st => B.filter(b => b.status === st).length, p = n('pronta');
    return `${n('em voo')} em voo · ${p} ${p === 1 ? 'pronta' : 'prontas'} · ${n('recarregando')} recarregando`;
  }
  const CLS_MISSAO = { 'a caminho': 'info', 'no local': 'alerta', 'resolvida sem viatura': 'ok', 'equipe acionada': 'neutro' };
  const COR_TIPO = { 'Ampliação não declarada': '#1D4ED8', 'Nova edificação': '#EF4444', 'Piscina': '#0891B2', 'Mudança de uso para comércio': '#7C3AED', 'Cobertura ou edícula': '#F59E0B' };
  const CLS_DIV = { 'em análise': 'alerta', notificado: 'info', regularizado: 'ok' };
  const fmtSeg = s => Math.floor(s / 60) + ' min' + (s % 60 ? ' ' + (s % 60) + ' s' : '');
  const distKm = (a, b) => { const x = (b.lng - a.lng) * 111.32 * Math.cos(a.lat * Math.PI / 180), y = (b.lat - a.lat) * 110.57; return Math.sqrt(x * x + y * y); };
  M.drones = function (m, sub) {
    const aba = sub === 'tributos' ? 'tributos' : 'monitor';
    depois(() => $$('.abas-g button').forEach(b => b.addEventListener('click', () => { location.hash = '#/drones' + (b.dataset.aba === 'tributos' ? '/tributos' : ''); })));
    return cab(m, aba === 'monitor' ? '<span class="ao-vivo">ao vivo</span>' : '') +
      `<div class="abas-g" role="tablist"><button role="tab" data-aba="monitor" class="${aba === 'monitor' ? 'on' : ''}" aria-selected="${aba === 'monitor'}">Monitoramento 24h</button><button role="tab" data-aba="tributos" class="${aba === 'tributos' ? 'on' : ''}" aria-selected="${aba === 'tributos'}">Mapeamento para tributos</button></div>` +
      (aba === 'tributos' ? dronesTributos() : dronesMonitor());
  };

  function dronesMonitor() {
    const D = S.drones, B = D.bases;
    const est = { missoes: D.missoesHoje, somaSeg: D.tempoMedioSeg * D.missoesHoje, semViatura: Math.round(D.missoesHoje * D.pctSemViatura / 100) };
    const log = D.missoes.slice();
    const iconeBase = b => L.divIcon({ className: '', html: `<div class="base-drone" style="background:${COR_DRONE[b.status]}">${I('drone')}</div>`, iconSize: [30, 30], iconAnchor: [15, 15] });
    const popBase = b => `<b>${esc(b.nome)}</b><br>Status: ${b.status}<br>Raio de ${b.raioKm} km · ${b.voosHoje} voos hoje<br>Bateria ${b.bateria}%`;
    depois(() => {
      const desenharBases = () => { const k = $('#k-bases-st'); if (k) k.textContent = resumoBases(B); const el = $('#lista-bases'); if (el) el.innerHTML = B.map(b => `<div class="base-item"><span class="ic-st" style="background:${COR_DRONE[b.status]}">${I('drone')}</span><div class="txt"><b>${esc(b.nome)}</b><span class="peq mut">${b.voosHoje} voos hoje · bateria ${b.bateria}%</span></div><span class="pilula ${CLS_DRONE[b.status]}">${b.status}</span></div>`).join(''); };
      const desenharFeed = () => { const f = $('#feed-drones'); if (f) f.innerHTML = BD.unicosPorTipo(log, x => x.origem, 14).map(x => `<div class="feed-item">${I('drone')}<div><strong>${esc(x.origem)}</strong> · ${esc(x.bairro)}<div class="meta">${esc(x.base)} · chegada em ${fmtSeg(x.chegadaSeg)} · ${x.hora}</div></div><div class="acoes"><span class="pilula ${CLS_MISSAO[x.status]}">${x.status}</span></div></div>`).join(''); };
      const kpis = () => {
        $('#k-missoes').textContent = BD.num(est.missoes);
        $('#k-chegada').textContent = fmtSeg(Math.round(est.somaSeg / est.missoes));
        $('#k-semviatura').textContent = BD.pct(est.semViatura / est.missoes * 100, 0);
      };
      const mapa = mapaEm('mapa-drones');
      const marc = [], circ = [], voos = [], recarga = {};
      if (mapa) B.forEach((b, i) => {
        circ[i] = L.circle([b.lat, b.lng], { radius: b.raioKm * 1000, color: COR_DRONE[b.status], weight: 1.5, fillColor: COR_DRONE[b.status], fillOpacity: .07 }).addTo(mapa);
        marc[i] = L.marker([b.lat, b.lng], { icon: iconeBase(b) }).addTo(mapa).bindPopup(popBase(b));
      });
      const mudar = (i, st) => {
        B[i].status = st;
        if (st === 'recarregando') recarga[i] = 30;
        if (mapa) { marc[i].setIcon(iconeBase(B[i])); marc[i].setPopupContent(popBase(B[i])); circ[i].setStyle({ color: COR_DRONE[st], fillColor: COR_DRONE[st] }); }
        desenharBases();
      };
      function lancar(i, alvo, origem, bairro, contar) {
        const b = B[i];
        const seg = Math.max(90, Math.min(210, Math.round(45 + distKm(b, alvo) * 55)));
        const x = { origem, bairro, base: b.nome, chegadaSeg: seg, status: 'a caminho', hora: BD.hora().slice(0, 5) };
        log.unshift(x); log.length = Math.min(log.length, 30);
        b.voosHoje++;
        mudar(i, 'em voo');
        // tempo comprimido: 1 s na tela equivale a 20 s de voo (ticks de 200 ms)
        const v = { i, alvo, x, fase: 'ida', passo: 0, passos: Math.max(5, Math.round(seg / 20 * 5)) };
        if (mapa) {
          v.alvoM = L.circleMarker([alvo.lat, alvo.lng], { radius: 9, color: '#EF4444', weight: 2, fillColor: '#EF4444', fillOpacity: .25 }).addTo(mapa).bindPopup(`<b>${esc(origem)}</b><br>${esc(bairro)}`);
          v.rota = L.polyline([[b.lat, b.lng], [alvo.lat, alvo.lng]], { color: '#1D4ED8', weight: 2, dashArray: '4 6', opacity: .7 }).addTo(mapa);
          v.m = L.marker([b.lat, b.lng], { icon: L.divIcon({ className: '', html: `<div class="drone-voo">${I('drone')}</div>`, iconSize: [26, 26], iconAnchor: [13, 13] }), zIndexOffset: 1000 }).addTo(mapa);
        }
        voos.push(v);
        if (contar) { est.missoes++; est.somaSeg += seg; }
        desenharFeed(); kpis();
      }
      const tira = l => { if (l && mapa && mapa.hasLayer(l)) mapa.removeLayer(l); };
      const tick = setInterval(() => {
        Object.keys(recarga).forEach(i => { if (--recarga[i] <= 0) { delete recarga[i]; mudar(+i, 'pronta'); } });
        for (let k = voos.length - 1; k >= 0; k--) {
          const v = voos[k], b = B[v.i];
          v.passo++;
          if (v.fase === 'local') {
            if (v.passo < 20) continue;
            const resolvida = Math.random() < 0.3;
            v.x.status = resolvida ? 'resolvida sem viatura' : 'equipe acionada';
            if (resolvida) est.semViatura++;
            tira(v.alvoM);
            v.fase = 'volta'; v.passo = 0;
            desenharFeed(); kpis();
            continue;
          }
          const t = Math.min(1, v.passo / v.passos), p = v.fase === 'volta' ? 1 - t : t;
          if (v.m) v.m.setLatLng([b.lat + (v.alvo.lat - b.lat) * p, b.lng + (v.alvo.lng - b.lng) * p]);
          if (t < 1) continue;
          if (v.fase === 'ida') { v.fase = 'local'; v.passo = 0; v.x.status = 'no local'; desenharFeed(); }
          else { tira(v.m); tira(v.rota); voos.splice(k, 1); mudar(v.i, 'recarregando'); }
        }
      }, 200);
      const perto = (alvo, lista) => lista.sort((a, c) => distKm(B[a], alvo) - distKm(B[c], alvo))[0];
      const pontoPerto = b => ({ lat: b.lat + (Math.random() - .5) * 0.014, lng: b.lng + (Math.random() - .5) * 0.014 });
      // bases que já estão em voo ao abrir o módulo ganham uma missão em andamento
      B.forEach((b, i) => {
        if (b.status === 'recarregando') recarga[i] = 25;
        if (b.status !== 'em voo') return;
        const bairro = DADOS.bairros.slice().sort((a, c) => distKm(b, a) - distKm(b, c))[1];
        lancar(i, pontoPerto(bairro), BD.sortear(DADOS.modelosFeed.drones), bairro.nome, false);
      });
      const parar = BD.aCada(5, 9, () => {
        const bairro = BD.sortear(DADOS.bairros), alvo = pontoPerto(bairro);
        const livres = B.map((_, i) => i).filter(i => B[i].status === 'pronta');
        if (livres.length) lancar(perto(alvo, livres), alvo, BD.sortear(DADOS.modelosFeed.drones), bairro.nome, true);
      });
      aoSair(() => { clearInterval(tick); parar(); });
      desenharBases(); desenharFeed(); kpis();
    });
    const leg = Object.keys(COR_DRONE).map(k => `<span><i style="background:${COR_DRONE[k]}"></i>${k}</span>`).join('') + '<span><i style="background:#EF4444"></i>ocorrência</span>';
    return `
      <div class="kpis k6">
        ${kpi({ icone: 'drone', rot: 'Bases automáticas', val: B.length, det: `<span id="k-bases-st">${resumoBases(B)}</span>` })}
        ${kpi({ icone: 'mapa', rot: 'Cobertura do território', val: '100%', det: BD.num(R.areaKm2.valor, 1) + ' km² cobertos', cor: 'verde', selo: real(R.areaKm2.fonte) })}
        ${kpi({ icone: 'relogio', rot: 'Tempo médio de chegada', val: fmtSeg(D.tempoMedioSeg), id: 'k-chegada', det: 'Do alerta ao drone no local' })}
        ${kpi({ icone: 'alvo', rot: 'Missões hoje', val: BD.num(D.missoesHoje), id: 'k-missoes', det: 'Atualiza a cada novo voo', cor: 'ambar' })}
        ${kpi({ icone: 'calendario', rot: 'Horas de voo no mês', val: BD.num(D.horasVooMes) + ' h', det: 'Soma das 7 bases' })}
        ${kpi({ icone: 'escudo', rot: 'Resolvidas sem deslocar viatura', val: BD.pct(D.pctSemViatura, 0), id: 'k-semviatura', det: 'Ocorrências encerradas só com o drone', cor: 'verde' })}
      </div>
      <div class="grade g21">
        <div class="cartao">${topoCartao('Bases e voos agora', 'mapa', sim())}<div class="legenda-st">${leg}</div><div id="mapa-drones" class="mapa m-alto" role="region" aria-label="Mapa das bases de drones e dos voos em andamento"></div></div>
        <div class="cartao">${topoCartao('Missões ao vivo', 'sino', '<span class="ao-vivo">ao vivo</span>' + sim())}<div class="feed feed-m-alto" id="feed-drones" aria-live="polite"></div></div>
      </div>
      <div class="grade g21" style="margin-top:16px">
        <div class="cartao">${topoCartao('Status das bases', 'drone', sim())}<p class="peq mut" style="margin-top:-6px">Cada base tem um drone em estação de recarga automática, com raio de 2 km.</p><div class="bases-lista" id="lista-bases"></div></div>
        <div class="cartao info-box">${topoCartao('Referência e conformidade', 'escudo', real(R.chulaVista.fonte))}
          <p>Referência internacional: em Chula Vista (EUA) o drone chegou em média em ${R.chulaVista.chegadaSeg} segundos e mais de ${R.chulaVista.pctSemViatura}% dos chamados foram resolvidos sem enviar viatura (Polícia de Chula Vista).</p>
          <p class="peq mut" style="margin:0">Operação com autorização da ANAC (RBAC-E 94) e acesso ao espaço aéreo pelo DECEA (ICA 100-40).</p>
        </div>
      </div>`;
  }

  function dronesTributos() {
    const MP = S.mapeamento, Im = MP.imoveis, ip = R.iptu2026;
    const TIPOS = Object.keys(COR_TIPO);
    const pontoTipo = t => `<span class="linha" style="gap:6px;white-space:nowrap"><span class="ponto-tipo" style="background:${COR_TIPO[t]}"></span>${esc(t)}</span>`;
    const popImovel = x => `<b>${x.inscricao}</b><br>${esc(x.tipo)} · ${esc(x.bairro)}<br>${BD.num(x.areaCadastrada)} m² cadastrados, ${BD.num(x.areaMedida)} m² medidos<br>IPTU ${BD.brl(x.iptuAtual, false)} para ${BD.brl(x.iptuRevisado, false)}`;
    let tab;
    depois(() => {
      const mapa = mapaEm('mapa-trib');
      if (mapa) BD.controleCamadas(mapa, $('#cam-trib'), TIPOS.map((t, i) => ({ id: 't' + i, nome: t, cor: COR_TIPO[t], on: true, grupo: g(Im.filter(x => x.tipo === t), COR_TIPO[t], 7, popImovel) })));
      tab = BD.tabela($('#t-trib'), {
        dados: Im, placeholder: 'Buscar inscrição, bairro ou tipo', altura: 460, ordem: { col: 7, dir: -1 },
        colunas: [
          { chave: 'inscricao', titulo: 'Inscrição', fmt: v => `<span class="num">${v}</span>` },
          { chave: 'bairro', titulo: 'Bairro' },
          { chave: 'tipo', titulo: 'Tipo', fmt: pontoTipo },
          { chave: 'areaCadastrada', titulo: 'Área cadastrada', dir: true, fmt: v => BD.num(v) + ' m²' },
          { chave: 'areaMedida', titulo: 'Área medida', dir: true, fmt: v => BD.num(v) + ' m²' },
          { chave: 'difPct', titulo: 'Diferença', dir: true, fmt: v => `<span class="vermelho-t forte">+${BD.pct(v, 0)}</span>` },
          { chave: 'iptuAtual', titulo: 'IPTU atual', dir: true, fmt: v => BD.brl(v, false) },
          { chave: 'iptuRevisado', titulo: 'IPTU revisado estimado', dir: true, fmt: (v, r) => `${BD.brl(v, false)} <span class="verde-t peq forte">+${BD.brl(v - r.iptuAtual, false)}</span>` },
          { chave: 'status', titulo: 'Status', ordenar: r => ['em análise', 'notificado', 'regularizado'].indexOf(r.status), fmt: v => `<span class="pilula ${CLS_DIV[v]}">${v}</span>` },
          { chave: 'inscricao', titulo: 'Ação', ordenar: () => 0, fmt: (v, r) => r.status === 'em análise' ? `<button class="btn peq sec" data-notif="${v}">Gerar notificação</button>` : '<span class="peq mut">sem ação</span>' }
        ],
        filtros: [
          { rotulo: 'Tipo', opcoes: TIPOS, teste: (r, v) => r.tipo === v },
          { rotulo: 'Status', opcoes: ['em análise', 'notificado', 'regularizado'], teste: (r, v) => r.status === v }
        ]
      });
      $('#t-trib').addEventListener('click', e => {
        const b = e.target.closest('[data-notif]'); if (!b) return;
        const x = Im.find(i => i.inscricao === b.dataset.notif);
        x.status = 'notificado'; tab.atualizar(Im);
        BD.toast(`Notificação de revisão cadastral gerada para ${x.inscricao} (simulação)`);
      });
    });
    const porTipo = TIPOS.map(t => { const l = Im.filter(x => x.tipo === t); return { t, n: l.length, adic: soma(l, x => x.iptuRevisado - x.iptuAtual) }; });
    const maxAd = Math.max.apply(null, porTipo.map(x => x.adic));
    return `
      <div class="kpis k5">
        ${kpi({ icone: 'predio', rot: 'Imóveis tributados no IPTU 2026', val: BD.num(ip.imoveis), det: 'Base do cadastro imobiliário', selo: real(ip.fonte) })}
        ${kpi({ icone: 'moeda', rot: 'Lançamento do IPTU 2026', val: BD.brl(ip.lancamento, false), det: 'Valor lançado no ano', cor: 'verde', selo: real(ip.fonte) })}
        ${kpi({ icone: 'drone', rot: 'Imóveis já sobrevoados no ciclo', val: BD.pct(MP.sobrevoadosPct, 0), det: BD.num(MP.imoveisSobrevoados) + ' imóveis com imagem nova' })}
        ${kpi({ icone: 'camada', rot: 'Divergências encontradas', val: BD.num(MP.divergencias), det: 'Área ou uso diferente do cadastro', cor: 'ambar' })}
        ${kpi({ icone: 'tendencia', rot: 'IPTU adicional estimado por ano', val: 'R$ ' + BD.num(MP.iptuAdicionalAno.conservador / 1e6, 1) + ' a ' + BD.num(MP.iptuAdicionalAno.meta / 1e6, 1) + ' mi', det: 'Conservador a meta, ver Investimento e retorno', cor: 'verde', selo: BD.seloCalc() })}
      </div>
      <div class="grade g21" style="margin-bottom:16px">
        <div class="cartao">${topoCartao('Divergências no mapa', 'mapa', sim())}<div id="cam-trib"></div><div id="mapa-trib" class="mapa m-medio" role="region" aria-label="Mapa dos imóveis com divergência por tipo"></div></div>
        <div class="cartao">${topoCartao('Amostra por tipo', 'barras', sim())}
          ${porTipo.map(x => `<div style="padding:8px 0;border-bottom:1px solid #F1F5F9"><div class="linha entre peq">${pontoTipo(x.t)}<b class="num">${x.n}</b></div><div style="margin-top:6px">${barraMini(x.adic, maxAd, COR_TIPO[x.t], '+' + BD.compacto(x.adic))}</div></div>`).join('')}
          <p class="peq mut" style="margin:10px 0 0">IPTU adicional por ano somado na amostra de ${Im.length} imóveis.</p>
        </div>
      </div>
      <div class="cartao">${topoCartao('Imóveis com divergência (amostra)', 'camada', sim())}
        <p class="peq mut" style="margin-top:-6px">Na prática, cada imóvel passa por conferência do fiscal antes de qualquer cobrança.</p>
        <div id="t-trib"></div>
      </div>`;
  }

  // ===== Mapa de demandas =====
  M.demandas = function (m) {
    const OV = R.ouvidoria2025;
    const TEMAS = DADOS.modelosFeed.temasDemanda, CANAIS = DADOS.modelosFeed.canaisDemanda;
    const ICONE_TEMA = {};
    TEMAS.forEach(t => { ICONE_TEMA[t.tema] = t.icone; });
    const LIM_P = { hoje: 1, '7': 7, '30': 30 };
    const filtro = { tema: '', canal: '', periodo: '7' };
    const todas = () => demandasVivas.concat(S.demandas);
    const filtradas = () => todas().filter(d => d.diasAtras < LIM_P[filtro.periodo] && (!filtro.tema || d.tema === filtro.tema) && (!filtro.canal || d.canal === filtro.canal));
    const contar = (l, k) => { const c = {}; l.forEach(d => { c[d[k]] = (c[d[k]] || 0) + 1; }); return Object.keys(c).map(x => ({ nome: x, n: c[x] })).sort((a, b) => b.n - a.n); };
    const resumo = (l, nome, extra) => {
      const res = l.filter(d => d.status === 'resolvida');
      return Object.assign({ bairro: nome, total: l.length, abertas: l.length - res.length, resolvidas: res.length, prazo: res.length ? media(res, d => d.prazoDias) : null, satisfacao: res.length ? media(res, d => d.satisfacao) : null }, extra);
    };
    const porBairro = l => DADOS.bairros.map(b => resumo(l.filter(d => d.bairro === b.nome), b.nome, { lat: b.lat, lng: b.lng }));
    // bairro da visita: vem da busca global ou é o que tem mais demandas abertas
    let visita = DADOS.bairros.some(b => b.nome === buscaPendente) ? buscaPendente : porBairro(todas()).sort((a, b) => b.abertas - a.abertas)[0].bairro;
    if (visita === buscaPendente) buscaPendente = '';
    const semana = todas().filter(d => d.diasAtras < 7), anterior = todas().filter(d => d.diasAtras >= 7 && d.diasAtras < 14);
    const altas = contar(semana, 'tema').slice(0, 6).map(t => { const a = anterior.filter(d => d.tema === t.nome).length; return Object.assign({ antes: a, var: a ? (t.n - a) / a * 100 : 100 }, t); });
    const itemDemanda = d => `<div class="feed-item">${I(d.icone)}<div><strong>${esc(d.tema)}</strong> · ${esc(d.bairro)}<div class="meta">${d.protocolo} · ${esc(d.canal)} · ${d.hora || 'hoje'}</div></div><div class="acoes"><span class="pilula ${d.status === 'aberta' ? 'alerta' : 'ok'}">${d.status}</span></div></div>`;
    const fmtNulo = (v, f) => v === null ? '<span class="mut">sem dado</span>' : f(v);
    let mapa, camada, tab;
    function desenharPauta() {
      const l = todas().filter(d => d.bairro === visita);
      const r = resumo(l, visita);
      const topo = contar(l.filter(d => d.status === 'aberta'), 'tema').slice(0, 5);
      const ent = S.entregas.filter(e => e.bairro === visita);
      const hoje = new Date(DADOS.geradoEm + 'T12:00').toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' });
      $('#pauta-corpo').innerHTML = `
        <div class="pauta-cab"><h2>Pauta da visita: ${esc(visita)}</h2><p class="peq mut">Preparada em ${hoje} pelo Barueri Digital, com as demandas dos últimos 30 dias de todos os canais.</p></div>
        <div class="pauta-nums">
          <div><b class="num">${BD.num(r.abertas)}</b><span>demandas abertas</span></div>
          <div><b class="num">${BD.num(r.resolvidas)}</b><span>resolvidas em 30 dias</span></div>
          <div><b class="num">${r.satisfacao === null ? 'sem dado' : BD.num(r.satisfacao, 1) + ' de 5'}</b><span>satisfação dos moradores</span></div>
          <div><b class="num">${r.prazo === null ? 'sem dado' : BD.num(r.prazo, 1) + ' dias'}</b><span>prazo médio de solução</span></div>
        </div>
        <div class="grade g2">
          <div><h3>5 maiores demandas abertas</h3><ol class="pauta-lista">${topo.length ? topo.map(t => `<li>${I(ICONE_TEMA[t.nome] || 'alerta')}<span>${esc(t.nome)}</span><b class="num">${t.n}</b></li>`).join('') : '<li><span>Nenhuma demanda aberta</span></li>'}</ol></div>
          <div><h3>Você pediu, a prefeitura fez</h3><ul class="pauta-lista">${ent.map(e => `<li>${I('check')}<span>${esc(e.titulo)}<small>${BD.data(e.data)} · ${e.pedidos} pedidos de moradores</small></span></li>`).join('')}</ul></div>
        </div>`;
    }
    function atualizar() {
      const l = filtradas();
      const pb = porBairro(l);
      const tot = resumo(l, '');
      $('#resumo-dem').innerHTML = `<b class="num">${BD.num(tot.total)}</b> demandas · <b class="num">${BD.num(tot.abertas)}</b> abertas · <b class="num">${BD.num(tot.resolvidas)}</b> resolvidas${tot.satisfacao === null ? '' : ` · satisfação <b class="num">${BD.num(tot.satisfacao, 1)}</b>`}`;
      if (tab) tab.atualizar(pb);
      if (!mapa) return;
      if (camada) mapa.removeLayer(camada);
      const max = Math.max.apply(null, pb.map(x => x.total).concat([1]));
      camada = L.layerGroup(pb.filter(x => x.total).map(x => {
        const fatia = x.abertas / x.total, cor = fatia > 0.5 ? '#EF4444' : fatia > 0.3 ? '#F59E0B' : '#1D4ED8';
        return L.circle([x.lat, x.lng], { radius: 170 + Math.sqrt(x.total / max) * 650, color: cor, weight: 1.5, fillColor: cor, fillOpacity: .15 + .3 * x.total / max })
          .bindPopup(`<b>${esc(x.bairro)}</b><br>${x.total} demandas · ${x.abertas} abertas<br>Tema principal: ${esc(contar(l.filter(d => d.bairro === x.bairro), 'tema')[0].nome)}`)
          .bindTooltip(String(x.total), { permanent: true, direction: 'center', className: 'rotulo-circulo' });
      })).addTo(mapa);
    }
    depois(() => {
      mapa = mapaEm('mapa-dem');
      tab = BD.tabela($('#t-bairros'), {
        dados: porBairro(filtradas()), busca: false, altura: 420, ordem: { col: 1, dir: -1 },
        colunas: [
          { chave: 'bairro', titulo: 'Bairro' },
          { chave: 'abertas', titulo: 'Abertas', dir: true, fmt: v => `<b class="num">${v}</b>` },
          { chave: 'resolvidas', titulo: 'Resolvidas', dir: true },
          { chave: 'prazo', titulo: 'Prazo médio', dir: true, fmt: v => fmtNulo(v, x => BD.num(x, 1) + ' dias') },
          { chave: 'satisfacao', titulo: 'Satisfação', dir: true, fmt: v => fmtNulo(v, x => BD.num(x, 1) + ' de 5') }
        ],
        aoRender: tb => $$('tr[data-idx]', tb).forEach(tr => { tr.style.cursor = 'pointer'; tr.title = 'Clique para montar a pauta da visita'; })
      });
      $('#t-bairros').addEventListener('click', e => {
        const tr = e.target.closest('tbody tr[data-idx]'); if (!tr) return;
        visita = tab.dados()[+tr.dataset.idx].bairro; $('#sel-bairro').value = visita; desenharPauta();
        $('#pauta').scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
      atualizar();
      $('#filtros-dem').addEventListener('change', e => { const s = e.target.closest('select'); if (s) { filtro[s.dataset.k] = s.value; atualizar(); } });
      const feed = $('#feed-dem');
      const desenharFeed = () => { feed.innerHTML = BD.unicosPorTipo(todas().filter(d => d.diasAtras === 0), d => d.tema, 12).map(itemDemanda).join(''); };
      desenharFeed();
      const parar = BD.aCada(4, 7, () => {
        const t = TEMAS[Math.floor(Math.random() * TEMAS.length)], b = BD.sortear(DADOS.bairros);
        demandasVivas.unshift({ protocolo: 'BD-2026-' + String(Math.floor(130000 + Math.random() * 9000)), tema: t.tema, icone: t.icone, canal: BD.sortear(CANAIS), bairro: b.nome, lat: b.lat, lng: b.lng, diasAtras: 0, status: 'aberta', prazoDias: null, satisfacao: null, hora: BD.hora() });
        desenharFeed(); atualizar();
        if (demandasVivas[0].bairro === visita) desenharPauta();
      });
      aoSair(parar);
      $('#sel-bairro').addEventListener('change', e => { visita = e.target.value; desenharPauta(); });
      $('#exportar-pauta').addEventListener('click', () => {
        document.body.classList.add('imprimir-pauta');
        window.addEventListener('afterprint', () => document.body.classList.remove('imprimir-pauta'), { once: true });
        window.print();
      });
      desenharPauta();
      BD.grafico('g-ouv', {
        type: 'bar',
        data: { labels: OV.temas.map(t => t.tema), datasets: [{ label: 'Manifestações em 2025', data: OV.temas.map(t => t.total), backgroundColor: BD.CORES[0], borderRadius: 4, maxBarThickness: 18 }] },
        options: { indexAxis: 'y', plugins: { legend: { display: false }, tooltip: { callbacks: { label: c => ' ' + BD.num(c.raw) + ' manifestações' } } }, scales: { x: { beginAtZero: true, ticks: { callback: v => BD.num(v) } }, y: { grid: { display: false }, ticks: { font: { size: 11 } } } } }
      });
    });
    const opc = (k, rot, lista) => `<label class="peq forte" for="f-${k}">${rot}</label><select class="entrada" id="f-${k}" data-k="${k}">${lista.map(o => `<option value="${esc(o[0])}"${filtro[k] === o[0] ? ' selected' : ''}>${esc(o[1])}</option>`).join('')}</select>`;
    const fonte = real(OV.fonte);
    return cab(m, `<span class="ao-vivo">ao vivo</span>`) + `
      <div class="kpis">
        ${kpi({ icone: 'megafone', rot: 'Manifestações na Ouvidoria Geral em 2025', val: BD.num(OV.geral), det: `${BD.num(OV.total)} somando Ouvidoria da Saúde (${BD.num(OV.saude)}) e da Guarda (${BD.num(OV.guarda)})`, selo: fonte })}
        ${kpi({ icone: 'alerta', rot: 'São reclamações', val: OV.pctReclamacoes + '%', det: 'Do total da Ouvidoria Geral', cor: 'ambar', selo: fonte })}
        ${kpi({ icone: 'relogio', rot: 'Respondidas em mais de 15 dias', val: OV.pctAcima15Dias + '%', det: 'Mais da metade espera mais de duas semanas', cor: 'vermelho', selo: fonte })}
        ${kpi({ icone: 'camada', rot: 'Canais diferentes de entrada', val: OV.canais, det: 'A plataforma junta todos num só mapa', selo: fonte })}
      </div>
      <div class="grade g2" style="margin-bottom:16px">
        <div class="cartao">${topoCartao('Principais temas da Ouvidoria em 2025', 'barras', fonte)}<div class="graf" style="height:300px"><canvas id="g-ouv" role="img" aria-label="Gráfico de barras dos principais temas da Ouvidoria em 2025"></canvas></div></div>
        <div class="cartao">${topoCartao('Temas em alta nesta semana', 'tendencia', sim())}
          <div class="temas-alta">${altas.map(t => { const sobe = t.var > 0; return `<div class="tema">${I(ICONE_TEMA[t.nome] || 'alerta')}<div class="txt"><b>${esc(t.nome)}</b><span class="peq mut">${t.n} nesta semana · ${t.antes} na anterior</span></div><span class="tend ${sobe ? 'sobe' : 'desce'}">${I(sobe ? 'tendencia' : 'queda', '', 16)}${sobe ? '+' : ''}${BD.pct(t.var, 0)}</span></div>`; }).join('')}</div>
        </div>
      </div>
      <div class="cartao" style="margin-bottom:16px">
        <div class="filtros-dem" id="filtros-dem">
          <div>${opc('tema', 'Tema', [['', 'Todos os temas']].concat(TEMAS.map(t => [t.tema, t.tema])))}</div>
          <div>${opc('canal', 'Canal', [['', 'Todos os canais']].concat(CANAIS.map(c => [c, c])))}</div>
          <div>${opc('periodo', 'Período', [['hoje', 'Hoje'], ['7', 'Últimos 7 dias'], ['30', 'Últimos 30 dias']])}</div>
          <p class="peq mut" id="resumo-dem" style="margin:0"></p>
        </div>
      </div>
      <div class="grade g21" style="margin-bottom:16px">
        <div class="cartao">${topoCartao('Demandas por bairro, todos os canais', 'mapa', sim())}<p class="peq mut" style="margin-top:-6px">Círculo maior, mais demandas. Vermelho: mais da metade ainda aberta. Canais: ${CANAIS.join(', ')}.</p><div id="mapa-dem" class="mapa m-alto" role="region" aria-label="Mapa de demandas por bairro"></div></div>
        <div class="cartao">${topoCartao('Novas demandas', 'sino', '<span class="ao-vivo">ao vivo</span>' + sim())}<div class="feed feed-m-alto" id="feed-dem" aria-live="polite"></div></div>
      </div>
      <div class="cartao" style="margin-bottom:16px">${topoCartao('Ranking de bairros', 'estrela', sim())}<p class="peq mut" style="margin-top:-6px">Segue os filtros acima. Clique em um bairro para montar a pauta da visita.</p><div id="t-bairros"></div></div>
      <div class="cartao pauta" id="pauta">
        <div class="pauta-controles">${topoCartao('Visita ao bairro', 'usuarios', sim())}
          <div class="linha" style="flex-wrap:wrap;margin-bottom:12px"><label class="peq forte" for="sel-bairro">Bairro</label><select class="entrada" id="sel-bairro" style="max-width:260px">${DADOS.bairros.map(b => `<option${b.nome === visita ? ' selected' : ''}>${esc(b.nome)}</option>`).join('')}</select><button class="btn" id="exportar-pauta">${I('documento')} Exportar pauta (PDF)</button></div>
        </div>
        <div id="pauta-corpo"></div>
      </div>
      <p class="peq mut nota-conf">Uso institucional: prestação de contas sem promoção pessoal (CF, art. 37, § 1º) e respeito às condutas vedadas da Lei 9.504/97 em período eleitoral.</p>`;
  };

  // ===== Agilidade nas decisões =====
  M.agilidade = function (m) {
    const OV = R.ouvidoria2025, calc = BD.seloCalc();
    const CICLO = [
      ['Identificar o problema', 30, 'reclamação chega e espera triagem', 1, 'mapa de demandas ao vivo'],
      ['Levantar dados', 45, 'ofícios e planilhas entre secretarias', 2, 'base única'],
      ['Vistoria de campo', 30, '', 2, 'drone'],
      ['Decidir', 30, '', 10, 'painel com custo e impacto']
    ];
    const totHoje = soma(CICLO, x => x[1]), totCom = soma(CICLO, x => x[3]);
    const imoveis = R.iptu2026.imoveis, diasPe = Math.floor(imoveis / 20), fiscais = Math.round(diasPe / 222);
    // padrão de 18,615 dias: estimativa a partir das faixas de prazo da Ouvidoria 2025 (exibida como 18,6)
    const PCT15 = OV.pctAcima15Dias / 100;
    depois(() => {
      const calcular = () => {
        const hoje = +$('#sl-hoje').value, meta = +$('#sl-meta').value, vol = +$('#sl-vol').value;
        $('#v-hoje').textContent = BD.num(hoje, 1) + ' dias';
        $('#v-meta').textContent = BD.num(meta, 1) + ' dias';
        $('#v-vol').textContent = BD.num(vol);
        const red = hoje > meta ? (hoje - meta) / hoje : 0, acima = Math.round(vol * PCT15);
        $('#r-poupados').textContent = BD.num(Math.max(0, Math.round(vol * (hoje - meta))));
        $('#r-acima').textContent = BD.num(acima);
        $('#r-reducao').textContent = BD.pct(red * 100, 0);
        $('#r-reducao-det').textContent = `menos espera; cerca de ${BD.num(Math.round(acima * (1 - red)))} ainda acima de 15 dias`;
      };
      $$('.calc input').forEach(i => i.addEventListener('input', calcular));
      calcular();
      BD.grafico('g-ciclo', {
        type: 'bar',
        data: { labels: ['Hoje', 'Com a plataforma'], datasets: CICLO.map((x, i) => ({ label: x[0], data: [x[1], x[3]], backgroundColor: BD.CORES[i], borderColor: '#fff', borderWidth: 1, maxBarThickness: 46 })) },
        options: { indexAxis: 'y', plugins: { legend: { position: 'top', align: 'start' }, tooltip: { callbacks: { label: c => ` ${c.dataset.label}: ${c.raw} dias` } } }, scales: { x: { stacked: true, beginAtZero: true, ticks: { callback: v => v + ' d' } }, y: { stacked: true, grid: { display: false } } } }
      });
    });
    return cab(m, `<div class="selos">${calc}</div>`) + `
      <div class="cartao" style="margin-bottom:16px">${topoCartao('Calculadora do tempo de resposta ao cidadão', 'agilidade', calc)}
        <div class="grade g2 calc">
          <div>
            <div class="campo-sl"><div class="linha entre"><label for="sl-hoje" class="peq forte">Tempo médio de resposta hoje</label><b class="num" id="v-hoje"></b></div><input type="range" id="sl-hoje" min="5" max="40" step="any" value="18.615"><span class="peq mut">estimado a partir das faixas da Ouvidoria 2025</span></div>
            <div class="campo-sl"><div class="linha entre"><label for="sl-meta" class="peq forte">Meta com a plataforma</label><b class="num" id="v-meta"></b></div><input type="range" id="sl-meta" min="1" max="15" step="0.1" value="4.6"></div>
            <div class="campo-sl"><div class="linha entre"><label for="sl-vol" class="peq forte">Volume anual de manifestações</label><b class="num" id="v-vol"></b></div><input type="range" id="sl-vol" min="2000" max="30000" step="1" value="${OV.geral}"><span class="peq mut">padrão: Ouvidoria Geral 2025 ${real(OV.fonte)}</span></div>
          </div>
          <div class="simulador-res res-col">
            <div><b id="r-poupados"></b><span>dias de espera poupados por ano</span></div>
            <div><b id="r-acima"></b><span>manifestações hoje acima de 15 dias (${OV.pctAcima15Dias}% do volume)</span></div>
            <div><b id="r-reducao"></b><span id="r-reducao-det"></span></div>
          </div>
        </div>
      </div>
      <div class="grade g2" style="margin-bottom:16px">
        <div class="cartao">${topoCartao('Ciclo de decisão de um projeto (estimativa nossa)', 'relogio', calc)}
          <div class="tabela-wrap"><table class="tabela estatica"><thead><tr><th scope="col">Etapa</th><th scope="col">Hoje</th><th scope="col">Com a plataforma</th></tr></thead><tbody>
            ${CICLO.map(x => `<tr><td><b>${x[0]}</b></td><td><span class="num forte">${x[1]} dias</span>${x[2] ? `<br><span class="peq mut">${x[2]}</span>` : ''}</td><td><span class="num forte verde-t">${x[3]} ${x[3] === 1 ? 'dia' : 'dias'}</span><br><span class="peq mut">${x[4]}</span></td></tr>`).join('')}
            <tr><td><b>Acompanhar execução</b></td><td><span class="mut">sem painel</span></td><td><span class="forte verde-t">diário</span></td></tr>
            <tr class="total"><td>Total</td><td class="num">${totHoje} dias</td><td class="num verde-t">${totCom} dias</td></tr>
          </tbody></table></div>
          <p class="forte" style="margin:12px 0 0">Total hoje ${totHoje} dias contra ${totCom} dias: decisão até ${Math.round(totHoje / totCom)} vezes mais rápida.</p>
        </div>
        <div class="cartao">${topoCartao('Dias por etapa: hoje x com a plataforma', 'barras', calc)}<div class="graf" style="height:300px"><canvas id="g-ciclo" role="img" aria-label="Gráfico de barras empilhadas comparando os dias de cada etapa hoje e com a plataforma"></canvas></div></div>
      </div>
      <div class="grade g2">
        <div class="cartao">${topoCartao('Vistoria de ' + BD.num(imoveis) + ' imóveis', 'drone', real(R.iptu2026.fonte) + calc)}
          <div class="comparativo">
            <div><span class="peq mut">A pé</span><b class="num">${BD.num(diasPe)} dias de trabalho</b><span class="peq">20 imóveis por dia por fiscal: ${fiscais} fiscais por um ano inteiro</span></div>
            <div class="bom"><span class="peq mut">Por drone</span><b class="num">cerca de 1 mês de voo</b><span class="peq">para cobrir os ${BD.num(R.areaKm2.valor, 1)} km² da cidade ${real(R.areaKm2.fonte)}</span></div>
          </div>
          <p class="peq mut" style="margin:10px 0 0">Ano de trabalho considerado: cerca de 222 dias úteis.</p>
        </div>
        <div class="cartao">${topoCartao('Custo do atraso', 'alerta', calc)}
          <p>O IPTU é lançado uma vez por ano. Se a atualização do cadastro perde a janela do lançamento, a cidade perde um ano inteiro de receita:</p>
          <div class="grande-v num">R$ 7,3 mi a R$ 16,8 mi</div>
          <p class="peq mut" style="margin:6px 0 0">Alavanca "IPTU com base atualizada por drone", cenários conservador e meta. <a href="#/retorno">Ver Investimento e retorno</a></p>
        </div>
      </div>`;
  };

  // ===== b. Receita e Tributos =====
  M.receita = function (m) {
    const ex = R.execucao2025, DA = R.dividaAtiva2025;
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
        const p = +sl.value, v = R.dividaAtiva2025.bruto * p / 100;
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
        ${kpi({ icone: 'documento', rot: 'Dívida ativa (31/12/2025)', val: BD.compacto(DA.bruto), det: 'Estoque bruto; líquido de provisão: ' + BD.compacto(DA.liquido), cor: 'vermelho', selo: real(DA.fonte) })}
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
        <div class="cartao">${topoCartao('Simulador de recuperação da dívida ativa', 'tendencia', real(DA.fonte) + sim())}
          <div class="linha entre"><label for="sl-divida" class="peq forte">Se recuperarmos <span id="sl-pct" class="num">15%</span> da dívida ativa de ${BD.compacto(DA.bruto)} (estoque bruto)</label></div>
          <input type="range" id="sl-divida" min="0" max="60" value="15" aria-label="Percentual de recuperação da dívida ativa">
          <div class="simulador-res">
            <div><b id="sim-valor"></b><span>recuperados para o caixa</span></div>
            <div><b id="sim-iptu"></b><span>da meta de IPTU 2025</span></div>
            <div><b id="sim-gap"></b><span>o déficit do IPTU em 2025</span></div>
          </div>
          <p class="peq mut" style="margin:10px 0 0">Base real: estoque bruto da dívida ativa em 31/12/2025 (DCA 2025). Percentuais de recuperação são hipóteses. <a href="#/juridico">Ver Jurídico integrado</a></p>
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
      const desenhar = () => { feed.innerHTML = BD.unicosPorTipo(vivo.ocorrencias, d => d.categoria, 10).map(itemOcorrencia).join(''); BD.hidratarIcones(feed); };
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

  // ---------- prazos: utilidades dos módulos jurídico e editais ----------
  const HOJE_G = new Date(DADOS.geradoEm + 'T12:00');
  const MES_C = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
  const diasAte = iso => Math.round((new Date(iso + 'T12:00') - HOJE_G) / 864e5);
  const isoMais = n => { const d = new Date(HOJE_G); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); };
  const diaBox = iso => { const d = new Date(iso + 'T12:00'); return `<div class="data-box"><b>${d.getDate()}</b><span>${MES_C[d.getMonth()]}</span></div>`; };
  const pilPrazo = n => n < 0 ? '<span class="pilula neutro">encerrado</span>' : `<span class="pilula ${n <= 3 ? 'critico' : n <= 10 ? 'alerta' : 'neutro'}">${n === 0 ? 'hoje' : n + (n === 1 ? ' dia' : ' dias')}</span>`;

  // ===== Jurídico integrado =====
  M.juridico = function (m) {
    const DA = R.dividaAtiva2025, J = S.juridico, fonteDA = real(DA.fonte);
    const CLS_ACAO = { protestar: 'alerta', 'propor acordo': 'info', desistir: 'neutro' };
    const CORES_F = ['#0B2545', '#1D4ED8', '#10B981', '#F59E0B', '#B91C1C'];
    const maxQ = J.funil[0].qtd;
    // pareceres jurídicos da fase interna (Lei 14.133, art. 53) das licitações em planejamento ou edital
    const pareceres = S.licitacoes.filter(l => l.fase === 'planejamento' || l.fase === 'edital').slice(0, 5).map((l, i) => ({ l, prazo: isoMais([1, 3, 4, 7, 10][i]) }));
    const ext = J.extincao, somaExt = soma(ext, x => x.valorAjuizamento);
    let tab;
    depois(() => {
      tab = BD.tabela($('#t-ext'), {
        dados: ext, placeholder: 'Buscar processo, tributo ou procurador', altura: 400, ordem: { col: 4, dir: -1 },
        colunas: [
          { chave: 'numero', titulo: 'Processo', fmt: v => `<span class="num peq forte">${v}</span>` },
          { chave: 'tributo', titulo: 'Crédito' },
          { chave: 'valorAjuizamento', titulo: 'Valor no ajuizamento', dir: true, fmt: v => BD.brl(v) },
          { chave: 'motivo', titulo: 'Situação' },
          { chave: 'mesesParado', titulo: 'Sem citação ou bens', dir: true, fmt: v => v + ' meses' },
          { chave: 'acao', titulo: 'Ação sugerida', ordenar: r => ['protestar', 'propor acordo', 'desistir'].indexOf(r.acao), fmt: v => `<span class="pilula ${CLS_ACAO[v]}">${v}</span>` },
          { chave: 'procurador', titulo: 'Procurador' },
          { chave: 'numero', titulo: 'Ação', ordenar: () => 0, fmt: (v, r) => r.aplicada ? '<span class="pilula ok">enviado ao procurador</span>' : `<button class="btn peq sec" data-aplicar="${v}">Encaminhar</button>` }
        ],
        filtros: [
          { rotulo: 'Ação sugerida', opcoes: ['protestar', 'propor acordo', 'desistir'], teste: (r, v) => r.acao === v },
          { rotulo: 'Situação', opcoes: ['sem citação', 'citado, sem bens penhoráveis'], teste: (r, v) => r.motivo === v }
        ]
      });
      $('#t-ext').addEventListener('click', e => {
        const b = e.target.closest('[data-aplicar]'); if (!b) return;
        const x = ext.find(r => r.numero === b.dataset.aplicar);
        x.aplicada = true; tab.atualizar(ext);
        BD.toast(`Sugestão "${x.acao}" encaminhada a ${x.procurador} (simulação)`);
      });
      $('#normas').addEventListener('click', e => { const b = e.target.closest('[data-norma]'); if (b) { b.outerHTML = '<span class="pilula ok">encaminhada</span>'; BD.toast('Resumo encaminhado à secretaria afetada (simulação)'); } });
    });
    const itemPrazo = (iso, titulo, meta, extra) => `<div class="dia">${diaBox(iso)}<div class="txt"><b>${titulo}</b><span class="mut">${meta}</span></div>${extra || pilPrazo(diasAte(iso))}</div>`;
    return cab(m) + `
      <div class="kpis">
        ${kpi({ icone: 'documento', rot: 'Dívida ativa bruta em ' + DA.data, val: BD.compacto(DA.bruto), det: `Tributária ${BD.compacto(DA.tributaria)} · não tributária ${BD.compacto(DA.naoTributaria)}`, cor: 'vermelho', selo: fonteDA })}
        ${kpi({ icone: 'queda', rot: 'Provisão para perdas', val: BD.compacto(DA.provisaoPerdas), det: BD.pct(DA.provisaoPerdas / DA.bruto * 100, 0) + ' do estoque com baixa chance de recebimento', cor: 'ambar', selo: fonteDA })}
        ${kpi({ icone: 'moeda', rot: 'Dívida ativa líquida', val: BD.compacto(DA.liquido), det: 'O que o balanço espera receber', cor: 'verde', selo: fonteDA })}
        ${kpi({ icone: 'balanca', rot: 'Execuções com perfil de extinção', val: ext.length, det: BD.brl(somaExt, false) + ' somados no ajuizamento' })}
      </div>
      <div class="grade g2" style="margin-bottom:16px">
        <div class="cartao">${topoCartao('Funil da cobrança no formato do STF', 'filtro', sim())}
          <p class="peq mut" style="margin-top:-6px">Etapa 1 com o estoque bruto real ${fonteDA}; a distribuição pelas etapas é simulada.</p>
          <div class="funil cobranca">${J.funil.map((f, i) => `<div class="etapa" style="width:${55 + f.qtd / maxQ * 45}%;background:${CORES_F[i]}"><b>${i + 1}. ${esc(f.etapa)}</b><span class="num">${BD.num(f.qtd)} CDAs · ${BD.compacto(f.valor)}</span></div>`).join('')}</div>
        </div>
        <div class="cartao">${topoCartao('Regras de cada etapa', 'balanca', real('STF, Tema 1.184 da repercussão geral; CNJ, Resolução 547/2024'))}
          ${J.funil.map(f => `<div class="integracao">${I(f.icone)}<div style="flex:1"><b>${esc(f.etapa)}</b><br><span class="peq mut">${esc(f.regra)}</span></div></div>`).join('')}
          <p class="peq mut" style="margin:6px 0 0">STF Tema 1.184: a execução fiscal de baixo valor pode ser extinta por falta de interesse de agir. Antes de ajuizar, o município tenta acordo ou solução administrativa e protesta a CDA (Resolução CNJ 547/2024).</p>
        </div>
      </div>
      <div class="cartao" style="margin-bottom:16px">${topoCartao('Execuções com perfil de extinção (Res. CNJ 547)', 'martelo', sim())}
        <p class="peq mut" style="margin-top:-6px">Abaixo de R$ 10 mil no ajuizamento e mais de 1 ano sem citação ou sem bens penhoráveis. Até R$ 1.500 a sugestão é desistir; com citação, propor acordo; sem citação, protestar a CDA.</p>
        <div id="t-ext"></div>
      </div>
      <div class="grade g3" style="margin-bottom:16px">
        <div class="cartao">${topoCartao('Intimações: Domicílio Judicial Eletrônico', 'calendario', sim())}
          <div class="agenda">${J.intimacoes.map(x => itemPrazo(x.prazo, esc(x.assunto), `${x.processo} · ${esc(x.procurador)} · ${x.valor ? 'em risco ' + BD.compacto(x.valor) : 'sem valor em risco'}`)).join('')}</div>
        </div>
        <div class="cartao">${topoCartao('Apontamentos TCE-SP e Audesp', 'escudo', sim())}
          <div class="agenda">${J.tce.map(x => itemPrazo(x.prazo, esc(x.assunto), `${x.origem} · ${esc(x.processo)}`)).join('')}</div>
        </div>
        <div class="cartao">${topoCartao('Pareceres de licitação (Lei 14.133, art. 53)', 'documento', sim())}
          <div class="agenda">${pareceres.map(p => itemPrazo(p.prazo, esc(p.l.objeto), `${p.l.numero} · ${p.l.fase} · ${BD.compacto(p.l.valorEstimado)}`)).join('')}</div>
        </div>
      </div>
      <div class="cartao" style="margin-bottom:16px">${topoCartao('Monitor de leis: o que saiu e quem é afetado', 'livro', sim())}
        <p class="peq mut" style="margin-top:-6px">Leitura diária do DOU, do DOE-SP, do Jornal Oficial de Barueri e do SAPL da Câmara, com resumo e secretaria afetada.</p>
        <div class="normas" id="normas">${J.normas.map((n, i) => `<div class="norma${/IBS/.test(n.titulo) ? ' destaque-n' : ''}"><div class="linha" style="flex-wrap:wrap;gap:6px"><span class="pilula info sem-ponto">${esc(n.fonte)}</span><span class="peq mut">${BD.data(n.data)}</span></div><b>${esc(n.titulo)}</b><p class="peq mut">${esc(n.resumo)}</p><div class="linha entre" style="flex-wrap:wrap;gap:6px"><span class="peq">Secretaria afetada: <b>${esc(n.secretaria)}</b></span><button class="btn peq sec" data-norma="${i}">Encaminhar resumo</button></div></div>`).join('')}</div>
      </div>
      <div class="cartao info-box">${topoCartao('Papel da plataforma', 'escudo')}
        <p style="margin:0"><b>A representação judicial e os pareceres oficiais seguem com os procuradores municipais.</b> O painel organiza prazos, sugere a próxima ação e mostra o impacto no caixa; quem decide e assina é a Procuradoria.</p>
      </div>`;
  };

  // ===== Editais e oportunidades =====
  M.editais = function (m) {
    const E = S.editais;
    // aderência, status e responsável dos editais reais são a triagem proposta (simulada)
    const TRIAGEM = { ppp: [96, 'documentos em montagem', 'Serviços Municipais e Fazenda'], pac: [84, 'conferir eixos no edital', 'Obras e Defesa Civil'], fehidro: [72, 'preparar ciclo 2027', 'Meio Ambiente'] };
    const itens = R.editaisReais.map(x => Object.assign({ real: true, aderencia: TRIAGEM[x.id][0], status: TRIAGEM[x.id][1], responsavel: TRIAGEM[x.id][2] }, x))
      .concat(E.oportunidades.map(x => Object.assign({ real: false }, x)));
    const AREAS = itens.map(x => x.area).filter((a, i, l) => l.indexOf(a) === i);
    const ppp = itens[0];
    const prazos = E.prazos.map(p => Object.assign({ dias: diasAte(p.prazo) }, p));
    const ST = { ok: ['ok', 'em dia'], alerta: ['alerta', 'atenção'], critico: ['critico', 'crítico'] };
    const corAd = v => v >= 85 ? 'var(--verde)' : v >= 70 ? 'var(--azul)' : 'var(--ambar)';
    const cartaoEdital = x => {
      const d = x.prazo ? diasAte(x.prazo) : null;
      return `<div class="edital${x.id === 'ppp' ? ' em-destaque' : ''}">
        <div class="ed-topo"><span class="pilula info sem-ponto">${esc(x.area)}</span>${x.real ? real(x.fonte) : sim()}${x.elegivel ? '<span class="pilula ok">Barueri elegível</span>' : ''}${x.id === 'ppp' ? '<span class="pilula alerta sem-ponto">nova janela a cada 180 dias</span>' : ''}</div>
        <h3>${esc(x.titulo)}</h3>
        <p class="peq mut" style="margin:0 0 10px">${esc(x.orgao)}${x.requisito ? ' · ' + esc(x.requisito) : ''}</p>
        <div class="ed-dados">
          <div><span>Valor</span><b>${x.valorTexto ? esc(x.valorTexto) : BD.compacto(x.valor)}</b></div>
          <div><span>Prazo</span><b>${x.prazo ? BD.data(x.prazo) + ' ' + pilPrazo(d) : esc(x.prazoTexto)}</b>${x.prazo && x.prazoTexto ? `<small>${esc(x.prazoTexto)}</small>` : ''}</div>
          <div><span>Aderência ao plano</span>${barraMini(x.aderencia, 100, corAd(x.aderencia), x.aderencia + '%')}</div>
          <div><span>Status</span><b>${esc(x.status)}</b></div>
          <div><span>Responsável</span><b>${esc(x.responsavel)}</b></div>
        </div>
      </div>`;
    };
    const desenhar = () => {
      const a = $('#f-area').value;
      const l = itens.filter(x => !a || x.area === a);
      $('#lista-editais').innerHTML = l.length ? l.map(cartaoEdital).join('') : '<p class="peq mut">Nenhuma oportunidade nesta área.</p>';
      $('#cont-editais').textContent = `${l.length} de ${itens.length} oportunidades`;
    };
    depois(() => { $('#f-area').addEventListener('change', desenhar); desenhar(); });
    const comValor = itens.filter(x => x.valor);
    const maxPca = Math.max.apply(null, E.pca.map(p => p.valor));
    return cab(m) + `
      <div class="kpis">
        ${kpi({ icone: 'radar', rot: 'Oportunidades no radar', val: itens.length, det: R.editaisReais.length + ' com dado público verificado' })}
        ${kpi({ icone: 'relogio', rot: 'Prazo mais próximo', val: pilPrazo(diasAte(ppp.prazo)).replace(/<[^>]+>/g, ''), det: 'PPP de iluminação e cidades inteligentes, 1ª janela', cor: 'vermelho', selo: real(ppp.fonte) })}
        ${kpi({ icone: 'moeda', rot: 'Valor com teto definido', val: BD.compacto(soma(comValor, x => x.valor)), det: comValor.length + ' oportunidades com valor conhecido', cor: 'verde' })}
        ${kpi({ icone: 'calendario', rot: 'Prazos legais em 30 dias', val: prazos.filter(p => p.dias <= 30).length, det: prazos.filter(p => p.status === 'critico').length + ' crítico no CAUC', cor: 'ambar' })}
      </div>
      <div class="cartao info-box" style="margin-bottom:16px"><p style="margin:0">${I('alerta', '', 18)} <b>Dinheiro de editais fica fora da conta do retorno.</b> O <a href="#/retorno">Investimento e retorno</a> não soma nenhum repasse: recurso captado entra como ganho extra, só depois de aprovado e transferido.</p></div>
      <div class="cartao" style="margin-bottom:16px">${topoCartao('Radar de captação de recursos', 'radar', real('Editais reais: Ministério das Cidades, gov.br e Comitê da Bacia do Alto Tietê') + sim())}
        <div class="tabela-barra"><select class="entrada" id="f-area" aria-label="Área"><option value="">Área: todas</option>${AREAS.map(a => `<option>${esc(a)}</option>`).join('')}</select><span class="contagem" id="cont-editais"></span></div>
        <div class="lista-editais" id="lista-editais"></div>
      </div>
      <div class="grade g2">
        <div class="cartao">${topoCartao('Calendário do Plano de Contratações Anual 2027', 'calendario', sim())}
          <p class="peq mut" style="margin-top:-6px">PCA em elaboração: quantas contratações e quanto em cada mês. O PCA 2026 já está publicado no Portal de Compras.</p>
          <div class="pca">${E.pca.map(p => `<div><b>${p.mes}</b><span>${p.itens} itens</span><em class="num">${BD.compacto(p.valor)}</em><div class="barra"><span style="width:${p.valor / maxPca * 100}%"></span></div></div>`).join('')}</div>
        </div>
        <div class="cartao">${topoCartao('Prazos que não podem falhar', 'alerta', sim())}
          <div class="agenda">${prazos.map(p => `<div class="dia"><span class="semaforo-st ${ST[p.status][0]}" title="${ST[p.status][1]}"></span><div class="txt"><b>${esc(p.obrigacao)}</b><span class="mut">${esc(p.sistema)} · ${esc(p.detalhe)} · até ${BD.data(p.prazo)}</span></div><span class="pilula ${ST[p.status][0]}">${ST[p.status][1]}</span></div>`).join('')}</div>
          <p class="peq forte vermelho-t" style="margin:12px 0 0">Pendência no CAUC trava transferências voluntárias (LRF, art. 25).</p>
        </div>
      </div>`;
  };

  // ===== Central de avisos =====
  M.comunicacao = function (m) {
    const C = S.comunicacao, TEMAS = C.temas;
    const CANAIS = [{ id: 'app', nome: 'App', cobertura: 0.58 }, { id: 'whatsapp', nome: 'WhatsApp oficial', cobertura: 0.64 }, { id: 'sms', nome: 'SMS', cobertura: 0.38 }, { id: 'email', nome: 'E-mail', cobertura: 0.45 }];
    const MODELOS = {
      'Defesa Civil': ['Alerta de chuva forte', 'Chuva forte nas próximas horas, com risco de alagamento perto do Rio Tietê. Evite áreas baixas. Emergência: 199.'],
      'Trânsito': ['Faixa interditada', 'Faixa da direita da Av. Henriqueta Mendes Guerra fechada até 18h. Use a Estrada dos Romeiros.'],
      'Tributos': ['O PPIPA termina em 31/12', 'Regularize débitos com desconto de juros e multa até 31/12/2026. Pague com Pix no app.'],
      'Saúde': ['Vacinação no sábado', 'Vacina contra a gripe no sábado, das 8h às 17h, nas UBS do seu bairro. Leve a carteira de vacinação.'],
      'Educação': ['Intenção de matrícula até 12/12', 'A intenção de matrícula on-line para 2027 vai até 12/12. Faça pelo app.'],
      'Obras no bairro': ['Recapeamento na sua rua', 'Asfalto novo amanhã, das 7h às 17h. Deixe o carro fora da rua até as 7h.'],
      'Oportunidades': ['Vagas novas no Emprega+', '214 vagas abertas nesta semana. Veja as que combinam com o seu perfil no app.'],
      'Participação': ['Audiência pública da LDO 2028', 'Diga onde investir: consulta on-line aberta e audiência em 25/02/2027 na Câmara.'],
      'Atos oficiais': ['Lei nova no Jornal Oficial', 'Em linguagem simples: quem for notificado terá 90 dias para consertar a calçada.']
    };
    const temaDe = t => TEMAS.find(x => x.tema === t);
    const st = { tema: 'Defesa Civil', bairros: ['Centro', 'Jardim Silveira', 'Aldeia de Barueri'], canais: ['app', 'whatsapp', 'sms'], eleitoral: false };
    const historico = C.historico.slice();
    const totalCad = soma(C.cadastrados, b => b.moradores);
    let tab;
    function alcance() {
      const base = soma(C.cadastrados.filter(b => st.bairros.indexOf(b.bairro) >= 0), b => b.moradores) * temaDe(st.tema).optin;
      const sel = CANAIS.filter(c => st.canais.indexOf(c.id) >= 0);
      const unicos = base * (1 - sel.reduce((a, c) => a * (1 - c.cobertura), 1));
      return { total: Math.round(unicos), canais: sel.map(c => ({ nome: c.nome, n: Math.round(base * c.cobertura) })) };
    }
    function atualizar() {
      const t = temaDe(st.tema), a = alcance(), dc = st.tema === 'Defesa Civil';
      $('#pv-ic').innerHTML = I(t.icone);
      $('#pv-tema').textContent = st.tema;
      $('#pv-titulo').textContent = $('#av-titulo').value || 'Título do aviso';
      $('#pv-texto').textContent = $('#av-texto').value || 'Texto do aviso';
      $('#pv-bairros').textContent = st.bairros.length === DADOS.bairros.length ? 'Todos os bairros' : st.bairros.length ? st.bairros.join(', ') : 'Nenhum bairro escolhido';
      $('#av-alcance').textContent = BD.num(a.total);
      $('#av-alcance-det').innerHTML = a.canais.length ? a.canais.map(c => `<span>${c.nome}: <b class="num">${BD.num(c.n)}</b></span>`).join('') : '<span>Escolha ao menos um canal</span>';
      $('#av-aprov').innerHTML = dc
        ? `<b>Aprovação em dois níveis</b><ol><li>Coordenação da Defesa Civil confere o risco e a área</li><li>Gabinete autoriza o disparo</li></ol><span class="peq mut">Alerta de risco à vida chega a todos os cadastrados, mesmo a quem desligou outros temas.</span>`
        : `<b>Aprovação em um nível</b><ol><li>Secretaria de Comunicação revisa texto e público</li></ol>`;
      $('#av-enviar').disabled = !st.bairros.length || !st.canais.length;
    }
    function aplicarEleitoral() {
      $('#av-regra').classList.toggle('oculto', !st.eleitoral);
      $$('#av-tema option').forEach(o => { const t = temaDe(o.value); o.disabled = st.eleitoral && t.divulgacao; o.textContent = t.tema + (o.disabled ? ' (bloqueado no período eleitoral)' : ''); });
      if (st.eleitoral && temaDe(st.tema).divulgacao) { st.tema = 'Defesa Civil'; $('#av-tema').value = st.tema; preencherModelo(); BD.toast('Tema de divulgação bloqueado no modo eleitoral'); }
    }
    function preencherModelo() { $('#av-titulo').value = MODELOS[st.tema][0]; $('#av-texto').value = MODELOS[st.tema][1]; }
    depois(() => {
      preencherModelo();
      $('#av-tema').addEventListener('change', e => { st.tema = e.target.value; preencherModelo(); atualizar(); });
      ['#av-titulo', '#av-texto'].forEach(s => $(s).addEventListener('input', atualizar));
      $('#av-bairros').addEventListener('change', () => { st.bairros = $$('#av-bairros input:checked').map(i => i.value); atualizar(); });
      $('#av-canais').addEventListener('change', () => { st.canais = $$('#av-canais input:checked').map(i => i.value); atualizar(); });
      $$('[data-todos]').forEach(b => b.addEventListener('click', () => { const on = b.dataset.todos === '1'; $$('#av-bairros input').forEach(i => { i.checked = on; }); st.bairros = on ? DADOS.bairros.map(x => x.nome) : []; atualizar(); }));
      $('#av-eleitoral').addEventListener('change', e => { st.eleitoral = e.target.checked; aplicarEleitoral(); atualizar(); });
      $('#av-enviar').addEventListener('click', () => {
        const a = alcance(), dc = st.tema === 'Defesa Civil', titulo = $('#av-titulo').value || MODELOS[st.tema][0];
        const agora = new Date();
        historico.unshift({ quando: BD.data(isoMais(0)).slice(0, 5) + ' ' + BD.hora(agora).slice(0, 5), tema: st.tema, titulo, bairros: st.bairros.length === DADOS.bairros.length ? 'Todos os bairros' : st.bairros.join(', '), canais: CANAIS.filter(c => st.canais.indexOf(c.id) >= 0).map(c => c.nome).join(', '), enviados: a.total, entregues: null, lidos: null });
        tab.atualizar(historico);
        BD.modal('Aviso enviado (simulação)', `<div style="text-align:center"><span class="ic" style="width:56px;height:56px;padding:12px;border-radius:50%;background:var(--verde-claro);color:#047857">${I('check')}</span>
          <p style="margin:10px 0 2px"><b>${esc(titulo)}</b></p><p class="peq mut">${esc(st.tema)} · ${BD.num(a.total)} pessoas estimadas</p></div>
          <ol class="linha-tempo-g">${(dc ? ['Aprovado pela Coordenação da Defesa Civil', 'Autorizado pelo Gabinete'] : ['Revisado pela Secretaria de Comunicação']).concat(['Disparado nos canais escolhidos']).map(x => `<li class="feito"><b>${x}</b><span>${BD.hora(agora).slice(0, 5)}</span></li>`).join('')}</ol>
          <p class="peq mut">Nenhuma mensagem real foi enviada: é um protótipo.</p><button class="btn bloco" data-fechar>Fechar</button>`);
      });
      tab = BD.tabela($('#t-hist'), {
        dados: historico, busca: false, altura: 380,
        colunas: [
          { chave: 'quando', titulo: 'Quando' },
          { chave: 'tema', titulo: 'Tema', fmt: v => `<span class="linha" style="gap:6px;white-space:nowrap">${I(temaDe(v).icone, '', 16)}${esc(v)}</span>` },
          { chave: 'titulo', titulo: 'Aviso' },
          { chave: 'bairros', titulo: 'Bairros' },
          { chave: 'canais', titulo: 'Canais' },
          { chave: 'enviados', titulo: 'Enviados', dir: true, fmt: v => BD.num(v) },
          { chave: 'entregues', titulo: 'Entregues', dir: true, fmt: v => v === null ? '<span class="pilula info">processando</span>' : BD.pct(v) },
          { chave: 'lidos', titulo: 'Lidos', dir: true, fmt: v => v === null ? '<span class="mut">aguardando</span>' : barraMini(v, 100, 'var(--verde)', BD.pct(v, 0)) }
        ],
        filtros: [{ rotulo: 'Tema', opcoes: TEMAS.map(t => t.tema), teste: (r, v) => r.tema === v }]
      });
      atualizar();
    });
    const lidos = media(C.historico, h => h.lidos);
    return cab(m) + `
      <div class="kpis">
        ${kpi({ icone: 'usuarios', rot: 'Moradores cadastrados para avisos', val: BD.num(totalCad), det: 'App, WhatsApp, SMS e e-mail, nos ' + DADOS.bairros.length + ' bairros' })}
        ${kpi({ icone: 'mensagem', rot: 'Avisos enviados em 7 dias', val: C.historico.length, det: BD.num(soma(C.historico, h => h.enviados)) + ' mensagens entregues ou em entrega' })}
        ${kpi({ icone: 'olho', rot: 'Leitura média', val: BD.pct(lidos, 0), det: 'Dos avisos entregues', cor: 'verde' })}
        ${kpi({ icone: 'relogio', rot: 'Do alerta ao celular', val: '48 s', det: 'Defesa Civil, depois das duas aprovações', cor: 'ambar' })}
      </div>
      <div class="grade g2" style="margin-bottom:16px">
        <div class="cartao">${topoCartao('Compor aviso', 'mensagem', sim())}
          <label class="interruptor" style="margin-bottom:12px"><input type="checkbox" id="av-eleitoral"> Modo eleitoral</label>
          <div class="regra-eleitoral oculto" id="av-regra">${I('alerta', '', 18)}<div><b>Período eleitoral: Lei 9.504/1997, art. 73, VI, b.</b> Nos três meses antes da eleição é vedada a publicidade institucional de atos, programas, obras, serviços e campanhas, salvo grave e urgente necessidade pública reconhecida pela Justiça Eleitoral. Temas de divulgação (Obras no bairro e Participação) ficam bloqueados; avisos de utilidade pública seguem liberados.</div></div>
          <div class="campo"><label for="av-tema">Tema</label><select id="av-tema">${TEMAS.map(t => `<option value="${esc(t.tema)}"${t.tema === st.tema ? ' selected' : ''}>${esc(t.tema)}</option>`).join('')}</select></div>
          <div class="campo"><label for="av-titulo">Título</label><input id="av-titulo" maxlength="60"></div>
          <div class="campo"><label for="av-texto">Mensagem</label><textarea id="av-texto" rows="3" maxlength="240"></textarea></div>
          <fieldset class="grupo-chk"><legend>Bairros <button type="button" class="btn peq fantasma" data-todos="1">Todos</button><button type="button" class="btn peq fantasma" data-todos="0">Limpar</button></legend>
            <div class="chk-grade" id="av-bairros">${DADOS.bairros.map(b => `<label><input type="checkbox" name="av-bairro" value="${esc(b.nome)}"${st.bairros.indexOf(b.nome) >= 0 ? ' checked' : ''}> ${esc(b.nome)}</label>`).join('')}</div>
          </fieldset>
          <fieldset class="grupo-chk"><legend>Canais</legend>
            <div class="chk-grade" id="av-canais">${CANAIS.map(c => `<label><input type="checkbox" name="av-canal" value="${c.id}"${st.canais.indexOf(c.id) >= 0 ? ' checked' : ''}> ${c.nome}</label>`).join('')}</div>
          </fieldset>
        </div>
        <div class="cartao">${topoCartao('Prévia no celular', 'celular', sim())}
          <div class="previa-cel" aria-live="polite"><div class="previa-tela">
            <div class="previa-hora">9:41</div>
            <div class="previa-notif"><span class="previa-ic" id="pv-ic"></span><div><span class="previa-app">Barueri Digital · <span id="pv-tema"></span> · agora</span><b id="pv-titulo"></b><p id="pv-texto"></p><small id="pv-bairros"></small></div></div>
          </div></div>
          <div class="alcance"><span class="peq mut">Alcance estimado</span><b class="num" id="av-alcance"></b><span class="peq mut">pessoas, sem contar a mesma pessoa duas vezes</span><div class="alcance-canais peq" id="av-alcance-det"></div></div>
          <div class="aprovacao" id="av-aprov"></div>
          <button class="btn verde bloco" id="av-enviar" style="margin-top:12px">${I('mensagem')} Enviar aviso</button>
        </div>
      </div>
      <div class="cartao">${topoCartao('Histórico de envios', 'lista', sim())}<div id="t-hist"></div></div>
      <p class="peq mut nota-conf">Envio só para quem se cadastrou e escolheu o tema, com descadastro em um toque (LGPD, Lei 13.709/2018). Uso institucional, sem promoção pessoal (CF, art. 37, § 1º).</p>`;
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
    .concat(S.imoveis.map(i => ({ t: 'Imóvel ' + i.inscricao + ' · ' + i.bairro, tipo: 'Imóvel', rota: 'receita', icone: 'predio', q: i.inscricao })))
    .concat(S.retorno.alavancas.map(a => ({ t: a.nome, tipo: 'Retorno', rota: 'retorno', icone: 'retorno' })))
    .concat(S.drones.bases.map(b => ({ t: b.nome + ' · drones 24h', tipo: 'Base de drone', rota: 'drones', icone: 'drone' })))
    .concat(S.mapeamento.imoveis.map(i => ({ t: 'Imóvel ' + i.inscricao + ' · ' + i.tipo, tipo: 'Divergência', rota: 'drones/tributos', icone: 'drone', q: i.inscricao })))
    .concat(DADOS.bairros.map(b => ({ t: 'Demandas e visita: ' + b.nome, tipo: 'Bairro', rota: 'demandas', icone: 'pino', q: b.nome })))
    .concat([['Ciclo de decisão de um projeto', 'relogio'], ['Calculadora do tempo de resposta', 'agilidade'], ['Vistoria de imóveis por drone', 'drone'], ['Custo do atraso no IPTU', 'alerta']].map(x => ({ t: x[0], tipo: 'Agilidade', rota: 'agilidade', icone: x[1] })))
    .concat(R.editaisReais.concat(S.editais.oportunidades).map(e => ({ t: e.titulo + ' · ' + e.orgao, tipo: 'Edital', rota: 'editais', icone: 'radar' })))
    .concat(S.juridico.normas.map(n => ({ t: n.titulo, tipo: 'Norma', rota: 'juridico', icone: 'livro' })))
    .concat(S.comunicacao.temas.map(t => ({ t: 'Aviso de ' + t.tema, tipo: 'Central de avisos', rota: 'comunicacao', icone: t.icone })));
  const busca = $('#busca-global'), res = $('#resultados');
  let achados = [], sel = -1;
  // celular (até 480px): placeholder curto
  const PH_LONGO = busca.placeholder, celPeq = window.matchMedia('(max-width: 480px)');
  const ajustarPh = () => { busca.placeholder = celPeq.matches ? 'Buscar na cidade' : PH_LONGO; };
  ajustarPh(); celPeq.addEventListener('change', ajustarPh);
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
