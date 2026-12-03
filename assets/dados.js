/*
 * Barueri Digital: base de dados do protótipo.
 * DADOS.reais    -> números oficiais, cada um com a sua fonte.
 * DADOS.simulado -> números ilustrativos gerados de forma determinística
 *                   (gerador pseudoaleatório mulberry32 com semente fixa).
 */
(function (g) {
  'use strict';

  // ---------- gerador pseudoaleatório determinístico ----------
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  var rnd = mulberry32(20260312);
  function entre(a, b) { return a + rnd() * (b - a); }
  function inteiro(a, b) { return Math.floor(entre(a, b + 1)); }
  function escolha(lista) { return lista[Math.floor(rnd() * lista.length)]; }
  function arred(v, casas) { var f = Math.pow(10, casas || 0); return Math.round(v * f) / f; }
  function pad(n, t) { return String(n).padStart(t, '0'); }

  // ---------- dados REAIS ----------
  var FONTE_SIT = 'Portal da Secretaria de Inovação e Tecnologia de Barueri';
  var FONTE_RREO = 'RREO 6º bimestre 2025, reproduzido no Relatório Anual de Gestão da Saúde 2025';
  var reais = {
    populacao2024: { valor: 330339, fonte: 'IBGE, estimativa 2024, via portal da Prefeitura de Barueri', fonteUrl: 'https://portal.barueri.sp.gov.br/cidadao/conheca-barueri/dados-gerais-barueri' },
    censo2022: { valor: 316473, fonte: 'IBGE, Censo Demográfico 2022' },
    orcamento2026: { valor: 6513540000, fonte: 'LOA 2026, Lei Municipal 3.191/2025', fonteUrl: 'https://sapl.barueri.sp.leg.br' },
    receitaTributaria2026: { valor: 3551075000, fonte: 'LOA 2026, Lei Municipal 3.191/2025' },
    execucao2025: {
      fonte: FONTE_RREO,
      fonteUrl: 'https://portal.barueri.sp.gov.br/arquivos/sites/SS-Secretaria_Saude/Relatorio_Anual_de_Gestao_RAG_2025.pdf',
      itens: [
        { imposto: 'ISS', previsto: 2575975000, realizado: 2620837717, pct: 101.7 },
        { imposto: 'IPTU', previsto: 113724000, realizado: 75678146, pct: 66.5 },
        { imposto: 'ITBI', previsto: 189806200, realizado: 204054390, pct: 107.5 },
        { imposto: 'IRRF', previsto: 307932000, realizado: 288898983, pct: 93.8 }
      ],
      receitaImpostosRealizada: 3189469236
    },
    // estoque em 31/12/2025: bruto = tributária + não tributária (aprox.); líquido = bruto menos a provisão para perdas
    dividaAtiva2025: { bruto: 343083000, tributaria: 307101498.57, naoTributaria: 35981175.73, provisaoPerdas: 219916003.30, liquido: 123166671.00, data: '31/12/2025', fonte: 'DCA 2025, Siconfi (Tesouro Nacional)' },
    escolas: { valor: 107, fonte: 'Prefeitura de Barueri, fev/2026' },
    estudantes: { valor: 62261, fonte: 'Prefeitura de Barueri, fev/2026' },
    ubs: { valor: 22, fonte: 'Prefeitura de Barueri, abr/2026' },
    profissionaisSaude: { valor: 3128, fonte: 'Relatório Anual de Gestão da Saúde 2025' },
    fibraKm: { valor: 610, fonte: FONTE_SIT, texto: 'mais de 610 km' },
    wifiPontos: { valor: 292, fonte: FONTE_SIT },
    // 821 no painel da SIT, cerca de 750 delas da GCM: usar sempre os dois números juntos (texto ou curto)
    cameras: { valor: 821, gcm: 750, fonte: FONTE_SIT + '; Retrospectiva SIT 2025 (15/12/2025)', texto: '821 câmeras no painel da SIT, cerca de 750 delas da GCM (Retrospectiva SIT 2025)', curto: '821 câmeras (cerca de 750 da GCM)' },
    connectedSmartCities: { r2024: 9, r2025: 7, fonte: 'Ranking Connected Smart Cities (Urban Systems / Necta), edições 2024 e 2025' },
    dotacoes2026: {
      fonte: 'LOA 2026, Lei Municipal 3.191/2025 (dotações por unidade)',
      servicosMunicipais: 348372000,
      ensinoProfissional: 144883000
    },
    areaKm2: { valor: 65.7, fonte: 'Prefeitura de Barueri, Dados Gerais' },
    iptu2026: { imoveis: 97647, lancamento: 73069050, fonte: 'Prefeitura de Barueri, notícia de 23/01/2026' },
    ouvidoria2025: {
      fonte: 'Relatório Anual 2025 da Ouvidoria Geral do Município de Barueri',
      geral: 11179,
      saude: 8766,
      guarda: 4733,
      total: 24678,
      pctReclamacoes: 83,
      pctAcima15Dias: 55,
      canais: 11,
      temas: [
        { tema: 'Agenda de consulta', total: 1426 },
        { tema: 'Atendimento médico', total: 858 },
        { tema: 'Demora no atendimento', total: 523 },
        { tema: 'Agenda de exames', total: 516 },
        { tema: 'Perturbação do sossego', total: 507 },
        { tema: 'Fiscalização', total: 397 },
        { tema: 'Manutenção', total: 317 },
        { tema: 'Trânsito', total: 249 },
        { tema: 'Limpeza urbana', total: 226 },
        { tema: 'Iluminação pública', total: 144 }
      ]
    },
    chulaVista: { chegadaSeg: 148, pctSemViatura: 25, fonte: 'Polícia de Chula Vista (EUA)' },

    // o que a Prefeitura já oferece e o que o Barueri Digital acrescenta (servicos: atalhos no app do morador)
    existentes: [
      { id: 'app', nome: 'App Barueri', icone: 'celular', faz: 'Contribuições e pedidos de zeladoria; mais de 100 mil downloads', fonte: 'Google Play, app br.gov.sp.barueri.AppBarueri, consulta em 3/12/2026', acrescenta: 'Pedido com foto, mapa, prazo e aviso a cada etapa' },
      { id: 'ouv', nome: 'OUV Barueri', icone: 'megafone', faz: 'Ouvidoria: 11.179 manifestações em 2025', fonte: 'Relatório Anual 2025 da Ouvidoria Geral do Município', fonteUrl: 'https://portal.barueri.sp.gov.br/arquivos/sites/SRI/Relatorio_Anual_OGM_2025.pdf', acrescenta: 'Triagem automática para responder dentro do prazo',
        servicos: [{ nome: 'OUV Barueri', desc: 'Ouvidoria: elogios, sugestões e reclamações', url: 'https://portal.barueri.sp.gov.br/cidadao/ouvidoria/programas-projetos-ouvidoria' }] },
      { id: 'saude', nome: 'App Saúde Barueri / SissOnline e Command Center NIB', icone: 'coracao', faz: 'Agendamento, prontuário, biometria e e-Gov desde jun/2026; Command Center NIB desde set/2026', fonte: 'Prefeitura de Barueri, notícias de 19/06/2026 (App Saúde) e 04/09/2026 (Núcleo de Inteligência em Saúde)', acrescenta: 'Fila e espera por UBS no app e saúde no mapa da cidade',
        servicos: [{ nome: 'App Saúde Barueri', desc: 'Agendamento, prontuário e biometria (SissOnline)', url: 'https://play.google.com/store/apps/details?id=br.com.sissonline.siss_barueri' }] },
      { id: 'tributos', nome: 'Tributos on-line', icone: 'moeda', faz: '2ª via do IPTU, certidões e Pix só pelo QR Code da guia; PPIPA até 31/12/2026 (Lei 3.261/2026)', fonte: 'Prefeitura de Barueri, Tributos municipais via Pix; notícia de 11/09/2026 (PPIPA, Lei 3.261/2026)', fonteUrl: 'https://portal.barueri.sp.gov.br/secretarias/SECRETARIA-DE-FINANCAS/tributos-municipais-via-pix', acrescenta: 'Pix no app sem guia, régua de cobrança e malha fina' },
      { id: 'aprova', nome: 'Aprova Digital', icone: 'predio', faz: 'Alvarás, habite-se e certidões on-line, desde 24/8/2026', fonte: 'Prefeitura de Barueri, página Aprova Digital Barueri (Secretaria de Planejamento e Urbanismo)', fonteUrl: 'https://portal.barueri.sp.gov.br/secretarias/secretaria-planejamento-urbanismo/aprovadigitalbarueri', acrescenta: 'Cruzar o aprovado com o construído usando o drone',
        servicos: [{ nome: 'Aprova Digital', desc: 'Alvarás, habite-se e certidões de obra', url: 'https://barueri.aprova.com.br' }] },
      { id: 'sempapel', nome: 'Portal de Atendimento Barueri sem Papel e Balcão gov.br', icone: 'documento', faz: 'Protocolo digital e Balcão gov.br no Ganha Tempo (mai/2026)', fonte: 'Portal de Atendimento (solarbpm.barueri.sp.gov.br); notícia de 29/05/2026 (Balcão gov.br)', fonteUrl: 'https://solarbpm.barueri.sp.gov.br/atendimento', acrescenta: 'Tudo num app só, com login gov.br',
        servicos: [{ nome: 'Barueri sem Papel', desc: 'Protocolo e atendimento digital', url: 'https://solarbpm.barueri.sp.gov.br/atendimento' }] },
      { id: 'educacao', nome: 'App Pais e Alunos e intenção de matrícula on-line', icone: 'escola', faz: 'Vida escolar no celular, matrícula on-line e 30 mil Chromebooks na rede', fonte: 'Secretaria de Educação de Barueri (educbarueri.sp.gov.br)', fonteUrl: 'https://www.educbarueri.sp.gov.br', acrescenta: 'Monitor de link das 107 escolas e ônibus escolar no mapa',
        servicos: [{ nome: 'App Pais e Alunos', desc: 'Boletim, frequência e intenção de matrícula', url: 'https://www.educbarueri.sp.gov.br/mapa/pais-e-responsaveis' }] },
      { id: 'smart', nome: 'Smart Barueri', icone: 'camera', faz: '821 câmeras no painel da SIT, cerca de 750 delas da GCM (Retrospectiva SIT 2025); mais 1.016 em estudo até 2027', fonte: FONTE_SIT + '; Retrospectiva SIT 2025 (15/12/2025); notícia de 23/07/2026', acrescenta: 'Bases de drone 24h acionadas pelo Smart Barueri' },
      { id: 'defesa', nome: 'Defesa Civil: SMS 40199 e WhatsApp por CEP', icone: 'chuva', faz: 'Alerta de risco por SMS (40199) e WhatsApp, cadastrado pelo CEP', fonte: 'Prefeitura de Barueri, notícia de 06/11/2026 (Operação El Niño)', acrescenta: 'Alerta por bairro no app, somado aos canais atuais' },
      { id: 'trabalho', nome: 'Benfácil recarga pelo WhatsApp e Emprega+ Barueri', icone: 'maleta', faz: 'Recarga do Benfácil pelo WhatsApp (mai/2026) e vagas no Emprega+ (jul/2026)', fonte: 'Prefeitura de Barueri, notícias de 05/05/2026 (Benfácil) e 31/07/2026 (Emprega+)', acrescenta: 'Vaga e curso por perfil no app',
        servicos: [{ nome: 'Emprega+ Barueri', desc: 'Vagas de emprego e cadastro de currículo', url: 'https://servicos.barueri.sp.gov.br/empregamaisbarueri/' }, { nome: 'Benfácil', desc: 'Recarga do cartão de transporte pelo WhatsApp', url: 'https://portal.barueri.sp.gov.br/Noticia/05-05-2026-barueri-amplia-servicos-digitais-e-permite-recarga-de-transporte-via-whatsapp' }] },
      { id: 'noticias', nome: 'Canal de notícias no WhatsApp', icone: 'mensagem', faz: 'Notícias da prefeitura para todos, desde jun/2025', fonte: 'Prefeitura de Barueri, notícia de 10/06/2025', acrescenta: 'Aviso pessoal por bairro, tema e perfil' },
      { id: 'transparencia', nome: 'Portal da Transparência, Portal de Compras e PCA 2026', icone: 'olho', faz: 'Emendas, contratos, editais e Plano de Contratações Anual 2026 publicados', fonte: 'Portal da Transparência de Barueri (barueri.sp.gov.br/transparencia)', fonteUrl: 'https://barueri.sp.gov.br/transparencia', acrescenta: 'Alerta de risco e radar de editais' },
      { id: 'juridico', nome: 'Secretaria de Negócios Jurídicos', icone: 'livro', faz: 'Estrutura da advocacia pública municipal (LC 590/2025)', fonte: 'LC Municipal 590/2025; página de atribuições da Secretaria de Negócios Jurídicos', fonteUrl: 'https://portal.barueri.sp.gov.br/secretarias/secretaria-de-negocios-juridicos', acrescenta: 'Jurídico integrado: dívida ativa, prazos e pareceres num painel' }
    ],

    // editais com dados públicos verificados (o restante do radar é simulado)
    editaisReais: [
      { id: 'ppp', titulo: 'Chamamento federal para estruturar PPPs de iluminação pública e cidades inteligentes', orgao: 'Ministério das Cidades e Caixa (FEP Caixa)', area: 'Cidades inteligentes', valor: 50000000, valorTexto: 'até R$ 50 milhões para estudos e modelagem', requisito: 'Municípios com 80 mil habitantes ou mais', elegivel: true, prazo: '2026-12-04', prazoTexto: '1ª janela até 4/12/2026; fila reaberta a cada 180 dias', fonte: 'Ministério das Cidades, notícia MCID n. 2433' },
      { id: 'pac', titulo: 'Novo PAC Seleções 2026', orgao: 'Ministério das Cidades', area: 'Infraestrutura e drenagem', valor: null, valorTexto: 'Drenagem e prevenção de desastres, mobilidade e renovação de frota', requisito: 'Seleção por eixo, conforme edital', prazo: null, prazoTexto: 'conferir no edital', fonte: 'gov.br/cidades/pt-br/novo-pac-selecoes-2026' },
      { id: 'fehidro', titulo: 'FEHIDRO Bacia do Alto Tietê', orgao: 'FEHIDRO, Comitê da Bacia do Alto Tietê', area: 'Meio ambiente e água', valor: null, valorTexto: 'Recursos para projetos de recursos hídricos', requisito: 'Indicação pelo comitê da bacia', prazo: '2026-01-30', prazoTexto: 'ciclo 2026 encerrado em 30/1/2026; preparar o ciclo 2027', fonte: 'Comitê da Bacia do Alto Tietê' }
    ]
  };

  // ---------- bairros (centros aproximados, uso ilustrativo) ----------
  var BAIRROS = [
    { nome: 'Centro', lat: -23.5107, lng: -46.8761 },
    { nome: 'Alphaville', lat: -23.4985, lng: -46.8480 },
    { nome: 'Aldeia de Barueri', lat: -23.4930, lng: -46.8990 },
    { nome: 'Jardim Belval', lat: -23.5230, lng: -46.8640 },
    { nome: 'Jardim Silveira', lat: -23.5240, lng: -46.8880 },
    { nome: 'Vila Engenho Novo', lat: -23.5200, lng: -46.9080 },
    { nome: 'Jardim Paulista', lat: -23.5060, lng: -46.8930 },
    { nome: 'Parque Imperial', lat: -23.5160, lng: -46.8830 },
    { nome: 'Jardim dos Camargos', lat: -23.5290, lng: -46.8740 },
    { nome: 'Vila Boa Vista', lat: -23.5040, lng: -46.8670 },
    { nome: 'Jardim Tupanci', lat: -23.5350, lng: -46.9000 },
    { nome: 'Parque Viana', lat: -23.5310, lng: -46.8580 },
    { nome: 'Jardim Mutinga', lat: -23.5080, lng: -46.8420 },
    { nome: 'Chácaras Marco', lat: -23.4860, lng: -46.9100 },
    { nome: 'Jardim Califórnia', lat: -23.5400, lng: -46.8900 },
    { nome: 'Votupoca', lat: -23.4950, lng: -46.8850 },
    { nome: 'Jardim Esperança', lat: -23.5150, lng: -46.9220 },
    { nome: 'Vale do Sol', lat: -23.4780, lng: -46.9180 }
  ];
  var LIM = { latMin: -23.545, latMax: -23.470, lngMin: -46.935, lngMax: -46.835 };
  function clamp(v, a, b) { return Math.min(b, Math.max(a, v)); }
  function pontoEm(bairro, raio) {
    var r = raio || 0.007;
    return {
      lat: arred(clamp(bairro.lat + entre(-r, r), LIM.latMin, LIM.latMax), 5),
      lng: arred(clamp(bairro.lng + entre(-r, r), LIM.lngMin, LIM.lngMax), 5)
    };
  }
  function pontoQualquer() { var b = escolha(BAIRROS); var p = pontoEm(b, 0.009); p.bairro = b.nome; return p; }

  var HOJE = new Date(2026, 11, 3);
  function dataMais(dias) { var d = new Date(HOJE); d.setDate(d.getDate() + dias); return d.toISOString().slice(0, 10); }

  // ---------- escolas (107) ----------
  var escolas = [];
  var contTipo = {};
  var pesos = [];
  for (var i = 0; i < 107; i++) {
    var b = BAIRROS[i % BAIRROS.length];
    var tipo = rnd() < 0.62 ? 'EMEF' : 'EMEI';
    var chave = tipo + b.nome;
    contTipo[chave] = (contTipo[chave] || 0) + 1;
    var p = pontoEm(b);
    var r = rnd();
    var status = r < 0.93 ? 'online' : (r < 0.97 ? 'instável' : 'offline');
    pesos.push(tipo === 'EMEF' ? entre(1.1, 1.9) : entre(0.6, 1.1));
    escolas.push({
      id: 'E' + pad(i + 1, 3),
      nome: tipo + ' ' + b.nome + ' ' + pad(contTipo[chave], 2),
      tipo: tipo,
      bairro: b.nome,
      lat: p.lat, lng: p.lng,
      status: status,
      latencia: status === 'online' ? inteiro(6, 34) : (status === 'instável' ? inteiro(90, 260) : null),
      uptime30: status === 'online' ? arred(entre(99.1, 99.99), 2) : (status === 'instável' ? arred(entre(96.5, 98.9), 2) : arred(entre(91, 96), 2)),
      banda: escolha([500, 1000, 1000, 2000])
    });
  }
  // matrículas somam exatamente os 62.261 estudantes reais
  var somaPesos = pesos.reduce(function (a, v) { return a + v; }, 0);
  var acumulado = 0;
  escolas.forEach(function (e, idx) {
    var m = idx === escolas.length - 1 ? reais.estudantes.valor - acumulado : Math.round(pesos[idx] / somaPesos * reais.estudantes.valor);
    acumulado += m;
    e.matriculas = m;
    e.conectados = e.status === 'offline' ? 0 : Math.round(m * entre(e.status === 'online' ? 0.18 : 0.05, e.status === 'online' ? 0.42 : 0.15));
  });

  // ---------- UBS (22) ----------
  var INSUMOS = ['Dipirona 500 mg', 'Amoxicilina 500 mg', 'Losartana 50 mg', 'Insulina NPH', 'Seringa 3 ml', 'Luva de procedimento', 'Metformina 850 mg', 'Vacina influenza', 'Soro fisiológico 0,9%', 'Omeprazol 20 mg'];
  var nomesUbs = BAIRROS.map(function (b) { return b.nome; }).concat(['Centro II', 'Jardim Belval II', 'Parque Imperial II', 'Alphaville II']);
  var ubs = nomesUbs.map(function (n, idx) {
    var b = BAIRROS.filter(function (x) { return n.indexOf(x.nome) === 0; })[0];
    var p = pontoEm(b, 0.005);
    var fila = inteiro(0, 34);
    var crit = [];
    var nCrit = rnd() < 0.55 ? inteiro(1, 3) : 0;
    while (crit.length < nCrit) { var it = escolha(INSUMOS); if (crit.indexOf(it) < 0) crit.push(it); }
    return {
      id: 'U' + pad(idx + 1, 2),
      nome: 'UBS ' + n,
      bairro: b.nome,
      lat: p.lat, lng: p.lng,
      fila: fila,
      espera: Math.round(8 + fila * entre(1.4, 2.6)),
      medicos: inteiro(2, 7),
      enfermagem: inteiro(4, 12),
      estoqueCritico: crit,
      atendimentosHoje: inteiro(60, 260),
      telefone: '(11) 4199-' + pad(inteiro(1000, 9999), 4)
    };
  });

  // ---------- trânsito ----------
  var VIAS = ['Av. Henriqueta Mendes Guerra', 'Estrada dos Romeiros', 'Av. Arnaldo Rodrigues Bittencourt', 'Av. Alphaville', 'Av. Sebastião Davino dos Reis', 'Rod. Castello Branco (acesso)', 'Av. Vinte e Seis de Março', 'Av. Dr. Dib Sauaia Neto', 'Rua Campos Sales', 'Av. Andrômeda'];
  var cameras = [];
  for (i = 0; i < 40; i++) {
    var pc = pontoQualquer();
    cameras.push({ id: 'LPR-' + pad(i + 1, 3), via: escolha(VIAS), bairro: pc.bairro, lat: pc.lat, lng: pc.lng, leiturasHoje: inteiro(1800, 14000), online: rnd() < 0.95 });
  }
  var semaforos = [];
  for (i = 0; i < 25; i++) {
    var ps = pontoQualquer();
    semaforos.push({ id: 'SEM-' + pad(i + 1, 3), cruzamento: escolha(VIAS) + ' x ' + escolha(['Rua Duque de Caxias', 'Rua Anhanguera', 'Rua Bahia', 'Rua Minas Gerais', 'Av. Brasil', 'Rua São Paulo']), lat: ps.lat, lng: ps.lng, estado: escolha(['verde', 'amarelo', 'vermelho']), ciclo: inteiro(60, 120), adaptativo: rnd() < 0.8 });
  }
  var lentidao = [
    { via: 'Av. Henriqueta Mendes Guerra', nivel: 'intensa', velocidade: 14, pontos: [[-23.5045, -46.8790], [-23.5085, -46.8770], [-23.5125, -46.8752], [-23.5170, -46.8735]] },
    { via: 'Estrada dos Romeiros', nivel: 'moderada', velocidade: 26, pontos: [[-23.5130, -46.8980], [-23.5160, -46.9060], [-23.5190, -46.9140]] },
    { via: 'Av. Alphaville', nivel: 'moderada', velocidade: 29, pontos: [[-23.4920, -46.8530], [-23.4970, -46.8490], [-23.5020, -46.8455]] },
    { via: 'Av. Arnaldo Rodrigues Bittencourt', nivel: 'intensa', velocidade: 11, pontos: [[-23.5240, -46.8700], [-23.5205, -46.8655], [-23.5170, -46.8610]] },
    { via: 'Rod. Castello Branco (acesso)', nivel: 'moderada', velocidade: 34, pontos: [[-23.5010, -46.8600], [-23.5030, -46.8700], [-23.5050, -46.8820]] }
  ];

  // ---------- Wi-Fi público (292 pontos reais; posições simuladas) e ecopontos ----------
  var wifi = [];
  for (i = 0; i < reais.wifiPontos.valor; i++) {
    var pw = pontoQualquer();
    wifi.push({ id: 'WF-' + pad(i + 1, 3), local: escolha(['Praça', 'Terminal', 'Parque', 'Escola', 'UBS', 'Centro esportivo', 'Biblioteca']) + ' ' + pw.bairro, bairro: pw.bairro, lat: pw.lat, lng: pw.lng, usuarios: inteiro(0, 85) });
  }
  var ecopontos = [];
  for (i = 0; i < 10; i++) {
    var pe = pontoQualquer();
    ecopontos.push({ id: 'ECO-' + pad(i + 1, 2), nome: 'Ecoponto ' + pe.bairro, bairro: pe.bairro, lat: pe.lat, lng: pe.lng, horario: 'Seg a sáb, 8h às 17h' });
  }

  // ---------- licitações (30) ----------
  var MODALIDADES = [
    { nome: 'Pregão eletrônico', sigla: 'PE', peso: 0.45 },
    { nome: 'Concorrência', sigla: 'CC', peso: 0.2 },
    { nome: 'Dispensa', sigla: 'DL', peso: 0.17 },
    { nome: 'Inexigibilidade', sigla: 'IN', peso: 0.1 },
    { nome: 'CPSI', sigla: 'CPSI', peso: 0.08 }
  ];
  function modalidade() { var r = rnd(), s = 0; for (var k = 0; k < MODALIDADES.length; k++) { s += MODALIDADES[k].peso; if (r < s) return MODALIDADES[k]; } return MODALIDADES[0]; }
  var OBJETOS = [
    ['Merenda escolar: gêneros alimentícios', 'Educação'], ['Manutenção de iluminação pública em LED', 'Serviços Municipais'], ['Medicamentos da farmácia básica', 'Saúde'],
    ['Locação de veículos para a frota', 'Administração'], ['Recapeamento asfáltico de vias', 'Obras'], ['Uniformes e kits escolares', 'Educação'],
    ['Licença de software de gestão tributária', 'Fazenda'], ['Coleta e destinação de resíduos sólidos', 'Serviços Municipais'], ['Câmeras de videomonitoramento com LPR', 'Segurança'],
    ['Equipamentos de raio-x digital', 'Saúde'], ['Solução de IA para triagem de demandas (CPSI)', 'Inovação e Tecnologia'], ['Ampliação da rede de fibra óptica', 'Inovação e Tecnologia'],
    ['Transporte escolar', 'Educação'], ['Poda e manejo arbóreo', 'Serviços Municipais'], ['Material de enfermagem', 'Saúde'], ['Reforma de unidade escolar', 'Obras'],
    ['Semáforos inteligentes adaptativos', 'Mobilidade'], ['Serviços de limpeza predial', 'Administração'], ['Tablets para alunos do ensino fundamental', 'Educação'], ['Exames laboratoriais', 'Saúde']
  ];
  var FASES = ['planejamento', 'edital', 'disputa', 'homologação', 'contrato'];
  var RISCOS = ['fornecedor único', 'preço acima da mediana do PNCP', 'prazo curto de edital', 'aditivo acima de 25%'];
  var licitacoes = [];
  for (i = 0; i < 30; i++) {
    var m = modalidade();
    var ob = OBJETOS[i % OBJETOS.length];
    var valor = Math.round(entre(180000, m.sigla === 'DL' ? 600000 : 38000000) / 1000) * 1000;
    var riscos = [];
    if (rnd() < 0.42) { riscos.push(escolha(RISCOS)); if (rnd() < 0.3) { var r2 = escolha(RISCOS); if (riscos.indexOf(r2) < 0) riscos.push(r2); } }
    if (m.sigla === 'IN' && riscos.indexOf('fornecedor único') < 0 && rnd() < 0.6) riscos.push('fornecedor único');
    var mediana = Math.round(valor * entre(0.82, 1.05));
    var abertura = inteiro(-120, 40);
    licitacoes.push({
      numero: m.sigla + ' ' + pad(inteiro(1, 240), 3) + '/2026',
      objeto: ob[0],
      secretaria: ob[1],
      modalidade: m.nome,
      valorEstimado: valor,
      medianaPNCP: mediana,
      desvioPNCP: arred((valor / mediana - 1) * 100, 1),
      fase: FASES[Math.min(4, Math.floor(rnd() * 5))],
      riscos: riscos,
      participantes: riscos.indexOf('fornecedor único') >= 0 ? 1 : inteiro(2, 14),
      prazoEditalDias: riscos.indexOf('prazo curto de edital') >= 0 ? inteiro(3, 7) : inteiro(10, 35),
      linhaTempo: [
        { etapa: 'Documento de formalização da demanda', data: dataMais(abertura - 60) },
        { etapa: 'Estudo técnico preliminar', data: dataMais(abertura - 40) },
        { etapa: 'Publicação do edital', data: dataMais(abertura) },
        { etapa: 'Sessão de disputa', data: dataMais(abertura + 15) },
        { etapa: 'Homologação', data: dataMais(abertura + 35) }
      ]
    });
  }

  // ---------- contratos (40) ----------
  var PREF = ['Alfa', 'Prisma', 'Horizonte', 'Vértice', 'Atlas', 'Nova Era', 'Monte Verde', 'Brisa', 'Cobalto', 'Aurora', 'Pilar', 'Delta', 'Sigma', 'Rota', 'Lumen'];
  var SUF = ['Serviços Urbanos Ltda', 'Engenharia S.A.', 'Tecnologia Ltda', 'Distribuidora Ltda', 'Saúde e Insumos Ltda', 'Soluções Públicas Ltda', 'Construtora Ltda', 'Alimentos S.A.'];
  var FISCAIS = ['Ana Ribeiro', 'Carlos Menezes', 'Juliana Prado', 'Rafael Toledo', 'Patrícia Lemos', 'Marcos Aurélio Dias', 'Fernanda Quintela', 'Bruno Sasaki', 'Lúcia Fontes', 'Diego Arantes'];
  var GARANTIAS = ['Seguro-garantia', 'Caução em dinheiro', 'Fiança bancária', 'Sem garantia'];
  var contratos = [];
  for (i = 0; i < 40; i++) {
    var obc = OBJETOS[(i * 7) % OBJETOS.length];
    var vc = Math.round(entre(250000, 42000000) / 1000) * 1000;
    var dias = inteiro(-15, 420);
    if (i % 6 === 0) dias = inteiro(5, 58);
    var gar = escolha(GARANTIAS);
    contratos.push({
      numero: 'CT ' + pad(inteiro(1, 480), 3) + '/' + escolha(['2024', '2025', '2026']),
      fornecedor: escolha(PREF) + ' ' + escolha(SUF),
      objeto: obc[0],
      secretaria: obc[1],
      valor: vc,
      inicio: dataMais(dias - inteiro(365, 900)),
      fim: dataMais(dias),
      diasParaVencer: dias,
      pctAditivado: rnd() < 0.15 ? arred(entre(25.5, 34), 1) : arred(entre(0, 24), 1),
      garantia: gar,
      valorGarantia: gar === 'Sem garantia' ? 0 : Math.round(vc * escolha([0.02, 0.05, 0.05, 0.1])),
      fiscal: escolha(FISCAIS)
    });
  }

  // ---------- processos (25) ----------
  var TIPOS_PROC = [
    { tipo: 'Execução fiscal', orgao: 'Vara da Fazenda Pública de Barueri' },
    { tipo: 'Ação civil pública', orgao: 'Vara Cível de Barueri' },
    { tipo: 'Trabalhista', orgao: 'Vara do Trabalho de Barueri' },
    { tipo: 'TCE-SP', orgao: 'Tribunal de Contas do Estado de São Paulo' }
  ];
  var processos = [];
  for (i = 0; i < 25; i++) {
    var tp = TIPOS_PROC[i % 4];
    processos.push({
      numero: tp.tipo === 'TCE-SP' ? 'TC-' + pad(inteiro(1000, 29999), 6) + '.989.26' : pad(inteiro(1000000, 9999999), 7) + '-' + pad(inteiro(10, 99), 2) + '.2026.8.26.0068',
      tipo: tp.tipo,
      orgao: tp.orgao,
      assunto: escolha({
        'Execução fiscal': ['Cobrança de ISS', 'Cobrança de IPTU', 'Taxa de licença'],
        'Ação civil pública': ['Acessibilidade em prédios públicos', 'Saneamento em área de risco', 'Vagas em creche'],
        'Trabalhista': ['Horas extras de terceirizado', 'Responsabilidade subsidiária', 'Adicional de insalubridade'],
        'TCE-SP': ['Contas anuais 2025', 'Representação contra edital', 'Acompanhamento de contrato']
      }[tp.tipo]),
      polo: tp.tipo === 'Execução fiscal' ? 'Ativo' : 'Passivo',
      valorRisco: Math.round(entre(40000, 12000000) / 100) * 100,
      prazo: dataMais(inteiro(1, 75)),
      probabilidade: escolha(['remota', 'possível', 'provável']),
      responsavel: escolha(['Dra. Helena Couto', 'Dr. Paulo Nogueira', 'Dra. Simone Vidal', 'Dr. Ricardo Amaral'])
    });
  }

  // ---------- imóveis para cobrança inteligente de IPTU (300) ----------
  var imoveis = [];
  for (i = 0; i < 300; i++) {
    var bi = escolha(BAIRROS);
    var alto = bi.nome === 'Alphaville';
    var vv = Math.round(entre(alto ? 900000 : 160000, alto ? 4800000 : 980000) / 100) * 100;
    var score = inteiro(3, 98);
    var temDebito = rnd() < 0.78;
    var debito = temDebito ? Math.round(vv * entre(0.002, 0.03) * inteiro(1, 5)) : 0;
    var canal;
    if (!temDebito) canal = 'Pix por WhatsApp';
    else if (score >= 75) canal = 'Pix por WhatsApp';
    else if (score >= 58) canal = escolha(['E-mail', 'SMS']);
    else if (score >= 35) canal = 'Negociação';
    else canal = debito > 15000 ? 'Protesto' : 'Negociação';
    var div = rnd() < 0.08;
    var areaCad = inteiro(48, alto ? 520 : 240);
    imoveis.push({
      inscricao: pad(inteiro(10, 99), 2) + '.' + pad(inteiro(100, 999), 3) + '.' + pad(inteiro(1, 999), 3) + '.' + pad(inteiro(1, 9999), 4),
      bairro: bi.nome,
      valorVenal: vv,
      debito: debito,
      anosAtraso: temDebito ? inteiro(1, 5) : 0,
      score: score,
      canal: canal,
      divergencia: div,
      areaCadastrada: areaCad,
      areaDetectada: div ? Math.round(areaCad * entre(1.18, 1.85)) : areaCad
    });
  }

  // ---------- malha fina do ISS ----------
  var ATIV = ['Tecnologia da informação', 'Consultoria empresarial', 'Logística e armazenagem', 'Serviços de engenharia', 'Publicidade', 'Saúde suplementar', 'Call center', 'Intermediação financeira'];
  var malhaISS = [];
  for (i = 0; i < 12; i++) {
    var fat = arred(entre(-48, -12), 1);
    var notas = arred(entre(-4, 22), 1);
    malhaISS.push({
      empresa: escolha(PREF) + ' ' + escolha(['Digital', 'Partners', 'Group', 'Serviços', 'Consulting', 'Log']) + ' Ltda',
      cnpj: pad(inteiro(10, 99), 2) + '.***.***/0001-' + pad(inteiro(10, 99), 2),
      atividade: escolha(ATIV),
      variacaoFaturamento: fat,
      variacaoNotas: notas,
      issPotencial: Math.round(entre(120000, 3800000) / 100) * 100,
      indicioScore: inteiro(62, 97)
    });
  }
  malhaISS.sort(function (a, b) { return b.indicioScore - a.indicioScore; });

  // ---------- arrecadação 2026 (mês a mês, simulado) ----------
  var meses = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov'];
  var arrecadacao2026 = meses.map(function (mes, k) {
    return { mes: mes, valor: Math.round((262 + k * 2.1 + entre(-14, 18)) * 1e6) };
  });

  // ---------- LOA por função (2 reais + complemento simulado) ----------
  var funcoes = [
    { nome: 'Educação', valor: 1720000000, real: false },
    { nome: 'Saúde', valor: 1650000000, real: false },
    { nome: 'Administração e previdência', valor: 820000000, real: false },
    { nome: 'Obras e mobilidade', valor: 690000000, real: false },
    { nome: 'Serviços Municipais', valor: reais.dotacoes2026.servicosMunicipais, real: true },
    { nome: 'Assistência social', valor: 310000000, real: false },
    { nome: 'Segurança', valor: 280000000, real: false },
    { nome: 'Ensino Profissional', valor: reais.dotacoes2026.ensinoProfissional, real: true }
  ];
  var somaF = funcoes.reduce(function (a, f) { return a + f.valor; }, 0);
  funcoes.push({ nome: 'Demais funções', valor: reais.orcamento2026.valor - somaF, real: false });

  // ---------- indicadores (Connected Smart Cities e ODS) ----------
  var eixos = ['Mobilidade', 'Urbanismo', 'Meio ambiente', 'Energia', 'Tecnologia e inovação', 'Economia', 'Educação', 'Saúde', 'Segurança', 'Empreendedorismo', 'Governança'];
  var indicadoresCSC = eixos.map(function (e) {
    var a24 = arred(entre(28, 48), 1);
    var a25 = arred(a24 + entre(-1.5, 5.5), 1);
    return { eixo: e, nota2024: a24, nota2025: a25, meta2026: arred(a25 + entre(2, 6), 1) };
  });
  var ods = [
    { num: 3, nome: 'Saúde e bem-estar', indicador: 'Cobertura da atenção básica', valor: 84, meta: 90, unidade: '%' },
    { num: 4, nome: 'Educação de qualidade', indicador: 'Escolas com internet de alta velocidade', valor: 100, meta: 100, unidade: '%' },
    { num: 6, nome: 'Água potável e saneamento', indicador: 'Domicílios com esgoto tratado', valor: 91, meta: 98, unidade: '%' },
    { num: 9, nome: 'Indústria, inovação e infraestrutura', indicador: 'Serviços públicos 100% digitais', valor: 72, meta: 90, unidade: '%' },
    { num: 11, nome: 'Cidades sustentáveis', indicador: 'Pedidos de zeladoria no SLA', valor: 87, meta: 95, unidade: '%' },
    { num: 16, nome: 'Paz, justiça e instituições', indicador: 'Licitações com análise de risco', valor: 64, meta: 100, unidade: '%' }
  ];

  // ---------- atendimento ao cidadão ----------
  var atendimento = {
    categorias: [
      { nome: 'Buraco na via', abertos: 142, slaHoras: 72, noPrazo: 81, satisfacao: 4.1 },
      { nome: 'Iluminação pública', abertos: 96, slaHoras: 48, noPrazo: 90, satisfacao: 4.4 },
      { nome: 'Poda de árvore', abertos: 74, slaHoras: 120, noPrazo: 76, satisfacao: 3.9 },
      { nome: 'Entulho e descarte', abertos: 58, slaHoras: 72, noPrazo: 88, satisfacao: 4.2 },
      { nome: 'Falta de medicamento', abertos: 31, slaHoras: 24, noPrazo: 79, satisfacao: 3.7 },
      { nome: 'Vaga em creche', abertos: 47, slaHoras: 240, noPrazo: 70, satisfacao: 3.6 }
    ],
    secretarias: [
      { nome: 'Serviços Municipais', resolvidos: 1840, noPrazo: 89, satisfacao: 4.4 },
      { nome: 'Inovação e Tecnologia', resolvidos: 610, noPrazo: 95, satisfacao: 4.7 },
      { nome: 'Saúde', resolvidos: 1320, noPrazo: 82, satisfacao: 4.0 },
      { nome: 'Educação', resolvidos: 980, noPrazo: 78, satisfacao: 3.9 },
      { nome: 'Mobilidade Urbana', resolvidos: 720, noPrazo: 84, satisfacao: 4.1 },
      { nome: 'Obras', resolvidos: 530, noPrazo: 71, satisfacao: 3.7 },
      { nome: 'Meio Ambiente', resolvidos: 410, noPrazo: 86, satisfacao: 4.2 }
    ],
    mensal: [
      { mes: 'jun', recebidos: 3920, resolvidos: 3710 }, { mes: 'jul', recebidos: 4110, resolvidos: 3980 },
      { mes: 'ago', recebidos: 4380, resolvidos: 4150 }, { mes: 'set', recebidos: 4250, resolvidos: 4210 },
      { mes: 'out', recebidos: 4560, resolvidos: 4390 }, { mes: 'nov', recebidos: 4710, resolvidos: 4620 }
    ],
    canais: [{ nome: 'App Barueri Digital', pct: 58 }, { nome: 'WhatsApp', pct: 21 }, { nome: 'Telefone 156', pct: 13 }, { nome: 'Presencial', pct: 8 }]
  };

  // ---------- pedidos abertos (para mapa de calor) ----------
  var CATS = ['Buraco na via', 'Iluminação pública', 'Poda de árvore', 'Entulho e descarte'];
  var pedidosAbertos = [];
  for (i = 0; i < 120; i++) { var pp = pontoQualquer(); pedidosAbertos.push({ categoria: escolha(CATS), bairro: pp.bairro, lat: pp.lat, lng: pp.lng }); }

  // ---------- morador (perfil fictício) ----------
  var morador = {
    nome: 'Mariana Souza',
    cpf: '***.482.917-**',
    endereco: 'Rua das Palmeiras, 214, Jardim Belval',
    bairro: 'Jardim Belval',
    lat: -23.5228, lng: -46.8652,
    imovel: { inscricao: '24.105.033.0187', areaTerreno: 250, areaConstruida: 142, valorVenal: 486300, iptu2027: 2184.60, parcelas: 10, descontoCotaUnica: 0.1, vencimentoCotaUnica: '2027-02-10', diasParaVencer: 9 },
    historico: [
      { ano: 2026, valor: 2061.20, situacao: 'Pago (cota única)' },
      { ano: 2025, valor: 1958.40, situacao: 'Pago (cota única)' },
      { ano: 2024, valor: 1874.90, situacao: 'Pago em 10 parcelas' },
      { ano: 2023, valor: 1790.10, situacao: 'Pago em 10 parcelas' }
    ],
    pedidos: [
      { protocolo: '156-2026-084512', categoria: 'Iluminação pública', local: 'Rua das Palmeiras, 230', aberto: '2026-11-28', slaHoras: 48, status: 'Concluído', etapa: 4 },
      { protocolo: '156-2026-086931', categoria: 'Buraco na via', local: 'Av. Henriqueta Mendes Guerra, 1.100', aberto: '2026-12-01', slaHoras: 72, status: 'Em execução', etapa: 3 },
      { protocolo: '156-2026-087402', categoria: 'Poda de árvore', local: 'Praça Jardim Belval', aberto: '2026-12-02', slaHoras: 120, status: 'Em análise', etapa: 2 }
    ],
    consulta: { especialidade: 'Clínico geral', profissional: 'Dr. Henrique Lacerda', ubs: 'UBS Jardim Belval', data: '2026-12-07', hora: '09:20' },
    receitas: [
      { medicamento: 'Losartana 50 mg', posologia: '1 comprimido ao dia', validade: '2027-03-15' },
      { medicamento: 'Vitamina D 7.000 UI', posologia: '1 cápsula por semana', validade: '2027-01-20' }
    ],
    vacinas: [
      { nome: 'Influenza 2026', data: '2026-05-12', status: 'Aplicada' },
      { nome: 'Covid-19 (reforço)', data: '2026-03-02', status: 'Aplicada' },
      { nome: 'dT (difteria e tétano)', data: '2027-01-15', status: 'Próxima dose' }
    ],
    medicamentos: [
      { nome: 'Losartana 50 mg', disponivel: true, unidade: 'Farmácia Municipal Centro' },
      { nome: 'Metformina 850 mg', disponivel: true, unidade: 'UBS Jardim Belval' },
      { nome: 'Insulina NPH', disponivel: false, unidade: 'Previsão: 10/12' },
      { nome: 'Omeprazol 20 mg', disponivel: true, unidade: 'Farmácia Municipal Centro' }
    ],
    filho: {
      nome: 'Lucas Souza', escola: 'EMEF Jardim Belval 01', serie: '5º ano B', frequencia: 96.4,
      boletim: [{ materia: 'Português', nota: 8.5 }, { materia: 'Matemática', nota: 7.8 }, { materia: 'Ciências', nota: 9.1 }, { materia: 'História', nota: 8.0 }, { materia: 'Inglês', nota: 8.7 }],
      onibus: { linha: 'Escolar 14', placa: 'BRU-2A14', previsao: 6, rota: [[-23.5300, -46.8700], [-23.5265, -46.8680], [-23.5240, -46.8660], [-23.5228, -46.8652]] }
    },
    multas: [{ auto: 'ZA-2026-11873', descricao: 'Zona Azul sem ativação', valor: 130.16, data: '2026-10-22', situacao: 'Em recurso' }],
    creche: { crianca: 'Helena Souza', posicaoFila: 12, unidade: 'EMEI Jardim Belval 02', previsao: 'fev/2027' }
  };

  // =====================================================================
  // Dados dos módulos de retorno, drones, demandas e agilidade.
  // Usam um SEGUNDO gerador (outra semente) para não alterar a sequência
  // de tudo o que foi gerado acima: contagens antigas seguem idênticas.
  // =====================================================================
  var rnd2 = mulberry32(20261203);
  function entre2(a, b) { return a + rnd2() * (b - a); }
  function inteiro2(a, b) { return Math.floor(entre2(a, b + 1)); }
  function escolha2(lista) { return lista[Math.floor(rnd2() * lista.length)]; }
  function ponderado2(lista) { var tot = lista.reduce(function (s, x) { return s + x.peso; }, 0), r = rnd2() * tot, s = 0; for (var k = 0; k < lista.length; k++) { s += lista[k].peso; if (r < s) return lista[k]; } return lista[lista.length - 1]; }
  function pontoEm2(bairro, raio) {
    var r = raio || 0.006;
    return {
      lat: arred(clamp(bairro.lat + entre2(-r, r), LIM.latMin, LIM.latMax), 5),
      lng: arred(clamp(bairro.lng + entre2(-r, r), LIM.lngMin, LIM.lngMax), 5)
    };
  }
  function inscricao2() { return pad(inteiro2(10, 99), 2) + '.' + pad(inteiro2(100, 999), 3) + '.' + pad(inteiro2(1, 999), 3) + '.' + pad(inteiro2(1, 9999), 4); }

  // ---------- investimento e retorno (cálculo a confirmar, R$ milhões por ano) ----------
  var retorno = {
    cenarios: {
      conservador: { nome: 'Conservador', investimento: [21.5, 15.0, 9.0, 9.0, 9.0], retorno: [12.0, 28.9, 48.1, 48.1, 48.1], equilibrio: 'mês 21' },
      meta: { nome: 'Meta', investimento: [13.3, 9.2, 6.0, 6.0, 6.0], retorno: [25.6, 61.4, 102.4, 102.4, 102.4], equilibrio: 'dentro do 1º ano' }
    },
    alavancas: [
      { nome: 'IPTU com base atualizada por drone', conservador: 7.3, meta: 16.8 },
      { nome: 'Malha fina do ISS', conservador: 13.1, meta: 26.2 },
      { nome: 'Dívida ativa com régua e Pix', conservador: 11.4, meta: 22.7 },
      { nome: 'Compras e contratos', conservador: 16.3, meta: 32.6 },
      { nome: 'ITBI com valor de referência', conservador: 0, meta: 4.1 }
    ],
    rampa: [25, 60, 100, 100, 100]
  };

  // ---------- drones 24h: 7 bases automáticas com raio de 2 km ----------
  var basesDrone = [
    { id: 'DR-01', nome: 'Base Centro', bairro: 'Centro', lat: -23.5110, lng: -46.8770, status: 'pronta' },
    { id: 'DR-02', nome: 'Base Alphaville', bairro: 'Alphaville', lat: -23.4990, lng: -46.8500, status: 'em voo' },
    { id: 'DR-03', nome: 'Base Aldeia', bairro: 'Aldeia de Barueri', lat: -23.4860, lng: -46.9060, status: 'pronta' },
    { id: 'DR-04', nome: 'Base Jardim Belval', bairro: 'Jardim Belval', lat: -23.5240, lng: -46.8650, status: 'recarregando' },
    { id: 'DR-05', nome: 'Base Engenho Novo', bairro: 'Vila Engenho Novo', lat: -23.5180, lng: -46.9150, status: 'pronta' },
    { id: 'DR-06', nome: 'Base Jardim Silveira e Tupanci', bairro: 'Jardim Silveira', lat: -23.5320, lng: -46.8930, status: 'em voo' },
    { id: 'DR-07', nome: 'Base Parque Viana', bairro: 'Parque Viana', lat: -23.5330, lng: -46.8560, status: 'pronta' }
  ];
  basesDrone.forEach(function (b) { b.raioKm = 2; b.voosHoje = inteiro2(4, 9); b.bateria = inteiro2(62, 100); });
  var ORIGENS_DRONE = ['Câmera Smart Barueri com IA', 'Chamada da GCM', 'Defesa Civil', 'Alagamento', 'Incêndio', 'Acidente de trânsito', 'Descarte irregular de entulho', 'Evento'];
  var missoesDrone = [];
  for (i = 0; i < 8; i++) {
    var bm = escolha2(BAIRROS);
    var perto = basesDrone.slice().sort(function (a, b) { return (Math.abs(a.lat - bm.lat) + Math.abs(a.lng - bm.lng)) - (Math.abs(b.lat - bm.lat) + Math.abs(b.lng - bm.lng)); })[0];
    missoesDrone.push({
      origem: escolha2(ORIGENS_DRONE),
      base: perto.nome,
      bairro: bm.nome,
      chegadaSeg: inteiro2(90, 210),
      status: rnd2() < 0.32 ? 'resolvida sem viatura' : 'equipe acionada',
      hora: pad(7 + Math.floor(i * 1.3), 2) + ':' + pad(inteiro2(0, 59), 2)
    });
  }
  missoesDrone.reverse();
  var drones = {
    bases: basesDrone,
    missoes: missoesDrone,
    missoesHoje: inteiro2(38, 52),
    horasVooMes: inteiro2(380, 460),
    tempoMedioSeg: inteiro2(126, 142),
    pctSemViatura: inteiro2(27, 33)
  };

  // ---------- mapeamento aéreo para tributos (60 imóveis com divergência) ----------
  var TIPOS_DIV = ['Ampliação não declarada', 'Nova edificação', 'Piscina', 'Mudança de uso para comércio', 'Cobertura ou edícula'];
  var STATUS_DIV = [{ nome: 'em análise', peso: 55 }, { nome: 'notificado', peso: 30 }, { nome: 'regularizado', peso: 15 }];
  var imoveisDivergentes = [];
  for (i = 0; i < 60; i++) {
    var bd = escolha2(BAIRROS);
    var altoD = bd.nome === 'Alphaville';
    var tipoD = TIPOS_DIV[i % TIPOS_DIV.length];
    var taxa = altoD ? entre2(14, 22) : entre2(5, 10);
    var cad, med, atual, revisado;
    if (tipoD === 'Nova edificação') { cad = inteiro2(18, 45); med = inteiro2(140, altoD ? 520 : 320); }
    else if (tipoD === 'Ampliação não declarada') { cad = inteiro2(60, altoD ? 420 : 220); med = Math.round(cad * entre2(1.2, 1.8)); }
    else if (tipoD === 'Mudança de uso para comércio') { cad = inteiro2(70, 260); med = Math.round(cad * entre2(1.0, 1.12)); }
    else { cad = inteiro2(70, altoD ? 450 : 240); med = cad + inteiro2(18, 60); }
    atual = Math.round(cad * taxa);
    revisado = tipoD === 'Mudança de uso para comércio' ? Math.round(atual * entre2(1.6, 2.0)) : Math.round(med * taxa);
    var pd = pontoEm2(bd, 0.007);
    imoveisDivergentes.push({
      inscricao: inscricao2(),
      bairro: bd.nome,
      lat: pd.lat, lng: pd.lng,
      tipo: tipoD,
      areaCadastrada: cad,
      areaMedida: med,
      difPct: arred((med / cad - 1) * 100, 1),
      iptuAtual: atual,
      iptuRevisado: revisado,
      status: ponderado2(STATUS_DIV).nome
    });
  }
  var sobrevoadosPct = 71;
  var imoveisSobrevoados = Math.round(reais.iptu2026.imoveis * sobrevoadosPct / 100);
  var mapeamento = {
    sobrevoadosPct: sobrevoadosPct,
    imoveisSobrevoados: imoveisSobrevoados,
    divergencias: Math.round(imoveisSobrevoados * entre2(0.058, 0.064)),
    iptuAdicionalAno: { conservador: 7300000, meta: 16800000 },
    imoveis: imoveisDivergentes
  };

  // ---------- mapa de demandas: todos os canais unificados (30 dias) ----------
  var TEMAS_D = [
    { tema: 'Agenda de consulta', icone: 'calendario', peso: 14 },
    { tema: 'Atendimento médico', icone: 'coracao', peso: 8 },
    { tema: 'Demora no atendimento', icone: 'relogio', peso: 6 },
    { tema: 'Perturbação do sossego', icone: 'megafone', peso: 6 },
    { tema: 'Buraco na via', icone: 'obra', peso: 9 },
    { tema: 'Iluminação pública', icone: 'lampada', peso: 6 },
    { tema: 'Limpeza urbana', icone: 'lixo', peso: 6 },
    { tema: 'Poda de árvore', icone: 'arvore', peso: 5 },
    { tema: 'Trânsito', icone: 'carro', peso: 5 },
    { tema: 'Fiscalização', icone: 'busca', peso: 5 },
    { tema: 'Descarte irregular de entulho', icone: 'lixo', peso: 4 },
    { tema: 'Alagamento', icone: 'gota', peso: 2 }
  ];
  // temas que sobem na última semana (chuvas de dezembro)
  var ALTA_SEMANA = { 'Alagamento': 3, 'Poda de árvore': 1.8, 'Buraco na via': 1.4, 'Agenda de consulta': 0.8 };
  var CANAIS_D = [
    { canal: 'App do morador', peso: 30 }, { canal: '156', peso: 16 }, { canal: 'Ouvidoria', peso: 10 }, { canal: 'WhatsApp', peso: 18 },
    { canal: 'GCM', peso: 6 }, { canal: 'Saúde', peso: 10 }, { canal: 'Drones', peso: 4 }, { canal: 'Redes sociais', peso: 6 }
  ];
  var pesoBairro = BAIRROS.map(function (b) { return { bairro: b, peso: entre2(0.6, 1.8) }; });
  var demandas = [];
  for (i = 0; i < 960; i++) {
    var dias = inteiro2(0, 29);
    var td = ponderado2(TEMAS_D.map(function (t) { return { t: t, peso: t.peso * (dias < 7 && ALTA_SEMANA[t.tema] ? ALTA_SEMANA[t.tema] : 1) }; })).t;
    var bdm = ponderado2(pesoBairro).bairro;
    var resolvida = rnd2() < Math.min(0.92, 0.12 + dias * 0.06);
    var pdm = pontoEm2(bdm, 0.006);
    demandas.push({
      protocolo: 'BD-2026-' + pad(120000 + i * 7 + inteiro2(0, 6), 6),
      tema: td.tema,
      icone: td.icone,
      canal: ponderado2(CANAIS_D).canal,
      bairro: bdm.nome,
      lat: pdm.lat, lng: pdm.lng,
      diasAtras: dias,
      status: resolvida ? 'resolvida' : 'aberta',
      prazoDias: resolvida ? inteiro2(1, Math.max(1, Math.min(dias, 12))) : null,
      satisfacao: resolvida ? arred(entre2(3.1, 5), 1) : null
    });
  }

  // ---------- "Você pediu, a prefeitura fez": entregas dos últimos 90 dias por bairro ----------
  var RUAS = ['Rua das Acácias', 'Rua dos Ipês', 'Rua Bahia', 'Rua Minas Gerais', 'Rua Anhanguera', 'Rua Duque de Caxias', 'Av. Brasil', 'Rua São Paulo', 'Rua das Orquídeas', 'Rua dos Jasmins'];
  var MODELOS_ENTREGA = [
    { tema: 'Buraco na via', texto: function (r) { return 'Recapeamento da ' + r; } },
    { tema: 'Iluminação pública', texto: function (r) { return 'Troca de ' + inteiro2(8, 32) + ' luminárias por LED na ' + r; } },
    { tema: 'Poda de árvore', texto: function (r, b) { return 'Poda de ' + inteiro2(6, 24) + ' árvores na Praça ' + b; } },
    { tema: 'Limpeza urbana', texto: function (r, b) { return 'Mutirão de limpeza no bairro ' + b; } },
    { tema: 'Trânsito', texto: function (r) { return 'Nova faixa elevada de pedestres na ' + r; } },
    { tema: 'Alagamento', texto: function (r) { return 'Limpeza de ' + inteiro2(10, 40) + ' bocas de lobo na ' + r; } },
    { tema: 'Perturbação do sossego', texto: function (r, b) { return 'Ronda noturna da GCM na Praça ' + b; } },
    { tema: 'Agenda de consulta', texto: function (r, b) { return 'Mutirão de consultas na UBS ' + b; } }
  ];
  var entregas = [];
  BAIRROS.forEach(function (b) {
    var n = inteiro2(3, 5), usados = [];
    while (usados.length < n) {
      var me = escolha2(MODELOS_ENTREGA);
      if (usados.indexOf(me) >= 0) continue;
      usados.push(me);
      entregas.push({ bairro: b.nome, tema: me.tema, titulo: me.texto(escolha2(RUAS), b.nome), data: dataMais(-inteiro2(3, 88)), pedidos: inteiro2(4, 46) });
    }
  });
  entregas.sort(function (a, b) { return b.data.localeCompare(a.data); });

  // =====================================================================
  // Jurídico integrado, editais e central de avisos. TERCEIRO gerador
  // (outra semente): nada do que foi gerado acima muda.
  // =====================================================================
  var rnd3 = mulberry32(20261204);
  function entre3(a, b) { return a + rnd3() * (b - a); }
  function inteiro3(a, b) { return Math.floor(entre3(a, b + 1)); }
  function escolha3(lista) { return lista[Math.floor(rnd3() * lista.length)]; }
  var PROCURADORES = ['Dra. Helena Couto', 'Dr. Paulo Nogueira', 'Dra. Simone Vidal', 'Dr. Ricardo Amaral', 'Dra. Beatriz Lobo'];

  // ---------- jurídico: funil da cobrança (STF Tema 1.184 e Resolução CNJ 547/2024) ----------
  // a etapa 1 usa o estoque bruto real; a distribuição pelas etapas é simulada
  var funilCobranca = [
    { etapa: 'Inscrita em dívida ativa', icone: 'documento', qtd: 41380, valor: reais.dividaAtiva2025.bruto, regra: 'Crédito vencido e não pago, com CDA emitida' },
    { etapa: 'Aviso no app e no WhatsApp', icone: 'mensagem', qtd: 33910, valor: 214600000, regra: 'Tentativa de solução administrativa (CNJ 547, art. 2º)' },
    { etapa: 'Proposta de acordo com Pix', icone: 'pix', qtd: 12450, valor: 96800000, regra: 'Parcelamento com desconto no PPIPA, até 31/12/2026 (Lei 3.261/2026)' },
    { etapa: 'Protesto da CDA', icone: 'carimbo', qtd: 6120, valor: 71200000, regra: 'Protesto antes de ajuizar (CNJ 547, art. 3º)' },
    { etapa: 'Execução seletiva', icone: 'martelo', qtd: 1180, valor: 58400000, regra: 'Só créditos com chance real de recuperação (STF Tema 1.184)' }
  ];
  var extincao = [];
  for (i = 0; i < 24; i++) {
    var citado = rnd3() < 0.4;
    var valorAj = Math.round(entre3(380, 9800) * 100) / 100;
    var mesesParado = inteiro3(13, 58);
    var acao = valorAj < 1500 ? 'desistir' : (citado ? 'propor acordo' : 'protestar');
    extincao.push({
      numero: pad(inteiro3(1000000, 9999999), 7) + '-' + pad(inteiro3(10, 99), 2) + '.' + escolha3(['2018', '2019', '2020', '2021', '2022']) + '.8.26.0068',
      tributo: escolha3(['IPTU', 'IPTU', 'ISS', 'Taxa de licença', 'Multa administrativa']),
      valorAjuizamento: valorAj,
      motivo: citado ? 'citado, sem bens penhoráveis' : 'sem citação',
      mesesParado: mesesParado,
      acao: acao,
      procurador: escolha3(PROCURADORES)
    });
  }
  var intimacoes = [
    { processo: '1004872-31.2026.8.26.0068', assunto: 'Embargos à execução fiscal de ISS', dias: 2, valor: 1840000 },
    { processo: '1011935-08.2025.8.26.0068', assunto: 'Ação civil pública: vagas em creche', dias: 4, valor: 0 },
    { processo: '0003318-77.2024.5.02.0201', assunto: 'Reclamação trabalhista de terceirizado', dias: 6, valor: 212500 },
    { processo: '1020417-62.2026.8.26.0068', assunto: 'Mandado de segurança contra edital de pregão', dias: 9, valor: 4300000 },
    { processo: '1008801-15.2026.8.26.0068', assunto: 'Repetição de indébito de ITBI', dias: 12, valor: 386000 },
    { processo: '1015520-90.2025.8.26.0068', assunto: 'Indenização por queda em calçada', dias: 15, valor: 95000 }
  ];
  intimacoes.forEach(function (x) { x.prazo = dataMais(x.dias); x.procurador = escolha3(PROCURADORES); });
  var apontamentosTCE = [
    { processo: 'TC-014827.989.26', assunto: 'Contas anuais 2025: ressalva sobre provisão da dívida ativa', prazo: dataMais(8), origem: 'TCE-SP' },
    { processo: 'Audesp, balancete de novembro', assunto: 'Envio do balancete contábil mensal', prazo: dataMais(12), origem: 'Audesp' },
    { processo: 'TC-021903.989.26', assunto: 'Representação contra edital de transporte escolar', prazo: dataMais(5), origem: 'TCE-SP' },
    { processo: 'Audesp, fase IV', assunto: 'Atualização de contratos e execução contratual', prazo: dataMais(19), origem: 'Audesp' }
  ];
  var normas = [
    { fonte: 'DOU', data: dataMais(-1), titulo: 'Ato do Comitê Gestor do IBS sobre a transição do ISS (LC 214/2025)', resumo: 'Define cronograma e leiaute para os municípios enviarem dados do ISS ao Comitê Gestor do IBS.', secretaria: 'Fazenda' },
    { fonte: 'DOU', data: dataMais(-2), titulo: 'Portaria do Ministério das Cidades sobre PPPs de iluminação pública', resumo: 'Detalha documentos para entrar na fila de estruturação com apoio do FEP Caixa.', secretaria: 'Serviços Municipais' },
    { fonte: 'DOE-SP', data: dataMais(-1), titulo: 'Deliberação do TCE-SP sobre envio de dados ao Audesp em 2027', resumo: 'Muda prazos de envio de contratos e de atos de pessoal a partir de janeiro.', secretaria: 'Administração' },
    { fonte: 'DOE-SP', data: dataMais(-3), titulo: 'Resolução estadual da Defesa Civil sobre o plano de chuvas de verão', resumo: 'Municípios devem atualizar o plano de contingência e o cadastro de áreas de risco.', secretaria: 'Defesa Civil' },
    { fonte: 'Jornal Oficial de Barueri', data: dataMais(-1), titulo: 'Decreto municipal sobre teletrabalho de servidores', resumo: 'Fixa regras de metas e de controle de jornada no trabalho remoto.', secretaria: 'Administração' },
    { fonte: 'SAPL da Câmara', data: dataMais(-2), titulo: 'Projeto de lei sobre calçadas acessíveis', resumo: 'Proprietário notificado terá 90 dias para adequar a calçada; segue para segunda votação.', secretaria: 'Obras' }
  ];

  // ---------- editais: oportunidades simuladas, PCA e prazos legais ----------
  var editais = [
    { titulo: 'Equipamentos para UBS e atenção especializada', orgao: 'Ministério da Saúde', area: 'Saúde', valor: 3200000, prazo: dataMais(26), aderencia: 88, status: 'em preparação', responsavel: 'Secretaria de Saúde' },
    { titulo: 'Ônibus escolar e mobiliário pelo PAR', orgao: 'FNDE', area: 'Educação', valor: 4800000, prazo: dataMais(41), aderencia: 76, status: 'triagem', responsavel: 'Secretaria de Educação' },
    { titulo: 'Inovação aberta em serviços públicos digitais', orgao: 'Finep', area: 'Inovação', valor: 2500000, prazo: dataMais(18), aderencia: 92, status: 'proposta enviada', responsavel: 'Inovação e Tecnologia' },
    { titulo: 'Financiamento para iluminação LED e eficiência energética', orgao: 'Desenvolve SP', area: 'Cidades inteligentes', valor: 12000000, prazo: dataMais(60), aderencia: 81, status: 'triagem', responsavel: 'Fazenda' },
    { titulo: 'Emenda parlamentar para custeio da atenção básica', orgao: 'Emenda parlamentar federal', area: 'Saúde', valor: 1500000, prazo: dataMais(9), aderencia: 70, status: 'aguardando indicação', responsavel: 'Gabinete' },
    { titulo: 'Corredores de ônibus e terminais', orgao: 'Ministério das Cidades', area: 'Mobilidade', valor: 18000000, prazo: dataMais(52), aderencia: 64, status: 'triagem', responsavel: 'Mobilidade Urbana' }
  ];
  var MESES_PCA = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
  var pca = MESES_PCA.map(function (mes) { return { mes: mes, itens: inteiro3(6, 24), valor: Math.round(entre3(8, 64)) * 1e6 }; });
  var prazosLegais = [
    { obrigacao: 'RREO 6º bimestre 2026', sistema: 'Siconfi', prazo: '2027-01-30', status: 'ok', detalhe: 'Relatório Resumido da Execução Orçamentária' },
    { obrigacao: 'RGF 3º quadrimestre 2026', sistema: 'Siconfi', prazo: '2027-01-30', status: 'ok', detalhe: 'Relatório de Gestão Fiscal' },
    { obrigacao: 'DCA 2026', sistema: 'Siconfi', prazo: '2027-04-30', status: 'ok', detalhe: 'Declaração de Contas Anuais' },
    { obrigacao: 'Balancete de novembro', sistema: 'Audesp', prazo: dataMais(12), status: 'alerta', detalhe: 'Prestação de contas mensal ao TCE-SP' },
    { obrigacao: 'SIOPS 6º bimestre 2026', sistema: 'SIOPS', prazo: '2027-01-30', status: 'ok', detalhe: 'Aplicação mínima em saúde' },
    { obrigacao: 'SIOPE 6º bimestre 2026', sistema: 'SIOPE', prazo: '2027-01-30', status: 'alerta', detalhe: 'Aplicação mínima em educação; 2 escolas sem dado de despesa' },
    { obrigacao: 'Certidão de regularidade do FGTS', sistema: 'CAUC', prazo: dataMais(6), status: 'critico', detalhe: 'Vence antes da assinatura de convênio previsto' }
  ];

  // ---------- central de avisos ----------
  var TEMAS_AVISO = [
    { tema: 'Defesa Civil', icone: 'chuva', optin: 1, divulgacao: false },
    { tema: 'Trânsito', icone: 'carro', optin: 0.72, divulgacao: false },
    { tema: 'Tributos', icone: 'moeda', optin: 0.64, divulgacao: false },
    { tema: 'Saúde', icone: 'coracao', optin: 0.81, divulgacao: false },
    { tema: 'Educação', icone: 'escola', optin: 0.46, divulgacao: false },
    { tema: 'Obras no bairro', icone: 'obra', optin: 0.69, divulgacao: true },
    { tema: 'Oportunidades', icone: 'maleta', optin: 0.38, divulgacao: false },
    { tema: 'Participação', icone: 'usuarios', optin: 0.33, divulgacao: true },
    { tema: 'Atos oficiais', icone: 'documento', optin: 0.29, divulgacao: false }
  ];
  var cadastrados = BAIRROS.map(function (b) { return { bairro: b.nome, moradores: Math.round(entre3(4200, 14800) / 10) * 10 }; });
  var historicoAvisos = [
    { quando: '03/12 13:40', tema: 'Defesa Civil', titulo: 'Chuva forte com risco perto do Rio Tietê', bairros: 'Centro, Jardim Silveira, Aldeia de Barueri', canais: 'app, WhatsApp, SMS', enviados: 29390, entregues: 98.6, lidos: 71.2 },
    { quando: '03/12 07:15', tema: 'Trânsito', titulo: 'Faixa interditada na Av. Henriqueta Mendes Guerra', bairros: 'Jardim Belval, Centro', canais: 'app, WhatsApp', enviados: 15930, entregues: 99.1, lidos: 54.8 },
    { quando: '02/12 18:00', tema: 'Tributos', titulo: 'PPIPA termina em 31/12', bairros: 'Todos os bairros', canais: 'app, e-mail', enviados: 96410, entregues: 97.4, lidos: 38.5 },
    { quando: '02/12 10:30', tema: 'Obras no bairro', titulo: 'Recapeamento na Rua das Palmeiras', bairros: 'Jardim Belval', canais: 'app', enviados: 6220, entregues: 99.5, lidos: 62.1 },
    { quando: '01/12 16:45', tema: 'Educação', titulo: 'Intenção de matrícula on-line até 12/12', bairros: 'Todos os bairros', canais: 'app, WhatsApp, e-mail', enviados: 38760, entregues: 98.2, lidos: 57.3 },
    { quando: '01/12 09:00', tema: 'Oportunidades', titulo: '214 vagas novas no Emprega+', bairros: 'Todos os bairros', canais: 'app, WhatsApp', enviados: 29840, entregues: 98.9, lidos: 44.6 },
    { quando: '30/11 11:20', tema: 'Saúde', titulo: 'Vacinação contra influenza no sábado', bairros: 'Parque Viana, Jardim Mutinga', canais: 'app, SMS', enviados: 9870, entregues: 96.8, lidos: 49.9 }
  ];

  // ---------- avisos do morador (Jardim Belval) ----------
  var avisosMorador = [
    { id: 1, tema: 'Defesa Civil', titulo: 'Alerta de chuva forte', texto: 'Chuva forte entre 15h e 21h, com risco de alagamento nas áreas baixas perto do Rio Tietê. Evite atravessar ruas alagadas. Emergência: 199.', bairro: 'Região do Rio Tietê', hora: 'hoje, 13:40', urgente: true },
    { id: 2, tema: 'Trânsito', titulo: 'Faixa interditada', texto: 'Faixa da direita da Av. Henriqueta Mendes Guerra fechada até 18h para obra de drenagem. Use a Estrada dos Romeiros.', bairro: 'Jardim Belval', hora: 'hoje, 07:15' },
    { id: 3, tema: 'Tributos', titulo: 'IPTU: o PPIPA termina em 31/12', texto: 'Regularize débitos com desconto de juros e multa até 31/12/2026 (Lei 3.261/2026). Pague com Pix aqui no app, sem guia.', bairro: 'Toda a cidade', hora: 'ontem, 18:00' },
    { id: 4, tema: 'Saúde', titulo: 'Lembrete de consulta', texto: 'Clínico geral com Dr. Henrique Lacerda na segunda, 07/12, às 09:20, na UBS Jardim Belval. Leve documento com foto.', bairro: 'UBS Jardim Belval', hora: 'ontem, 09:00' },
    { id: 5, tema: 'Educação', titulo: 'Prazo da intenção de matrícula', texto: 'A intenção de matrícula on-line para 2027 vai até 12/12. Faça pelo App Pais e Alunos ou pela tela Educação.', bairro: 'Toda a cidade', hora: '01/12, 16:45' },
    { id: 6, tema: 'Obras no bairro', titulo: 'Recapeamento na sua rua amanhã', texto: 'Rua das Palmeiras recebe asfalto novo amanhã, das 7h às 17h. Deixe o carro fora da rua até as 7h.', bairro: 'Jardim Belval', hora: '02/12, 10:30' },
    { id: 7, tema: 'Obras no bairro', titulo: 'Você pediu, a prefeitura fez', texto: 'Seu pedido 156-2026-084512 foi concluído: lâmpadas trocadas por LED na Rua das Palmeiras, 230.', bairro: 'Jardim Belval', hora: '30/11, 15:10', foto: true },
    { id: 8, tema: 'Oportunidades', titulo: 'Vaga no Emprega+ para o seu perfil', texto: 'Assistente administrativo em Alphaville, 44h semanais, salário de R$ 2.450. Candidate-se pelo app.', bairro: 'Alphaville', hora: '30/11, 09:00' },
    { id: 9, tema: 'Participação', titulo: 'Audiência pública da LDO 2028', texto: 'Diga onde investir: consulta on-line aberta e audiência pública em 25/02/2027, às 18h, na Câmara Municipal.', bairro: 'Toda a cidade', hora: '29/11, 12:00' },
    { id: 10, tema: 'Atos oficiais', titulo: 'Lei nova no Jornal Oficial, em linguagem simples', texto: 'Publicada lei sobre calçadas: quem for notificado terá 90 dias para consertar a calçada em frente ao imóvel.', bairro: 'Toda a cidade', hora: '28/11, 08:30' }
  ];

  // ---------- oportunidades para o morador e para empresas ----------
  var oportunidades = {
    vagas: [
      { titulo: 'Assistente administrativo', local: 'Alphaville', detalhe: '44h semanais · R$ 2.450', perfil: true },
      { titulo: 'Operador de logística', local: 'Jardim Belval', detalhe: 'Turno da manhã · R$ 2.180', perfil: true },
      { titulo: 'Recepcionista bilíngue', local: 'Alphaville', detalhe: 'Inglês intermediário · R$ 2.900', perfil: false },
      { titulo: 'Auxiliar de cozinha', local: 'Centro', detalhe: 'Escala 6x1 · R$ 1.980', perfil: false }
    ],
    concursos: [
      { titulo: 'Processo seletivo: professor de educação básica', orgao: 'Secretaria de Educação', detalhe: 'Inscrições até 15/12' },
      { titulo: 'Concurso: agente de trânsito', orgao: 'Mobilidade Urbana', detalhe: 'Edital previsto para fev/2027' },
      { titulo: 'Estágio na prefeitura', orgao: 'Administração', detalhe: 'Inscrições até 20/12' }
    ],
    cursos: [
      { titulo: 'Excel do básico ao avançado', detalhe: 'EAD · 40h · certificado' },
      { titulo: 'Atendimento ao cliente', detalhe: 'EAD · 20h · certificado' },
      { titulo: 'Programação para iniciantes', detalhe: 'EAD · 60h · certificado' }
    ],
    cultura: [
      { titulo: 'Chamamento de oficinas culturais nos bairros', detalhe: 'Inscrições até 18/12 · prêmio de R$ 8 mil' },
      { titulo: 'Feira de artesanato de verão', detalhe: 'Inscrições até 10/12 · 60 barracas' }
    ],
    licitacoes: [
      { numero: 'PE 214/2026', objeto: 'Material de escritório para as escolas', valor: 68400, abertura: dataMais(9), mepp: 'exclusiva ME/EPP' },
      { numero: 'PE 219/2026', objeto: 'Manutenção de ar-condicionado em UBS', valor: 74900, abertura: dataMais(12), mepp: 'exclusiva ME/EPP' },
      { numero: 'PE 221/2026', objeto: 'Gêneros alimentícios para merenda', valor: 1860000, abertura: dataMais(15), mepp: 'cota de 25% para ME/EPP' },
      { numero: 'PE 226/2026', objeto: 'Uniformes escolares', valor: 2240000, abertura: dataMais(21), mepp: 'cota de 25% para ME/EPP' },
      { numero: 'CC 031/2026', objeto: 'Reforma de praça no Jardim Silveira', valor: 980000, abertura: dataMais(28), mepp: 'preferência no desempate' }
    ]
  };

  // ---------- modelos para o feed em tempo real (usados no front) ----------
  var modelosFeed = {
    cidadao: ['Buraco na via', 'Iluminação pública', 'Poda de árvore', 'Entulho e descarte', 'Falta de medicamento', 'Solicitação de vaga em creche'],
    saude: [
      { tipo: 'Falta de insumo', textos: ['Estoque de dipirona abaixo do mínimo', 'Seringas de 3 ml acabando', 'Falta de luva de procedimento tamanho M'] },
      { tipo: 'Equipamento quebrado', textos: ['Autoclave parada', 'Eletrocardiógrafo sem leitura', 'Geladeira de vacinas com alarme de temperatura'] },
      { tipo: 'Transferência', textos: ['Paciente para o Hospital Municipal', 'Remoção para pronto-socorro', 'Vaga de leito solicitada via CROSS'] }
    ],
    placas: [
      { tipo: 'Veículo com queixa de roubo', grave: true },
      { tipo: 'Licenciamento vencido', grave: false },
      { tipo: 'Restrição judicial', grave: true },
      { tipo: 'Placa clonada (suspeita)', grave: true },
      { tipo: 'Licenciamento vencido', grave: false }
    ],
    vias: VIAS,
    drones: ORIGENS_DRONE,
    temasDemanda: TEMAS_D,
    canaisDemanda: CANAIS_D.map(function (c) { return c.canal; })
  };

  var DADOS = {
    geradoEm: '2026-12-03',
    mapa: { centro: [-23.5107, -46.8761], zoom: 13, limites: LIM },
    bairros: BAIRROS,
    reais: reais,
    simulado: {
      escolas: escolas,
      ubs: ubs,
      cameras: cameras,
      semaforos: semaforos,
      lentidao: lentidao,
      wifi: wifi,
      ecopontos: ecopontos,
      licitacoes: licitacoes,
      contratos: contratos,
      processos: processos,
      imoveis: imoveis,
      malhaISS: malhaISS,
      arrecadacao2026: arrecadacao2026,
      funcoesLOA: funcoes,
      indicadoresCSC: indicadoresCSC,
      ods: ods,
      atendimento: atendimento,
      pedidosAbertos: pedidosAbertos,
      morador: morador,
      transito: { velocidadeMedia: 31, acidentesMes: 18, tempoRespostaMin: 9, alertasAtivos: 7 },
      retorno: retorno,
      drones: drones,
      mapeamento: mapeamento,
      demandas: demandas,
      entregas: entregas,
      juridico: { funil: funilCobranca, extincao: extincao, intimacoes: intimacoes, tce: apontamentosTCE, normas: normas },
      editais: { oportunidades: editais, pca: pca, prazos: prazosLegais },
      comunicacao: { temas: TEMAS_AVISO, cadastrados: cadastrados, historico: historicoAvisos },
      avisosMorador: avisosMorador,
      oportunidades: oportunidades
    },
    modelosFeed: modelosFeed
  };

  g.DADOS = DADOS;
})(typeof window !== 'undefined' ? window : globalThis);
