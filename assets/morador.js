/* Barueri Digital: app do morador (telas por hash routing) */
(function () {
  'use strict';
  const S = DADOS.simulado, R = DADOS.reais, M = S.morador;
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const I = BD.icone, sim = BD.seloSim, real = BD.seloReal, esc = BD.esc;
  const HOJE = new Date(2026, 11, 3, new Date().getHours(), new Date().getMinutes());
  const DIAS_SEM = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
  const ETAPAS = ['Recebido', 'Em análise', 'Em execução', 'Concluído'];
  BD.configurarGraficos();

  const estado = {
    pedidos: M.pedidos.map(p => Object.assign({}, p)),
    consulta: Object.assign({}, M.consulta),
    zonaAzul: null,
    certidao: null,
    avisos: S.avisosMorador.map(a => Object.assign({ lido: false }, a)),
    filtroAviso: '',
    prefs: {
      temas: S.comunicacao.temas.map(t => t.tema).filter(t => ['Participação', 'Atos oficiais'].indexOf(t) < 0),
      bairros: [M.bairro, 'Centro'],
      cep: '06401-150',
      canais: ['app', 'whatsapp']
    }
  };
  const ICONE_TEMA = {};
  S.comunicacao.temas.forEach(t => { ICONE_TEMA[t.tema] = t.icone; });
  const naoLidos = () => estado.avisos.filter(a => !a.lido).length;
  let limpezas = [];
  const depoisFns = [];
  function depois(fn) { depoisFns.push(fn); }
  function aoSair(fn) { limpezas.push(fn); }

  // ---------- utilidades ----------
  function dist(a, b, c, d) {
    const r = Math.PI / 180, x = (d - b) * r * Math.cos((a + c) / 2 * r), y = (c - a) * r;
    return Math.sqrt(x * x + y * y) * 6371;
  }
  function km(v) { return v < 1 ? BD.num(v * 1000) + ' m' : BD.num(v, 1) + ' km'; }
  function dataCurta(iso) { const d = new Date(iso + 'T12:00'); return DIAS_SEM[d.getDay()] + ', ' + BD.data(iso).slice(0, 5); }
  function isoDe(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function cab(titulo, sub, voltar) {
    return `<div class="cabeca"><div class="linha">${voltar ? `<a class="voltar" href="${voltar}" aria-label="Voltar">${I('voltar')}</a>` : ''}<div style="flex:1;min-width:0"><h2>${titulo}</h2>${sub ? `<p>${sub}</p>` : ''}</div>${voltar ? '' : sino() + `<span class="avatar" aria-label="Perfil">MS</span>`}</div></div>`;
  }
  // sino de avisos com o contador de não lidos
  function sino() {
    const n = naoLidos();
    return `<a class="sino-m" href="#/avisos" aria-label="Avisos: ${n} não ${n === 1 ? 'lido' : 'lidos'}">${I('sino')}<span class="badge-m${n ? '' : ' oculto'}" id="badge-avisos">${n}</span></a>`;
  }
  function titulo(t, extra) { return `<div class="titulo-secao"><span>${t}</span>${extra || ''}</div>`; }
  function linhaTempo(etapa, datas) {
    return '<ol class="linha-tempo">' + ETAPAS.map((e, i) => {
      const cls = etapa === 4 || i < etapa - 1 ? 'feito' : (i === etapa - 1 ? 'atual' : '');
      return `<li class="${cls}">${e}<span>${datas && datas[i] ? datas[i] : (cls ? 'Concluída' : 'Aguardando')}</span></li>`;
    }).join('') + '</ol>';
  }
  function novoProtocolo(prefixo) { return prefixo + '-2026-' + String(Math.floor(87500 + Math.random() * 12000)).padStart(6, '0'); }

  // ---------- Pix ----------
  function abrirPix(valor, descricao) {
    const txid = 'IPTU2027' + Math.random().toString(36).slice(2, 10).toUpperCase();
    const codigo = BD.pixCopiaCola(valor, txid);
    BD.modal('Pagar com Pix', `<div class="pix-box">
      <p class="mut peq">${esc(descricao)}</p>
      <div class="grande num" style="margin-bottom:10px">${BD.brl(valor)}</div>
      ${BD.qrSvg(codigo, 200)}
      <p class="peq mut" style="margin-top:8px">Aponte a câmera do app do seu banco ou use o código abaixo.</p>
      <div class="pix-codigo" id="pix-cod">${esc(codigo)}</div>
      <button class="btn bloco" id="pix-copiar">${I('copiar')} Copiar código Pix</button>
      <p class="peq mut" style="margin-top:10px">${sim()} QR code e código de exemplo, sem valor de pagamento.</p>
    </div>`, corpo => {
      $('#pix-copiar', corpo).addEventListener('click', () => BD.copiar(codigo, 'Código Pix copiado'));
    });
  }

  // ---------- telas ----------
  const telas = {};

  telas.inicio = function () {
    const iptu = M.imovel;
    const c = estado.consulta;
    const abertos = estado.pedidos.filter(p => p.etapa < 4).length;
    const u = ubsProxima();
    return `${cab('Olá, ' + M.nome.split(' ')[0], M.endereco)}
      ${titulo('Para você hoje', sim())}
      <a class="alerta-card" href="#/tributos">${I('moeda')}<div><b>IPTU 2027: cota única vence em ${iptu.diasParaVencer} dias</b><span class="t">Pague com Pix e ganhe ${BD.pct(iptu.descontoCotaUnica * 100, 0)} de desconto</span></div>${I('seta')}</a>
      <a class="alerta-card azul" href="#/saude">${I('calendario')}<div><b>Consulta marcada: ${dataCurta(c.data)} às ${c.hora}</b><span class="t">${esc(c.especialidade)} com ${esc(c.profissional)}, ${esc(c.ubs)}</span></div>${I('seta')}</a>
      <a class="alerta-card vermelho" href="#/mais/transito">${I('alerta')}<div><b>Aviso de trânsito</b><span class="t">Av. Henriqueta Mendes Guerra com lentidão intensa e faixa interditada até 18h</span></div>${I('seta')}</a>
      ${titulo('Atalhos')}
      <div class="atalhos">
        <a class="atalho" href="#/tributos">${I('pix')}Pagar IPTU</a>
        <a class="atalho" href="#/pedidos">${I('lampada')}Abrir pedido</a>
        <a class="atalho" href="#/saude">${I('calendario')}Agendar consulta</a>
        <a class="atalho" href="#/mais/educacao">${I('onibus')}Ônibus escolar</a>
        <a class="atalho" href="#/mais/transito">${I('carro')}Zona Azul</a>
        <a class="atalho" href="#/mais/wifi">${I('wifi')}Wi\u2011Fi Barueri</a>
        <a class="atalho" href="#/mais/mapa">${I('mapa')}Mapa</a>
        <a class="atalho" href="#/mais/ouvidoria">${I('megafone')}Ouvidoria</a>
        <a class="atalho" href="#/avisos">${I('sino')}Avisos</a>
        <a class="atalho" href="#/oportunidades">${I('maleta')}Oportunidades</a>
        <a class="atalho" href="#/mais/servicos">${I('grade')}Serviços da cidade</a>
        <a class="atalho" href="#/avisos/preferencias">${I('chuva')}Alertas do bairro</a>
      </div>
      ${titulo('Resumo', sim())}
      <div class="cartao">
        <a class="lista-item" href="#/pedidos">${I('lista', 'bola')}<div class="txt"><b>${abertos} pedidos em andamento</b><span>Zeladoria 156 digital</span></div>${I('seta')}</a>
        <a class="lista-item" href="#/saude">${I('coracao', 'bola')}<div class="txt"><b>${esc(u.nome)}: ${u.fila} pessoas na fila</b><span>Espera estimada de ${u.espera} min, a ${km(u.distancia)}</span></div>${I('seta')}</a>
        <a class="lista-item" href="#/mais/educacao">${I('escola', 'bola')}<div class="txt"><b>${esc(M.filho.nome)}: ${BD.pct(M.filho.frequencia)} de frequência</b><span>${esc(M.filho.escola)}, ${esc(M.filho.serie)}</span></div>${I('seta')}</a>
      </div>`;
  };

  telas.tributos = function () {
    const im = M.imovel;
    const unica = im.iptu2027 * (1 - im.descontoCotaUnica);
    const parcela = im.iptu2027 / im.parcelas;
    const venc = i => { const d = new Date(2027, 1 + i, 10); return BD.data(isoDe(d)).slice(0, 5); };
    const funcoes = S.funcoesLOA;
    const total = funcoes.reduce((a, f) => a + f.valor, 0);
    depois(() => {
      $('#pix-unica').addEventListener('click', () => abrirPix(unica, 'IPTU 2027, cota única com desconto, inscrição ' + im.inscricao));
      $$('[data-parc]').forEach(b => b.addEventListener('click', () => abrirPix(parcela, `IPTU 2027, parcela ${b.dataset.parc} de ${im.parcelas}`)));
      $('#ver-parc').addEventListener('click', e => { $('#parcelas').classList.toggle('oculto'); e.currentTarget.textContent = $('#parcelas').classList.contains('oculto') ? 'Ver parcelas' : 'Ocultar parcelas'; });
      $('#gerar-cnd').addEventListener('click', gerarCertidao);
      const calc = () => {
        const v = +$('#itbi-valor').value || 0, fin = +$('#itbi-fin').value || 0, sfh = $('#itbi-sfh').checked;
        const finSfh = sfh ? Math.min(fin, v) : 0;
        const imposto = (v - finSfh) * 0.02 + finSfh * 0.005;
        $('#itbi-res').innerHTML = `<div class="linha entre"><span class="mut">ITBI estimado</span><b class="grande num" style="font-size:22px">${BD.brl(imposto)}</b></div><p class="peq mut" style="margin:4px 0 0">Alíquota efetiva ${BD.pct(v ? imposto / v * 100 : 0, 2)}. Valor final depende do valor venal de referência.</p>`;
      };
      ['#itbi-valor', '#itbi-fin', '#itbi-sfh'].forEach(s => $(s).addEventListener('input', calc));
      calc();
      BD.grafico('g-loa', {
        type: 'doughnut',
        data: { labels: funcoes.map(f => f.nome), datasets: [{ data: funcoes.map(f => f.valor), backgroundColor: BD.CORES.concat(['#CBD5E1']), borderColor: '#fff', borderWidth: 2, hoverOffset: 6 }] },
        options: { cutout: '64%', plugins: { legend: { display: false }, tooltip: { callbacks: { label: c => ` ${c.label}: ${BD.compacto(c.raw)} (${BD.pct(c.raw / total * 100)})` } } } }
      });
    });
    return `${cab('Tributos', 'Inscrição ' + im.inscricao)}
      <div class="cartao destaque-verde">
        <div class="linha entre"><b>IPTU 2027</b>${sim()}</div>
        <p class="peq mut" style="margin:4px 0 10px">${esc(M.endereco)}</p>
        <div class="linha entre" style="align-items:flex-end">
          <div><span class="peq mut">Cota única até ${BD.data(im.vencimentoCotaUnica)}</span><div class="grande num">${BD.brl(unica)}</div><span class="peq verde-t forte">Economia de ${BD.brl(im.iptu2027 - unica)}</span></div>
          <span class="pilula alerta">vence em ${im.diasParaVencer} dias</span>
        </div>
        <button class="btn verde bloco" id="pix-unica" style="margin-top:14px">${I('pix')} Gerar Pix da cota única</button>
        <div class="linha entre" style="margin-top:12px"><span class="peq mut">Ou ${im.parcelas}x de ${BD.brl(parcela)} (total ${BD.brl(im.iptu2027)})</span><button class="btn peq sec" id="ver-parc">Ver parcelas</button></div>
        <div class="parcelas oculto" id="parcelas">${Array.from({ length: im.parcelas }, (_, i) => `<div class="parcela"><span>${i + 1}ª · ${venc(i)}<br><b class="num">${BD.brl(parcela)}</b></span><button data-parc="${i + 1}">Pix</button></div>`).join('')}</div>
      </div>

      <div class="cartao">
        <div class="selo-bom"><span class="medalha">${I('selo')}</span><div><div class="linha"><b>Bom pagador</b>${sim()}</div><span class="peq mut">4 anos seguidos sem atraso. Benefício: 3% extra de desconto na cota única e atendimento prioritário na Central de Tributos.</span></div></div>
      </div>

      ${titulo('Certidão negativa de débitos')}
      <div class="cartao"><div class="linha entre"><div><b>Situação fiscal: regular</b><br><span class="peq mut">Nenhum débito em aberto no seu CPF</span></div><span class="pilula ok">regular</span></div>
        <button class="btn sec bloco" id="gerar-cnd" style="margin-top:12px">${I('documento')} Gerar certidão negativa</button></div>

      ${titulo('Histórico de pagamentos', sim())}
      <div class="cartao">${M.historico.map(h => `<div class="lista-item">${I('check', 'bola')}<div class="txt"><b>IPTU ${h.ano}</b><span>${h.situacao}</span></div><b class="num">${BD.brl(h.valor)}</b></div>`).join('')}</div>

      ${titulo('Simular ITBI', sim())}
      <div class="cartao">
        <div class="campo"><label for="itbi-valor">Valor da compra (R$)</label><input id="itbi-valor" type="number" min="0" step="1000" value="650000"></div>
        <div class="campo"><label for="itbi-fin">Valor financiado (R$)</label><input id="itbi-fin" type="number" min="0" step="1000" value="400000"></div>
        <label class="linha peq" style="margin-bottom:12px"><input type="checkbox" id="itbi-sfh" checked> Financiamento pelo SFH (alíquota reduzida)</label>
        <div id="itbi-res"></div>
        <p class="peq mut" style="margin:8px 0 0">Alíquotas ilustrativas: 2% sobre o valor e 0,5% sobre a parte financiada pelo SFH.</p>
      </div>

      ${titulo('Para onde vai meu imposto')}
      <div class="cartao">
        <p class="peq mut" style="margin-bottom:6px">Orçamento 2026 de ${BD.compacto(R.orcamento2026.valor)} ${real(R.orcamento2026.fonte)}</p>
        <div style="position:relative;height:210px"><canvas id="g-loa" aria-label="Gráfico de rosca do orçamento por função" role="img"></canvas>
          <div style="position:absolute;inset:0;display:grid;place-items:center;pointer-events:none;text-align:center"><div><b class="num" style="font-size:20px">${BD.compacto(total)}</b><br><span class="peq mut">LOA 2026</span></div></div></div>
        <div style="margin-top:10px">${funcoes.map((f, i) => `<div class="lista-item" style="padding:7px 0"><span style="width:10px;height:10px;border-radius:3px;background:${(BD.CORES.concat(['#CBD5E1']))[i]};flex-shrink:0"></span><div class="txt"><b style="font-size:13px">${esc(f.nome)}</b><span class="num">${BD.compacto(f.valor)} · ${BD.pct(f.valor / total * 100)}</span></div>${f.real ? real(R.dotacoes2026.fonte) : sim()}</div>`).join('')}</div>
        <p class="peq mut" style="margin:10px 0 0">Do seu IPTU de ${BD.brl(im.iptu2027)}, cerca de <b>${BD.brl(im.iptu2027 * funcoes[0].valor / total)}</b> vão para Educação e <b>${BD.brl(im.iptu2027 * funcoes[1].valor / total)}</b> para Saúde (proporção ilustrativa).</p>
      </div>`;
  };

  function gerarCertidao() {
    const num = 'CND-2026-' + String(Math.floor(100000 + Math.random() * 899999));
    const val = new Date(HOJE); val.setDate(val.getDate() + 90);
    BD.modal('Certidão negativa de débitos', `
      <div style="border:1px solid var(--borda);border-radius:12px;padding:16px;background:#FAFBFD">
        <div class="linha entre"><b>Barueri Digital</b>${sim()}</div>
        <p class="peq mut" style="margin:6px 0 12px">Certidão negativa de débitos tributários municipais</p>
        <p class="peq">Certificamos que, até esta data, não constam débitos tributários em nome de <b>${esc(M.nome)}</b>, CPF ${esc(M.cpf)}, relativos ao imóvel de inscrição <b>${esc(M.imovel.inscricao)}</b>.</p>
        <div class="linha entre peq"><span>Número</span><b class="num">${num}</b></div>
        <div class="linha entre peq"><span>Emitida em</span><b>${BD.data(isoDe(HOJE))}</b></div>
        <div class="linha entre peq"><span>Válida até</span><b>${BD.data(isoDe(val))}</b></div>
        <div class="linha entre peq"><span>Código de autenticidade</span><b class="num">${Math.random().toString(16).slice(2, 10).toUpperCase()}</b></div>
      </div>
      <button class="btn bloco" style="margin-top:14px" id="baixar-cnd">${I('documento')} Baixar PDF</button>`, corpo => {
      $('#baixar-cnd', corpo).addEventListener('click', () => BD.toast('Certidão ' + num + ' gerada (simulação)'));
    });
  }

  telas.pedidos = function () {
    const cats = ['Buraco na via', 'Iluminação pública', 'Poda de árvore', 'Entulho e descarte', 'Falta de medicamento', 'Solicitação de vaga em creche'];
    depois(() => {
      let marcador = null, local = { lat: M.lat, lng: M.lng };
      const mapa = BD.criarMapa($('#mapa-pedido'), { centro: [M.lat, M.lng], zoom: 15 });
      if (mapa) {
        marcador = L.marker([M.lat, M.lng]).addTo(mapa).bindPopup('Local do problema').openPopup();
        mapa.on('click', e => { local = e.latlng; marcador.setLatLng(e.latlng); $('#local-txt').textContent = `Local marcado: ${BD.num(e.latlng.lat, 5)}, ${BD.num(e.latlng.lng, 5)}`; });
        aoSair(() => mapa.remove());
      }
      $('#foto').addEventListener('change', e => {
        const f = e.target.files && e.target.files[0];
        const img = $('#foto-prev');
        if (!f) { img.classList.add('oculto'); return; }
        const rd = new FileReader();
        rd.onload = () => { img.src = rd.result; img.classList.remove('oculto'); };
        rd.readAsDataURL(f);
      });
      $('#form-pedido').addEventListener('submit', e => {
        e.preventDefault();
        const cat = $('#cat').value;
        const p = { protocolo: novoProtocolo('156'), categoria: cat, local: ($('#ref').value.trim() || 'Ponto marcado no mapa'), aberto: isoDe(HOJE), slaHoras: { 'Buraco na via': 72, 'Iluminação pública': 48, 'Poda de árvore': 120, 'Entulho e descarte': 72, 'Falta de medicamento': 24, 'Solicitação de vaga em creche': 240 }[cat], status: 'Recebido', etapa: 1, novo: true, lat: local.lat, lng: local.lng };
        estado.pedidos.unshift(p);
        BD.modal('Pedido registrado', `<div style="text-align:center"><span class="ic" style="width:56px;height:56px;padding:12px;border-radius:50%;background:var(--verde-claro);color:#047857">${I('check')}</span>
          <p style="margin:10px 0 2px">Protocolo</p><div class="grande num">${p.protocolo}</div><p class="peq mut">${esc(cat)} · prazo de atendimento ${p.slaHoras}h</p></div>
          ${linhaTempo(1, ['Agora', 'Em até 4h', '', ''])}<button class="btn bloco" data-fechar>Acompanhar</button>`);
        setTimeout(() => { if (p.etapa === 1) { p.etapa = 2; p.status = 'Em análise'; BD.toast('Pedido ' + p.protocolo + ' foi para análise'); if (location.hash.indexOf('pedidos') >= 0) render(); } }, 9000);
        render();
      });
      $$('[data-tl]').forEach(b => b.addEventListener('click', () => $('#tl-' + b.dataset.tl).classList.toggle('oculto')));
    });
    const agora = HOJE.getTime();
    const entregas = S.entregas.filter(e => e.bairro === M.bairro).slice(0, 3);
    const contTema = {};
    S.demandas.filter(d => d.bairro === M.bairro).forEach(d => { contTema[d.tema] = (contTema[d.tema] || 0) + 1; });
    const maisPedidas = Object.keys(contTema).sort((a, b) => contTema[b] - contTema[a]).slice(0, 4);
    const maxTema = contTema[maisPedidas[0]] || 1;
    return `${cab('Pedidos', 'Zeladoria 156 digital')}
      <form class="cartao" id="form-pedido">
        <div class="linha entre" style="margin-bottom:10px"><b>Abrir novo pedido</b></div>
        <div class="campo"><label for="cat">Categoria</label><select id="cat">${cats.map(c => `<option>${c}</option>`).join('')}</select></div>
        <div class="campo"><label for="ref">Ponto de referência</label><input id="ref" placeholder="Ex.: em frente ao número 230"></div>
        <div class="campo"><label for="foto">Foto (opcional)</label><input id="foto" type="file" accept="image/*" capture="environment"><img id="foto-prev" class="foto-preview oculto" alt="Pré-visualização da foto"></div>
        <div class="campo"><label>Localização (toque no mapa)</label><div id="mapa-pedido" class="mini-mapa"></div><span class="peq mut" id="local-txt">Usando a sua localização atual</span></div>
        <button class="btn bloco" type="submit">${I('check')} Enviar pedido</button>
      </form>
      ${titulo('No seu bairro: ' + esc(M.bairro), sim())}
      <div class="cartao no-bairro">
        <b class="sub-bairro">Você pediu, a prefeitura fez</b>
        ${entregas.map(e => `<div class="lista-item">${I('check', 'bola feito')}<div class="txt"><b>${esc(e.titulo)}</b><span>${BD.data(e.data)} · ${e.pedidos} pedidos de moradores</span></div></div>`).join('')}
        <b class="sub-bairro" style="margin-top:12px">Mais pedidas no bairro (30 dias)</b>
        ${maisPedidas.map(t => `<div class="linha peq" style="margin:8px 0"><span style="flex:1;min-width:0">${esc(t)}</span><div class="barra" style="width:38%"><span style="width:${contTema[t] / maxTema * 100}%"></span></div><b class="num" style="min-width:24px;text-align:right">${contTema[t]}</b></div>`).join('')}
      </div>
      ${titulo('Meus pedidos', sim())}
      ${estado.pedidos.map((p, i) => {
        const horas = Math.max(0, (agora - new Date(p.aberto + 'T08:00').getTime()) / 3.6e6);
        const usado = Math.min(100, horas / p.slaHoras * 100);
        const st = p.etapa === 4 ? 'ok' : (usado > 85 ? 'critico' : (usado > 60 ? 'alerta' : 'info'));
        return `<div class="cartao">
          <div class="linha entre"><span class="peq mut num">${p.protocolo}</span><span class="pilula ${st}">${p.status}</span></div>
          <b style="display:block;margin-top:6px">${esc(p.categoria)}</b><span class="peq mut">${esc(p.local)} · aberto em ${BD.data(p.aberto)}</span>
          <div style="margin-top:10px">${p.etapa === 4 ? '<span class="peq verde-t forte">Concluído dentro do prazo</span>' : `<div class="linha entre peq"><span>Prazo (SLA ${p.slaHoras}h)</span><span class="num">${BD.num(usado, 0)}% usado</span></div><div class="barra"><span style="width:${usado}%;background:${st === 'critico' ? 'var(--vermelho)' : st === 'alerta' ? 'var(--ambar)' : 'var(--azul)'}"></span></div>`}</div>
          <button class="btn peq fantasma" style="margin-top:10px" data-tl="${i}" type="button">Linha do tempo</button>
          <div id="tl-${i}" class="${p.novo ? '' : 'oculto'}">${linhaTempo(p.etapa)}</div>
        </div>`;
      }).join('')}`;
  };

  function ubsProxima() {
    return S.ubs.map(u => Object.assign({ distancia: dist(M.lat, M.lng, u.lat, u.lng) }, u)).sort((a, b) => a.distancia - b.distancia)[0];
  }

  telas.saude = function () {
    const u = ubsProxima();
    const especialidades = ['Clínico geral', 'Pediatria', 'Ginecologia', 'Odontologia', 'Enfermagem'];
    const dias = [];
    const d = new Date(HOJE);
    while (dias.length < 7) { d.setDate(d.getDate() + 1); if (d.getDay() !== 0) dias.push(new Date(d)); }
    const horarios = ['08:00', '08:20', '08:40', '09:00', '09:20', '10:00', '10:40', '11:20', '13:00', '14:00', '15:20', '16:00'];
    const meds = M.medicamentos.concat([
      { nome: 'Dipirona 500 mg', disponivel: true, unidade: 'Todas as UBS' },
      { nome: 'Amoxicilina 500 mg', disponivel: true, unidade: 'Farmácia Municipal Centro' },
      { nome: 'Salbutamol spray', disponivel: false, unidade: 'Previsão: 14/12' },
      { nome: 'Sinvastatina 20 mg', disponivel: true, unidade: 'UBS Parque Imperial' }
    ]);
    let sel = { dia: 0, hora: null };
    depois(() => {
      let fila = u.fila;
      const t = setInterval(() => {
        fila = Math.max(0, fila + Math.round(Math.random() * 2 - 1));
        const el = $('#fila-n'); if (!el) return;
        el.textContent = fila; $('#fila-e').textContent = Math.round(8 + fila * 1.9) + ' min'; $('#fila-h').textContent = BD.hora();
      }, 5000);
      aoSair(() => clearInterval(t));
      const desenharHoras = () => {
        $('#horarios').innerHTML = horarios.map((h, i) => {
          const ocupado = (sel.dia * 7 + i * 3) % 5 === 0 || (sel.dia + i) % 4 === 0;
          return `<button type="button" class="horario${sel.hora === h ? ' on' : ''}" data-h="${h}" ${ocupado ? 'disabled aria-label="' + h + ' ocupado"' : ''}>${h}</button>`;
        }).join('');
      };
      $('#dias').addEventListener('click', e => { const b = e.target.closest('.chip'); if (!b) return; sel.dia = +b.dataset.d; sel.hora = null; $$('#dias .chip').forEach(c => c.classList.toggle('on', c === b)); desenharHoras(); });
      $('#horarios').addEventListener('click', e => { const b = e.target.closest('.horario'); if (!b || b.disabled) return; sel.hora = b.dataset.h; desenharHoras(); });
      $('#agendar').addEventListener('click', () => {
        if (!sel.hora) { BD.toast('Escolha um horário disponível'); return; }
        estado.consulta = { especialidade: $('#esp').value, profissional: 'Equipe de Saúde da Família', ubs: u.nome, data: isoDe(dias[sel.dia]), hora: sel.hora };
        BD.toast('Consulta agendada para ' + dataCurta(estado.consulta.data) + ' às ' + sel.hora);
        render();
      });
      desenharHoras();
      $('#busca-med').addEventListener('input', e => {
        const q = e.target.value.toLowerCase();
        $$('#lista-med .lista-item').forEach(li => li.classList.toggle('oculto', li.dataset.n.indexOf(q) < 0));
      });
    });
    const c = estado.consulta;
    return `${cab('Saúde', 'Atenção básica perto de você')}
      ${titulo('UBS mais próxima', `<span class="ao-vivo">ao vivo</span>`)}
      <div class="cartao">
        <div class="linha entre"><div><b>${esc(u.nome)}</b><br><span class="peq mut">${km(u.distancia)} de você · ${esc(u.telefone)}</span></div>${sim()}</div>
        <div class="fila-viva"><div>Na fila<b id="fila-n" class="num">${u.fila}</b></div><div>Espera<b id="fila-e" class="num">${u.espera} min</b></div><div>Médicos<b class="num">${u.medicos}</b></div></div>
        <p class="peq mut" style="margin:8px 0 0">Atualizado às <span id="fila-h">${BD.hora()}</span></p>
      </div>
      <a class="alerta-card azul" href="#/saude">${I('calendario')}<div><b>Próxima consulta: ${dataCurta(c.data)} às ${c.hora}</b><span class="t">${esc(c.especialidade)} · ${esc(c.ubs)}</span></div></a>

      ${titulo('Agendar consulta', sim())}
      <div class="cartao">
        <div class="campo"><label for="esp">Especialidade</label><select id="esp">${especialidades.map(e => `<option>${e}</option>`).join('')}</select></div>
        <div class="chips" id="dias" role="listbox" aria-label="Dias disponíveis">${dias.map((x, i) => `<button type="button" class="chip${i === 0 ? ' on' : ''}" data-d="${i}">${DIAS_SEM[x.getDay()]}<b>${x.getDate()}</b></button>`).join('')}</div>
        <div class="horarios" id="horarios"></div>
        <button class="btn verde bloco" id="agendar" style="margin-top:14px">${I('check')} Confirmar agendamento</button>
      </div>

      ${titulo('Minhas receitas', sim())}
      <div class="cartao">${M.receitas.map(r => `<div class="lista-item">${I('documento', 'bola')}<div class="txt"><b>${esc(r.medicamento)}</b><span>${esc(r.posologia)} · válida até ${BD.data(r.validade)}</span></div></div>`).join('')}</div>

      ${titulo('Minhas vacinas', sim())}
      <div class="cartao">${M.vacinas.map(v => `<div class="lista-item">${I('seringa', 'bola')}<div class="txt"><b>${esc(v.nome)}</b><span>${BD.data(v.data)}</span></div><span class="pilula ${v.status === 'Aplicada' ? 'ok' : 'info'}">${v.status}</span></div>`).join('')}</div>

      ${titulo('Farmácia municipal', sim())}
      <div class="cartao">
        <input class="entrada" id="busca-med" type="search" placeholder="Buscar medicamento" aria-label="Buscar medicamento">
        <div id="lista-med" style="margin-top:6px">${meds.map(m => `<div class="lista-item" data-n="${esc(m.nome.toLowerCase())}">${I('remedio', 'bola')}<div class="txt"><b>${esc(m.nome)}</b><span>${esc(m.unidade)}</span></div><span class="pilula ${m.disponivel ? 'ok' : 'critico'}">${m.disponivel ? 'disponível' : 'em falta'}</span></div>`).join('')}</div>
      </div>`;
  };

  const MAIS = [
    ['educacao', 'escola', 'Educação', 'Vaga em creche, boletim e ônibus escolar'],
    ['transito', 'carro', 'Trânsito', 'Alertas, Zona Azul digital e multas'],
    ['mapa', 'mapa', 'Mapa de serviços', 'UBS, escolas, Wi\u2011Fi e ecopontos'],
    ['transparencia', 'olho', 'Transparência', 'Orçamento e arrecadação da cidade'],
    ['ouvidoria', 'megafone', 'Ouvidoria', 'Elogios, sugestões e reclamações'],
    ['wifi', 'wifi', 'Wi\u2011Fi Barueri', 'Pontos de internet grátis perto de você'],
    ['avisos', 'sino', 'Avisos', 'Alertas do seu bairro e preferências', '#/avisos'],
    ['oportunidades', 'maleta', 'Oportunidades', 'Vagas, concursos, cursos e licitações', '#/oportunidades'],
    ['servicos', 'grade', 'Serviços da cidade', 'Apps e portais da prefeitura num lugar só']
  ];

  telas.mais = function (sub) {
    if (sub && subtelas[sub]) return subtelas[sub]();
    return `${cab('Mais serviços', 'Tudo o que a prefeitura oferece')}
      <div class="cartao">${MAIS.map(m => `<a class="lista-item" href="${m[4] || '#/mais/' + m[0]}">${I(m[1], 'bola')}<div class="txt"><b>${m[2]}</b><span>${m[3]}</span></div>${I('seta')}</a>`).join('')}</div>
      <div class="cartao"><a class="lista-item" href="gestor.html">${I('grafico', 'bola')}<div class="txt"><b>Ver como gestor</b><span>Abrir o centro de comando</span></div>${I('seta')}</a>
      <a class="lista-item" href="index.html">${I('casa', 'bola')}<div class="txt"><b>Voltar à capa</b><span>Conhecer a plataforma Barueri Digital</span></div>${I('seta')}</a>
      <button class="lista-item" id="sair" style="width:100%;border:0;background:none;text-align:left;padding-left:0">${I('sair', 'bola')}<div class="txt"><b>Sair</b><span>Encerrar a sessão simulada</span></div></button></div>`;
  };

  const subtelas = {};
  subtelas.educacao = function () {
    const f = M.filho;
    depois(() => {
      const mapa = BD.criarMapa($('#mapa-onibus'), { centro: [-23.5262, -46.8676], zoom: 15 });
      if (!mapa) return;
      const rota = f.onibus.rota;
      L.polyline(rota, { color: '#1D4ED8', weight: 4, opacity: .7, dashArray: '6 6' }).addTo(mapa);
      BD.ponto(M.lat, M.lng, '#10B981', 8, 'Sua casa').addTo(mapa);
      const bus = L.marker(rota[0], { icon: L.divIcon({ className: '', html: `<div style="width:34px;height:34px;border-radius:10px;background:#F59E0B;color:#fff;display:grid;place-items:center;box-shadow:0 4px 12px rgba(0,0,0,.25);padding:6px">${I('onibus')}</div>`, iconSize: [34, 34], iconAnchor: [17, 17] }) }).addTo(mapa).bindPopup(f.onibus.linha + ' · placa ' + BD.mascararPlaca(f.onibus.placa));
      let passo = 0; const total = 30;
      const t = setInterval(() => {
        passo = (passo + 1) % (total + 1);
        const pos = passo / total * (rota.length - 1), i = Math.min(rota.length - 2, Math.floor(pos)), k = pos - i;
        bus.setLatLng([rota[i][0] + (rota[i + 1][0] - rota[i][0]) * k, rota[i][1] + (rota[i + 1][1] - rota[i][1]) * k]);
        const min = Math.max(0, Math.round((1 - passo / total) * f.onibus.previsao));
        const el = $('#prev-onibus'); if (el) el.textContent = min === 0 ? 'chegando' : min + ' min';
      }, 1500);
      aoSair(() => { clearInterval(t); mapa.remove(); });
    });
    depois(() => {
      $('#btn-creche').addEventListener('click', () => BD.modal('Solicitar vaga em creche', `<div class="campo"><label for="cr-nome">Nome da criança</label><input id="cr-nome" value="Helena Souza"></div><div class="campo"><label for="cr-nasc">Data de nascimento</label><input id="cr-nasc" type="date" value="2024-08-14"></div><div class="campo"><label for="cr-pref">Unidade preferida</label><select id="cr-pref">${S.escolas.filter(e => e.tipo === 'EMEI').slice(0, 8).map(e => `<option>${e.nome}</option>`).join('')}</select></div><button class="btn bloco" id="cr-ok">Enviar solicitação</button>`, (corpo, fechar) => {
        $('#cr-ok', corpo).addEventListener('click', () => { fechar(); BD.toast('Solicitação enviada. Protocolo ' + novoProtocolo('EDU')); });
      }));
    });
    return `${cab('Educação', esc(f.nome) + ' · ' + esc(f.escola), '#/mais')}
      ${titulo('Onde está o ônibus escolar', '<span class="ao-vivo">ao vivo</span>')}
      <div class="cartao"><div class="linha entre" style="margin-bottom:8px"><div><b>${f.onibus.linha}</b> <span class="peq mut">placa ${BD.mascararPlaca(f.onibus.placa)}</span></div><span class="pilula info">chega em <span id="prev-onibus">${f.onibus.previsao} min</span></span></div><div id="mapa-onibus" class="mini-mapa"></div><p class="peq mut" style="margin:6px 0 0">${sim()} Posição ilustrativa</p></div>
      ${titulo('Frequência e boletim', sim())}
      <div class="cartao">
        <div class="linha entre"><span>Frequência no ano</span><b class="num">${BD.pct(f.frequencia)}</b></div>
        <div class="barra" style="margin:6px 0 14px"><span style="width:${f.frequencia}%;background:var(--verde)"></span></div>
        <div class="boletim">${f.boletim.map(b => `<div class="linha"><span>${b.materia}</span><div class="barra"><span style="width:${b.nota * 10}%"></span></div><b class="num">${BD.num(b.nota, 1)}</b></div>`).join('')}</div>
      </div>
      ${titulo('Matrícula e vaga em creche', sim())}
      <div class="cartao"><div class="lista-item">${I('usuario', 'bola')}<div class="txt"><b>${M.creche.crianca}</b><span>${M.creche.unidade} · previsão ${M.creche.previsao}</span></div><span class="pilula info">${M.creche.posicaoFila}º na fila</span></div>
        <button class="btn sec bloco" id="btn-creche" style="margin-top:8px">Solicitar nova vaga</button></div>`;
  };

  subtelas.transito = function () {
    const precoHora = 3.0;
    depois(() => {
      const tick = () => {
        const el = $('#za-timer'); if (!el || !estado.zonaAzul) return;
        const rest = Math.max(0, estado.zonaAzul.fim - Date.now());
        const h = Math.floor(rest / 3.6e6), m = Math.floor(rest % 3.6e6 / 6e4), s = Math.floor(rest % 6e4 / 1000);
        el.textContent = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
      };
      const t = setInterval(tick, 1000); tick();
      aoSair(() => clearInterval(t));
      const atualizarPreco = () => { $('#za-preco').textContent = BD.brl(precoHora * +$('#za-tempo').value); };
      const tempo = $('#za-tempo');
      if (tempo) { tempo.addEventListener('change', atualizarPreco); atualizarPreco(); }
      const ativar = $('#za-ativar');
      if (ativar) ativar.addEventListener('click', () => {
        const placa = $('#za-placa').value.trim().toUpperCase();
        if (!/^[A-Z]{3}-?\d[A-Z0-9]\d{2}$/.test(placa)) { BD.toast('Informe uma placa válida: 3 letras e 4 caracteres'); return; }
        estado.zonaAzul = { placa: placa, fim: Date.now() + +tempo.value * 3.6e6, horas: +tempo.value };
        BD.toast('Zona Azul ativada para ' + BD.mascararPlaca(placa)); render();
      });
      const enc = $('#za-encerrar');
      if (enc) enc.addEventListener('click', () => { estado.zonaAzul = null; BD.toast('Zona Azul encerrada'); render(); });
    });
    const za = estado.zonaAzul;
    return `${cab('Trânsito', 'Mobilidade em Barueri', '#/mais')}
      ${titulo('Alertas de vias agora', sim())}
      <div class="cartao">${S.lentidao.map(l => `<div class="lista-item">${I('carro', 'bola')}<div class="txt"><b>${esc(l.via)}</b><span>Velocidade média ${l.velocidade} km/h</span></div><span class="pilula ${l.nivel === 'intensa' ? 'critico' : 'alerta'}">${l.nivel}</span></div>`).join('')}</div>
      ${titulo('Zona Azul digital', sim())}
      <div class="cartao">${za ? `<div style="text-align:center"><span class="pilula ok">ativa · ${esc(BD.mascararPlaca(za.placa))}</span><div class="zona-azul-timer" id="za-timer">--:--:--</div><p class="peq mut">Tempo restante de ${za.horas}h contratada(s)</p><button class="btn fantasma bloco" id="za-encerrar">Encerrar estacionamento</button></div>` :
        `<div class="campo"><label for="za-placa">Placa do veículo</label><input id="za-placa" placeholder="Placa do seu veículo" maxlength="8" autocomplete="off" style="text-transform:uppercase"></div>
        <div class="campo"><label for="za-tempo">Tempo</label><select id="za-tempo"><option value="1">1 hora</option><option value="2">2 horas</option></select></div>
        <div class="linha entre" style="margin-bottom:12px"><span class="mut">Valor</span><b class="num" id="za-preco"></b></div>
        <button class="btn bloco" id="za-ativar">${I('carro')} Ativar Zona Azul</button>`}</div>
      ${titulo('Minhas multas', sim())}
      <div class="cartao">${M.multas.map(m => `<div class="lista-item">${I('documento', 'bola')}<div class="txt"><b>${esc(m.descricao)}</b><span>${m.auto} · ${BD.data(m.data)}</span></div><div style="text-align:right"><b class="num">${BD.brl(m.valor)}</b><br><span class="pilula alerta">${m.situacao}</span></div></div>`).join('')}</div>
      ${titulo('Avisos de interdição', sim())}
      <div class="cartao">
        <div class="lista-item">${I('obra', 'bola')}<div class="txt"><b>Av. Henriqueta Mendes Guerra</b><span>Faixa da direita interditada para obra de drenagem até 18h</span></div></div>
        <div class="lista-item">${I('alerta', 'bola')}<div class="txt"><b>Rua Campos Sales</b><span>Feira livre aos domingos, das 6h às 14h</span></div></div>
        <div class="lista-item">${I('semaforo', 'bola')}<div class="txt"><b>Av. Alphaville</b><span>Novo semáforo inteligente em operação assistida</span></div></div>
      </div>`;
  };

  subtelas.mapa = function () {
    depois(() => {
      const mapa = BD.criarMapa($('#mapa-servicos'), { centro: [M.lat, M.lng], zoom: 14 });
      if (!mapa) return;
      const g = (lista, cor, raio, fn) => L.layerGroup(lista.map(x => BD.ponto(x.lat, x.lng, cor, raio, fn(x))));
      BD.ponto(M.lat, M.lng, '#0B2545', 9, 'Você está aqui').addTo(mapa);
      BD.controleCamadas(mapa, $('#camadas'), [
        { id: 'ubs', nome: 'UBS', cor: '#EF4444', on: true, grupo: g(S.ubs, '#EF4444', 8, u => `<b>${esc(u.nome)}</b><br>Fila: ${u.fila} pessoas · espera ${u.espera} min`) },
        { id: 'esc', nome: 'Escolas', cor: '#1D4ED8', on: true, grupo: g(S.escolas, '#1D4ED8', 5, e => `<b>${esc(e.nome)}</b><br>${esc(e.bairro)}`) },
        { id: 'wifi', nome: 'Wi\u2011Fi público', cor: '#10B981', on: false, grupo: g(S.wifi, '#10B981', 4, w => `<b>${esc(w.local)}</b><br>Wi\u2011Fi Barueri grátis`) },
        { id: 'eco', nome: 'Ecopontos', cor: '#F59E0B', on: true, grupo: g(S.ecopontos, '#F59E0B', 7, e => `<b>${esc(e.nome)}</b><br>${e.horario}`) }
      ]);
      aoSair(() => mapa.remove());
    });
    return `${cab('Mapa de serviços', 'Toque nas camadas para ligar ou desligar', '#/mais')}
      <div class="cartao"><div id="camadas"></div><div id="mapa-servicos" class="mapa" style="height:440px"></div><p class="peq mut" style="margin:8px 0 0">${sim()} Posições ilustrativas dos equipamentos</p></div>`;
  };

  subtelas.transparencia = function () {
    const ex = R.execucao2025;
    return `${cab('Transparência', 'Contas públicas de Barueri', '#/mais')}
      <div class="cartao"><div class="linha entre"><span class="mut">Orçamento 2026 (LOA)</span>${real(R.orcamento2026.fonte)}</div><div class="grande num">${BD.brl(R.orcamento2026.valor, false)}</div></div>
      <div class="cartao"><div class="linha entre"><span class="mut">Receita tributária prevista 2026</span>${real(R.receitaTributaria2026.fonte)}</div><div class="grande num" style="font-size:24px">${BD.brl(R.receitaTributaria2026.valor, false)}</div></div>
      ${titulo('Arrecadação de impostos em 2025', real(ex.fonte))}
      <div class="cartao">${ex.itens.map(x => `<div style="padding:8px 0;border-bottom:1px solid #F1F5F9"><div class="linha entre"><b>${x.imposto}</b><span class="num ${x.pct >= 100 ? 'verde-t' : 'ambar-t'} forte">${BD.pct(x.pct)}</span></div><div class="barra" style="margin:6px 0"><span style="width:${Math.min(100, x.pct)}%;background:${x.pct >= 100 ? 'var(--verde)' : 'var(--ambar)'}"></span></div><span class="peq mut num">Realizado ${BD.brl(x.realizado, false)} de ${BD.brl(x.previsto, false)}</span></div>`).join('')}
        <div class="linha entre" style="margin-top:10px"><span class="mut">Receita de impostos realizada</span><b class="num">${BD.compacto(ex.receitaImpostosRealizada)}</b></div></div>
      <div class="cartao"><div class="linha entre"><span class="mut">Dívida ativa (${R.dividaAtiva2025.data})</span>${real(R.dividaAtiva2025.fonte)}</div><div class="grande num" style="font-size:24px">R$ ${BD.num(R.dividaAtiva2025.bruto / 1e6, 1)} milhões</div><p class="peq mut" style="margin:4px 0 0">Estoque bruto. Descontada a provisão para perdas, ficam ${BD.compacto(R.dividaAtiva2025.liquido)} a receber.</p></div>
      <a class="btn sec bloco" href="gestor.html#/receita">Ver painel completo de receitas</a>`;
  };

  subtelas.ouvidoria = function () {
    depois(() => {
      $('#form-ouv').addEventListener('submit', e => {
        e.preventDefault();
        if ($('#ouv-txt').value.trim().length < 10) { BD.toast('Descreva sua manifestação com pelo menos 10 caracteres'); return; }
        const p = novoProtocolo('OUV');
        BD.modal('Manifestação registrada', `<p>Seu protocolo é <b class="num">${p}</b>.</p><p class="peq mut">Prazo de resposta: até 30 dias, conforme a Lei 13.460/2017. Você receberá avisos no app.</p><button class="btn bloco" data-fechar>Fechar</button>`);
        e.target.reset();
      });
    });
    return `${cab('Ouvidoria', 'Sua voz chega à gestão', '#/mais')}
      <form class="cartao" id="form-ouv">
        <div class="campo"><label for="ouv-tipo">Tipo</label><select id="ouv-tipo"><option>Elogio</option><option>Sugestão</option><option selected>Reclamação</option><option>Denúncia</option><option>Solicitação de informação</option></select></div>
        <div class="campo"><label for="ouv-sec">Secretaria</label><select id="ouv-sec">${S.atendimento.secretarias.map(s => `<option>${s.nome}</option>`).join('')}</select></div>
        <div class="campo"><label for="ouv-txt">Descrição</label><textarea id="ouv-txt" rows="4" placeholder="Conte o que aconteceu"></textarea></div>
        <label class="linha peq" style="margin-bottom:12px"><input type="checkbox"> Enviar de forma anônima</label>
        <button class="btn bloco" type="submit">Enviar manifestação</button>
      </form>`;
  };

  subtelas.wifi = function () {
    const pts = S.wifi.map(w => Object.assign({ d: dist(M.lat, M.lng, w.lat, w.lng) }, w)).sort((a, b) => a.d - b.d).slice(0, 8);
    return `${cab('Wi\u2011Fi Barueri', 'Internet grátis em espaços públicos', '#/mais')}
      <div class="cartao"><div class="linha entre"><div><div class="grande num">${BD.num(R.wifiPontos.valor)}</div><span class="mut peq">pontos de Wi\u2011Fi público na cidade</span></div>${real(R.wifiPontos.fonte)}</div>
        <p class="peq mut" style="margin:8px 0 0">Rede de fibra municipal com ${R.fibraKm.texto} ${real(R.fibraKm.fonte)}</p></div>
      ${titulo('Pontos mais próximos', sim())}
      <div class="cartao">${pts.map(p => `<div class="lista-item">${I('wifi', 'bola')}<div class="txt"><b>${esc(p.local)}</b><span>${km(p.d)} · ${p.usuarios} conectados agora</span></div><span class="pilula ok">ativo</span></div>`).join('')}</div>
      <a class="btn sec bloco" href="#/mais/mapa">Ver no mapa</a>`;
  };

  // ---------- avisos ----------
  telas.avisos = function (sub) {
    if (sub === 'preferencias') return preferencias();
    const temas = estado.avisos.map(a => a.tema).filter((t, i, l) => l.indexOf(t) === i);
    const lista = estado.avisos.filter(a => !estado.filtroAviso || a.tema === estado.filtroAviso);
    const n = naoLidos();
    depois(() => {
      $('#filtro-avisos').addEventListener('click', e => { const b = e.target.closest('[data-tema]'); if (b) { estado.filtroAviso = b.dataset.tema; render(); } });
      $('#lista-avisos').addEventListener('click', e => {
        const it = e.target.closest('[data-aviso]'); if (!it) return;
        const a = estado.avisos.find(x => x.id === +it.dataset.aviso);
        if (a && !a.lido) { a.lido = true; render(); }
      });
      $('#lista-avisos').addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.closest('[data-aviso]')) { e.preventDefault(); e.target.click(); } });
      $('#ler-todos').addEventListener('click', () => { estado.avisos.forEach(a => { a.lido = true; }); BD.toast('Todos os avisos marcados como lidos'); render(); });
    });
    return `${cab('Avisos', n ? `${n} não ${n === 1 ? 'lido' : 'lidos'}` : 'Tudo lido', '#/inicio')}
      <div class="linha entre" style="flex-wrap:wrap;gap:8px;margin-bottom:10px"><button class="btn peq sec" id="ler-todos"${n ? '' : ' disabled'}>${I('check')} Marcar todos como lidos</button><a class="btn peq fantasma" href="#/avisos/preferencias">${I('filtro')} Preferências</a></div>
      <div class="chips" id="filtro-avisos" role="group" aria-label="Filtrar por tema"><button type="button" class="chip${estado.filtroAviso ? '' : ' on'}" data-tema="">Todos</button>${temas.map(t => `<button type="button" class="chip${estado.filtroAviso === t ? ' on' : ''}" data-tema="${esc(t)}">${esc(t)}</button>`).join('')}</div>
      ${titulo('Para você e para o seu bairro', sim())}
      <div id="lista-avisos">${lista.map(a => `<div class="cartao aviso-m${a.lido ? ' lido' : ''}${a.urgente ? ' urgente' : ''}" data-aviso="${a.id}" role="button" tabindex="0" aria-label="${esc(a.titulo)}${a.lido ? '' : ', não lido. Toque para marcar como lido'}">
          ${I(ICONE_TEMA[a.tema] || 'sino', 'bola')}
          <div class="txt"><div class="linha entre" style="gap:6px"><span class="tema-m">${esc(a.tema)}</span>${a.lido ? '<span class="peq mut">lido</span>' : '<span class="ponto-novo" aria-hidden="true"></span>'}</div>
            <b>${esc(a.titulo)}</b><p>${esc(a.texto)}</p>
            ${a.foto ? `<div class="foto-entrega"><span>${I('foto')}antes</span><span class="depois">${I('lampada')}depois</span></div>` : ''}
            <span class="meta-m">${I('pino', '', 13)} ${esc(a.bairro)} · ${esc(a.hora)}</span></div>
        </div>`).join('')}</div>
      <p class="peq mut" style="margin:4px 2px 0">Toque em um aviso para marcar como lido.</p>`;
  };

  function preferencias() {
    const P = estado.prefs;
    const CANAIS = [['app', 'Notificação no app'], ['whatsapp', 'WhatsApp oficial'], ['sms', 'SMS'], ['email', 'E-mail']];
    const marcar = (lista, v, on) => { const i = lista.indexOf(v); if (on && i < 0) lista.push(v); if (!on && i >= 0) lista.splice(i, 1); };
    depois(() => {
      $('#pref-temas').addEventListener('change', e => { const i = e.target.closest('input'); if (i && !i.disabled) marcar(P.temas, i.value, i.checked); });
      $('#pref-bairros').addEventListener('change', e => { const i = e.target.closest('input'); if (i) marcar(P.bairros, i.value, i.checked); });
      $('#pref-canais').addEventListener('change', e => { const i = e.target.closest('input'); if (i) marcar(P.canais, i.value, i.checked); });
      $('#pref-cep').addEventListener('input', e => { P.cep = e.target.value; });
      $('#pref-salvar').addEventListener('click', () => {
        if (!/^\d{5}-?\d{3}$/.test(P.cep.trim())) { BD.toast('Informe um CEP válido, como 06401-150'); return; }
        BD.toast(`Preferências salvas: ${P.temas.length + 1} temas, ${P.bairros.length} bairros, ${P.canais.length} canais`);
      });
      $('#descadastrar').addEventListener('click', e => {
        e.preventDefault();
        BD.modal('Descadastrar dos avisos', `<p>Você deixa de receber todos os avisos opcionais, em todos os canais.</p><p class="peq mut">Alertas da Defesa Civil sobre risco à vida continuam chegando no app.</p><button class="btn bloco" id="desc-ok">Confirmar descadastro</button>`, (corpo, fechar) => {
          $('#desc-ok', corpo).addEventListener('click', () => { P.temas.length = 0; P.canais.splice(0, P.canais.length, 'app'); fechar(); BD.toast('Descadastro feito. Só alertas da Defesa Civil seguem ativos'); render(); });
        });
      });
    });
    const sw = (nome, valor, rot, on, extra) => `<label class="interruptor pref-linha"><span class="pref-rot">${rot}${extra ? `<small>${extra}</small>` : ''}</span><input type="checkbox" name="${nome}" value="${esc(valor)}"${on ? ' checked' : ''}${nome === 'pref-dc' ? ' disabled' : ''}></label>`;
    return `${cab('Preferências de avisos', 'Escolha o que, onde e por onde', '#/avisos')}
      ${titulo('Temas')}
      <div class="cartao" id="pref-temas">${S.comunicacao.temas.map(t => t.tema === 'Defesa Civil'
        ? sw('pref-dc', t.tema, I(t.icone, '', 18) + t.tema, true, 'Sempre ligado: alertas de risco à vida não podem ser desligados.')
        : sw('pref-tema', t.tema, I(t.icone, '', 18) + t.tema, P.temas.indexOf(t.tema) >= 0)).join('')}</div>
      ${titulo('Onde')}
      <div class="cartao">
        <div class="campo"><label for="pref-cep">CEP de casa</label><input id="pref-cep" inputmode="numeric" maxlength="9" value="${esc(P.cep)}"></div>
        <span class="peq forte mut">Bairros que você acompanha</span>
        <div class="chips-wrap" id="pref-bairros">${DADOS.bairros.map(b => `<label class="chip-chk"><input type="checkbox" value="${esc(b.nome)}"${P.bairros.indexOf(b.nome) >= 0 ? ' checked' : ''}><span>${esc(b.nome)}</span></label>`).join('')}</div>
      </div>
      ${titulo('Canais')}
      <div class="cartao" id="pref-canais">${CANAIS.map(c => sw('pref-canal', c[0], c[1], P.canais.indexOf(c[0]) >= 0)).join('')}</div>
      <button class="btn bloco" id="pref-salvar">${I('check')} Salvar preferências</button>
      <div class="cartao lgpd">${I('escudo', 'bola')}<p class="peq" style="margin:0">Usamos seu CEP, bairros e contatos só para enviar os avisos que você escolheu (LGPD, Lei 13.709/2018). Nada é usado para propaganda. Você muda ou cancela quando quiser. <a href="#/avisos/preferencias" id="descadastrar">Descadastrar de todos os avisos opcionais</a></p></div>
      <p class="peq mut" style="margin:0 2px">${sim()} Preferências de demonstração, guardadas só nesta sessão.</p>`;
  }

  // ---------- oportunidades ----------
  telas.oportunidades = function (sub) {
    const O = S.oportunidades, emp = sub === 'empresas';
    const empregaMais = R.existentes.find(e => e.id === 'trabalho').servicos[0].url;
    depois(() => {
      $$('[data-candidatar]').forEach(b => b.addEventListener('click', () => { b.outerHTML = '<span class="pilula ok">enviado</span>'; BD.toast('Interesse registrado: ' + b.dataset.candidatar + ' (simulação)'); }));
    });
    const abas = `<div class="abas-m" role="tablist"><a role="tab" href="#/oportunidades" class="${emp ? '' : 'on'}" aria-selected="${!emp}">Para você</a><a role="tab" href="#/oportunidades/empresas" class="${emp ? 'on' : ''}" aria-selected="${emp}">Para empresas</a></div>`;
    const item = (ic, t, sub2, botao) => `<div class="lista-item">${I(ic, 'bola')}<div class="txt"><b>${esc(t)}</b><span>${sub2}</span></div>${botao || ''}</div>`;
    if (emp) {
      return `${cab('Oportunidades', 'Licitações abertas da prefeitura', '#/mais')}${abas}
        ${titulo('Licitações abertas', sim())}
        ${O.licitacoes.map(l => `<div class="cartao">
          <div class="linha entre" style="flex-wrap:wrap;gap:6px"><span class="peq mut num">${l.numero}</span><span class="pilula ok sem-ponto">ME/EPP · ${esc(l.mepp)}</span></div>
          <b style="display:block;margin-top:6px">${esc(l.objeto)}</b>
          <div class="linha entre peq" style="margin-top:6px;flex-wrap:wrap;gap:6px"><span class="mut">Valor estimado <b class="num">${BD.brl(l.valor, false)}</b></span><span class="mut">Sessão em ${BD.data(l.abertura)}</span></div>
          <button class="btn peq sec" style="margin-top:10px" data-candidatar="${esc(l.numero)}">Quero receber o edital</button></div>`).join('')}
        <div class="cartao info-m"><p class="peq" style="margin:0"><b>Selo ME/EPP (LC 123/2006):</b> licitação exclusiva para micro e pequenas empresas até R$ 80 mil por item (art. 48, I), cota de até 25% em bens divisíveis (art. 48, III) e preferência no desempate (art. 44).</p></div>`;
    }
    return `${cab('Oportunidades', 'Trabalho, estudo e cultura em Barueri', '#/mais')}${abas}
      ${titulo('Vagas no Emprega+', sim())}
      <div class="cartao">${O.vagas.map(v => item('maleta', v.titulo, `${esc(v.local)} · ${esc(v.detalhe)}${v.perfil ? ' · <b class="verde-t">combina com o seu perfil</b>' : ''}`, `<button class="btn peq sec" data-candidatar="${esc(v.titulo)}">Candidatar</button>`)).join('')}
        <a class="btn fantasma bloco peq" style="margin-top:8px" href="${empregaMais}" target="_blank" rel="noopener">Abrir o Emprega+ Barueri ${I('externo', '', 16)}</a></div>
      ${titulo('Concursos e processos seletivos', sim())}
      <div class="cartao">${O.concursos.map(c => item('documento', c.titulo, `${esc(c.orgao)} · ${esc(c.detalhe)}`)).join('')}</div>
      ${titulo('Cursos EAD gratuitos', sim())}
      <div class="cartao">${O.cursos.map(c => item('livro', c.titulo, esc(c.detalhe), `<button class="btn peq sec" data-candidatar="${esc(c.titulo)}">Inscrever</button>`)).join('')}</div>
      ${titulo('Chamamentos culturais', sim())}
      <div class="cartao">${O.cultura.map(c => item('estrela', c.titulo, esc(c.detalhe))).join('')}</div>`;
  };

  // ---------- serviços que a prefeitura já oferece ----------
  subtelas.servicos = function () {
    const ORDEM = ['App Saúde Barueri', 'OUV Barueri', 'Aprova Digital', 'Barueri sem Papel', 'App Pais e Alunos', 'Emprega+ Barueri', 'Benfácil'];
    const lista = [];
    R.existentes.forEach(e => (e.servicos || []).forEach(s => lista.push(Object.assign({ icone: e.icone, fonte: e.fonte }, s))));
    lista.sort((a, b) => ORDEM.indexOf(a.nome) - ORDEM.indexOf(b.nome));
    depois(() => {
      $$('[data-servico]').forEach(b => b.addEventListener('click', () => BD.toast(`No Barueri Digital, ${b.dataset.servico} abre aqui dentro, com o seu login gov.br (simulação)`)));
    });
    return `${cab('Serviços da cidade', 'O que a prefeitura já oferece, num só lugar', '#/mais')}
      <div class="cartao info-m"><p class="peq" style="margin:0">Barueri não começa do zero. Estes serviços já existem; o Barueri Digital junta todos num só app, com o mesmo login.</p></div>
      <div class="cartao">${lista.map(s => `<div class="lista-item servico-m">${I(s.icone, 'bola')}<div class="txt"><b>${esc(s.nome)}</b><span>${esc(s.desc)}</span><span class="linha" style="gap:6px;flex-wrap:wrap;margin-top:4px"><span class="pilula info sem-ponto">integrado ao Barueri Digital</span>${real(s.fonte)}</span></div>
        ${s.url ? `<a class="btn peq sec" href="${s.url}" target="_blank" rel="noopener" aria-label="Abrir ${esc(s.nome)} (site oficial)">Abrir ${I('externo', '', 14)}</a>` : `<button class="btn peq sec" data-servico="${esc(s.nome)}">Abrir</button>`}</div>`).join('')}</div>
      <p class="peq mut" style="margin:0 2px">Integração proposta: os botões com seta levam ao site oficial de hoje.</p>`;
  };

  // ---------- render ----------
  const tela = $('#tela');
  function render() {
    const h = location.hash.replace(/^#\/?/, '').split('/');
    const rota = telas[h[0]] ? h[0] : 'inicio';
    limpezas.forEach(f => { try { f(); } catch (e) { /* já removido */ } });
    limpezas = [];
    depoisFns.length = 0;
    BD.destruirGraficos();
    tela.innerHTML = `<div class="tela">${telas[rota](h[1])}</div>`;
    const abaAtiva = rota === 'avisos' || rota === 'oportunidades' ? 'mais' : rota;
    $$('.aba').forEach(a => { const on = a.dataset.aba === abaAtiva; a.classList.toggle('ativa', on); if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    BD.hidratarIcones(tela);
    depoisFns.splice(0).forEach(fn => fn());
    const sair = $('#sair');
    if (sair) sair.addEventListener('click', () => { sessionStorage.removeItem('bd-morador'); $('#login').classList.remove('oculto'); location.hash = '#/inicio'; });
  }
  let ultimaRota = '';
  window.addEventListener('hashchange', () => {
    render();
    const r = location.hash;
    if (r !== ultimaRota) { $('#conteudo').scrollTop = 0; if (window.innerWidth < 760) window.scrollTo(0, 0); }
    ultimaRota = r;
  });

  // ---------- login simulado ----------
  if (sessionStorage.getItem('bd-morador')) $('#login').classList.add('oculto');
  $('#entrar').addEventListener('click', () => {
    sessionStorage.setItem('bd-morador', '1');
    $('#login').classList.add('oculto');
    BD.toast('Boas-vindas, ' + M.nome.split(' ')[0] + '!');
  });

  const atualizarHora = () => { $('#hora-status').textContent = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }); };
  atualizarHora(); setInterval(atualizarHora, 30000);
  render();
})();
