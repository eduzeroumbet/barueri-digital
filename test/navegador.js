/* Verificação no navegador do protótipo Barueri Digital (Playwright + Chromium). Uso: npm run test:navegador
 * Serve a pasta localmente e abre as rotas em 1440x900 e 390x844, direto pela URL e navegando pelo menu.
 * Falha com erro de console, gráfico vazio, mapa Leaflet sem tiles ou com tamanho errado, rolagem horizontal
 * botão ou chip cortado na borda do celular (390x844 e 360x740), grade de módulos da capa fora de 1 coluna, KPI cortado,
 * último item do morador coberto pela barra inferior
 * e com as regras da auditoria (placas mascaradas, bases somando 7, números do retorno iguais na capa e no gestor). */
'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');
let chromium, devices;
try { ({ chromium, devices } = require('playwright')); } catch (e) {
  console.error('Playwright não encontrado. Rode: npm install && npx playwright install chromium');
  process.exit(2);
}

const RAIZ = path.resolve(__dirname, '..');
const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.txt': 'text/plain; charset=utf-8', '.json': 'application/json' };
const ROTAS_GESTOR = ['visao', 'retorno', 'drones', 'demandas', 'agilidade', 'receita', 'juridico', 'editais', 'comunicacao'];
const MODULOS = ['visao', 'retorno', 'drones', 'demandas', 'agilidade', 'receita', 'transito', 'escolas', 'saude', 'licitacoes', 'contratos', 'mapa', 'indicadores', 'atendimento', 'juridico', 'editais', 'comunicacao'];
const INTEGRADOS = ['juridico', 'editais', 'comunicacao'].map(r => 'gestor.html#/' + r);
const ROTAS_MORADOR = ['', '#/pedidos', '#/mais/mapa', '#/mais/educacao', '#/mais/transparencia', '#/avisos', '#/avisos/preferencias', '#/oportunidades', '#/oportunidades/empresas', '#/mais/servicos'];
const LARGURAS = [
  { nome: '1440x900', ctx: { viewport: { width: 1440, height: 900 } } },
  { nome: '390x844', ctx: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, userAgent: devices['iPhone 13'].userAgent } }
];
// layout no celular: todas as telas do morador e os módulos integrados do gestor
const TELAS_MORADOR = ['#/inicio', '#/tributos', '#/pedidos', '#/saude', '#/mais', '#/mais/educacao', '#/mais/transito', '#/mais/mapa', '#/mais/transparencia', '#/mais/ouvidoria', '#/mais/wifi', '#/mais/servicos', '#/avisos', '#/avisos/preferencias', '#/oportunidades', '#/oportunidades/empresas'];
const LAYOUT_CELULAR = ['index.html'].concat(TELAS_MORADOR.map(h => 'morador.html' + h), INTEGRADOS);
const CELULARES = [
  { nome: '390x844', ctx: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, userAgent: devices['iPhone 13'].userAgent } },
  { nome: '360x740', ctx: { viewport: { width: 360, height: 740 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, userAgent: devices['iPhone 13'].userAgent } }
];
// placa de formato válido completo (antigo ABC-1234 e Mercosul ABC1D23)
const PLACA_VALIDA = /\b[A-Z]{3}-?\d[A-Z0-9]\d{2}\b/;

function servir() {
  const srv = http.createServer((req, res) => {
    let p = decodeURIComponent(req.url.split('?')[0].split('#')[0]);
    if (p.endsWith('/')) p += 'index.html';
    const f = path.join(RAIZ, path.normalize(p));
    if (!f.startsWith(RAIZ) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end('não encontrado'); return; }
    res.writeHead(200, { 'Content-Type': TIPOS[path.extname(f)] || 'application/octet-stream' });
    fs.createReadStream(f).pipe(res);
  });
  return new Promise(ok => srv.listen(0, '127.0.0.1', () => ok(srv)));
}

// roda antes de qualquer script da página: registra cada mapa Leaflet criado e pula o login simulado do morador
function antesDaPagina() {
  window.__mapas = [];
  let l;
  Object.defineProperty(window, 'L', {
    configurable: true,
    get() { return l; },
    set(v) { l = v; try { v.Map.addInitHook(function () { window.__mapas.push(this); }); } catch (e) { /* não é o Leaflet */ } }
  });
  try { sessionStorage.setItem('bd-morador', '1'); } catch (e) { /* about:blank */ }
}

// espera os mapas visíveis terem tiles cobrindo o centro e os cantos (até 20 s)
async function esperarMapas(page) {
  await page.waitForFunction(() => {
    const mapas = (window.__mapas || []).filter(m => m._container && m._container.isConnected);
    return mapas.every(m => {
      const el = m.getContainer(), r = el.getBoundingClientRect();
      if (!r.width || !r.height) return false;
      const tiles = Array.from(el.querySelectorAll('img.leaflet-tile-loaded')).map(t => t.getBoundingClientRect());
      const pontos = [[r.left + r.width / 2, r.top + r.height / 2], [r.left + 4, r.top + 4], [r.right - 4, r.bottom - 4]];
      return pontos.every(([x, y]) => tiles.some(t => x >= t.left && x <= t.right && y >= t.top && y <= t.bottom));
    });
  }, null, { timeout: 20000, polling: 300 }).catch(() => { /* a checagem abaixo detalha a falha */ });
  await page.waitForTimeout(400);
}

// checagens comuns a toda tela
async function checarTela(page, celular) {
  return page.evaluate(({ celular, padrao }) => {
    const falhas = [], PLACA = new RegExp(padrao);
    const sw = document.documentElement.scrollWidth, iw = window.innerWidth;
    if (sw > iw) falhas.push(`rolagem horizontal: scrollWidth ${sw} > innerWidth ${iw}`);
    const canvas = Array.from(document.querySelectorAll('canvas')).filter(c => !c.closest('.leaflet-container'));
    canvas.forEach(c => {
      const r = c.getBoundingClientRect();
      if (!(r.height > 0 && r.width > 0)) falhas.push(`gráfico vazio: #${c.id} (${Math.round(r.width)}x${Math.round(r.height)})`);
      else if (window.Chart && !window.Chart.getChart(c)) falhas.push(`canvas sem gráfico: #${c.id}`);
    });
    const mapas = (window.__mapas || []).filter(m => m._container && m._container.isConnected);
    if (document.querySelectorAll('.leaflet-container').length !== mapas.length) falhas.push('mapa Leaflet fora do registro do teste');
    mapas.forEach(m => {
      const el = m.getContainer(), id = '#' + (el.id || '?'), s = m.getSize();
      if (!el.clientWidth || !el.clientHeight) falhas.push(`mapa ${id} com tamanho zero`);
      else if (Math.abs(s.x - el.clientWidth) > 1 || Math.abs(s.y - el.clientHeight) > 1) falhas.push(`mapa ${id} com tamanho errado: Leaflet ${s.x}x${s.y}, container ${el.clientWidth}x${el.clientHeight}`);
      const r = el.getBoundingClientRect();
      const tiles = Array.from(el.querySelectorAll('img.leaflet-tile-loaded')).map(t => t.getBoundingClientRect());
      if (!tiles.length) falhas.push(`mapa ${id} sem tiles carregados`);
      else {
        const pontos = [[r.left + r.width / 2, r.top + r.height / 2], [r.left + 4, r.top + 4], [r.right - 4, r.bottom - 4]];
        if (!pontos.every(([x, y]) => tiles.some(t => x >= t.left && x <= t.right && y >= t.top && y <= t.bottom))) falhas.push(`mapa ${id}: tiles não cobrem o mapa inteiro`);
      }
      if (celular) {
        if (m.dragging && m.dragging.enabled()) falhas.push(`mapa ${id}: arraste com um dedo ligado no celular`);
        if (m.scrollWheelZoom && m.scrollWheelZoom.enabled()) falhas.push(`mapa ${id}: zoom por rolagem ligado no celular`);
        if (!el.querySelector('.aviso-dedos')) falhas.push(`mapa ${id}: sem o aviso de dois dedos`);
      }
    });
    const texto = document.body.innerText + ' ' + Array.from(document.querySelectorAll('input')).map(i => i.value + ' ' + i.placeholder).join(' ');
    const placa = texto.match(PLACA);
    if (placa) falhas.push(`placa com formato válido completo exibida: ${placa[0]}`);
    // estados das bases de drone sempre somando 7
    (texto.match(/\d+ em voo · \d+ prontas? · \d+ recarregando/g) || []).forEach(t => {
      const s = t.match(/\d+/g).reduce((a, v) => a + +v, 0);
      if (s !== 7) falhas.push(`bases de drone somam ${s}, não 7: "${t}"`);
    });
    return { falhas, info: `${canvas.length} gráficos, ${mapas.length} mapas` };
  }, { celular, padrao: PLACA_VALIDA.source });
}

// checagens específicas por tela
const ESPECIFICAS = {
  async capa(page, celular) {
    const falhas = [];
    const r = await page.evaluate(() => ({
      cards: Array.from(document.querySelectorAll('#grade-modulos > a.modulo')).map(a => a.getAttribute('href')),
      ctas: ['a.cta.morador', 'a.cta.gestor'].map(s => { const a = document.querySelector(s); return a && a.tagName === 'A' ? a.getAttribute('href') : null; }),
      agil: (document.querySelector('a.destaque-num[href="gestor.html#/agilidade"]') || {}).textContent || '',
      robots: (document.querySelector('meta[name=robots]') || {}).content || '',
      existentes: document.querySelectorAll('#tabela-existentes tr').length,
      integrados: Array.from(document.querySelectorAll('#integrados a')).map(a => a.getAttribute('href')),
      novos: Array.from(document.querySelectorAll('#grade-modulos > a.modulo')).filter(a => a.querySelector('.selo-novo')).map(a => a.getAttribute('href')),
      agendar: Array.from(document.querySelectorAll('a')).filter(a => /Agendar apresentação/.test(a.textContent)).map(a => ({ href: a.getAttribute('href'), topo: !!a.closest('.topo nav') })),
      titulo: (document.querySelector('#modulos h2') || {}).textContent || ''
    }));
    const esperados = MODULOS.map(id => 'gestor.html#/' + id);
    if (JSON.stringify(r.cards) !== JSON.stringify(esperados)) falhas.push(`cards da capa: ${JSON.stringify(r.cards)}`);
    if (r.existentes !== 13) falhas.push(`"Barueri não começa do zero" com ${r.existentes} linhas, esperado 13`);
    if (JSON.stringify(r.integrados) !== JSON.stringify(INTEGRADOS)) falhas.push(`cartões de jurídico, editais e avisos: ${JSON.stringify(r.integrados)}`);
    if (r.titulo !== '17 módulos, uma só plataforma') falhas.push(`título dos módulos: "${r.titulo}"`);
    if (r.ctas[0] !== 'morador.html' || r.ctas[1] !== 'gestor.html') falhas.push(`CTAs da capa: ${JSON.stringify(r.ctas)}`);
    if (!/de 135 para 15 dias \(estimativa\)/.test(r.agil)) falhas.push('card "Até 9 vezes" sem a base ou sem link para #/agilidade');
    if (r.robots !== 'noindex, nofollow') falhas.push('capa sem meta robots noindex, nofollow');
    if (JSON.stringify(r.novos) !== JSON.stringify(INTEGRADOS)) falhas.push(`selo "Novo" nos cards: ${JSON.stringify(r.novos)}`);
    const MAILTO = 'mailto:edu@xavante.tech?subject=Apresenta%C3%A7%C3%A3o%20Barueri%20Digital';
    if (!r.agendar.some(a => a.topo && a.href === MAILTO) || r.agendar.filter(a => a.href === MAILTO).length < 2) falhas.push(`botões "Agendar apresentação": ${JSON.stringify(r.agendar)}`);
    // celular: tabela de existentes com 5 linhas visíveis e o botão "Ver os 13" que expande e recolhe
    const vis = () => page.$$eval('#tabela-existentes tr', l => l.filter(tr => tr.offsetParent !== null).length);
    const botao = await page.$('#ver-todos');
    const btnVisivel = botao && await botao.isVisible();
    if (celular) {
      const desc = await page.$$eval('#tabela-existentes .exist-nome span', l => l.filter(x => x.offsetParent !== null).length);
      if (desc) falhas.push(`celular: ${desc} descrições visíveis na tabela de existentes`);
      if ((await vis()) !== 5 || !btnVisivel || (await botao.textContent()) !== 'Ver os 13') falhas.push(`celular: tabela de existentes com ${await vis()} linhas visíveis ou sem o botão "Ver os 13"`);
      else {
        await botao.click();
        if ((await vis()) !== 13 || (await botao.getAttribute('aria-expanded')) !== 'true') falhas.push('"Ver os 13" não expandiu a tabela');
        await botao.click();
        if ((await vis()) !== 5) falhas.push('"Ver menos" não recolheu a tabela');
      }
    } else if ((await vis()) !== 13 || btnVisivel) falhas.push('desktop: tabela de existentes deveria mostrar as 13 linhas sem botão');
    // teclado: Tab precisa passar pelos 2 CTAs, pelos 17 cards e pelos 3 cartões integrados
    await page.evaluate(() => { document.activeElement && document.activeElement.blur(); window.scrollTo(0, 0); });
    const focados = new Set();
    for (let i = 0; i < 100; i++) {
      await page.keyboard.press('Tab');
      const h = await page.evaluate(() => { const a = document.activeElement; return a && a.tagName === 'A' ? a.getAttribute('href') : null; });
      if (h) focados.add(h);
    }
    const faltam = ['morador.html', 'gestor.html'].concat(esperados).filter(h => !focados.has(h));
    if (faltam.length) falhas.push(`não focáveis por teclado: ${faltam.join(', ')}`);
    return falhas;
  },
  async gestor(page, celular, rota) {
    const falhas = [];
    const r = await page.evaluate(() => {
      const cta = document.querySelector('.topo-g a.cta-topo'), b = cta && cta.getBoundingClientRect();
      return {
        cta: cta ? { href: cta.getAttribute('href'), rotulo: cta.getAttribute('aria-label'), texto: cta.innerText.trim(), visivel: b.width > 0 && b.height > 0 && b.top >= 0 && b.bottom <= innerHeight && b.left >= 0 && b.right <= innerWidth } : null,
        ph: document.getElementById('busca-global').placeholder,
        novos: Array.from(document.querySelectorAll('#nav .nav-item')).filter(a => a.querySelector('.selo-novo')).map(a => a.dataset.m),
        robots: (document.querySelector('meta[name=robots]') || {}).content || ''
      };
    });
    if (!r.cta || !r.cta.visivel) falhas.push('botão "Agendar apresentação" não visível no topo');
    else if (r.cta.href !== 'mailto:edu@xavante.tech?subject=Barueri%20Digital%3A%20apresenta%C3%A7%C3%A3o' || r.cta.rotulo !== 'Agendar apresentação') falhas.push(`CTA do topo com link ou rótulo errado: ${r.cta.href}`);
    if (r.cta && r.cta.texto !== (celular ? 'Agendar' : 'Agendar apresentação')) falhas.push(`texto do botão de agendar: "${r.cta.texto}"`);
    if (r.novos.join() !== 'juridico,editais,comunicacao') falhas.push(`selo "Novo" no menu: ${r.novos.join(', ')}`);
    if (celular && r.ph !== 'Buscar na cidade') falhas.push(`placeholder da busca no celular: "${r.ph}"`);
    if (r.robots !== 'noindex, nofollow') falhas.push('gestor.html sem meta robots noindex, nofollow');
    if (rota === 'visao') {
      const v = await page.evaluate(() => {
        const todos = Array.from(document.querySelectorAll('#feed-geral > .feed-item')), itens = todos.filter(i => i.offsetParent !== null);
        return {
          tipos: itens.map(i => i.querySelector('strong').textContent.trim()),
          // espalhamento medido em todo o feed (no celular só os 5 primeiros ficam visíveis)
          horas: todos.map(i => (i.querySelector('.meta').textContent.match(/(\d{2}):(\d{2}):(\d{2})/) || []).slice(1).map(Number)),
          drones: (document.querySelector('a.atalho-mod[href="#/drones"] b') || {}).textContent || '',
          demandas: (document.querySelector('a.atalho-mod[href="#/demandas"] b') || {}).textContent || ''
        };
      });
      const rep = v.tipos.filter((t, i) => v.tipos.indexOf(t) !== i);
      if (!v.tipos.length) falhas.push('feed "Ocorrências ao vivo" vazio');
      if (rep.length) falhas.push(`feed "Ocorrências ao vivo" repete tipos: ${rep.join(', ')}`);
      const seg = v.horas.filter(h => h.length === 3).map(h => h[0] * 3600 + h[1] * 60 + h[2]);
      if (seg.length > 2 && Math.max(...seg) - Math.min(...seg) < 20 * 60) falhas.push('horários do feed não estão espalhados (menos de 20 min entre o mais novo e o mais antigo)');
      if (!/^\d+ em voo · \d+ prontas? · \d+ recarregando$/.test(v.drones)) falhas.push(`card de drones: "${v.drones}"`);
      if (!/^\d+ novas hoje na cidade · .+ lidera com \d+$/.test(v.demandas)) falhas.push(`card de demandas: "${v.demandas}"`);
    }
    if (rota === 'drones' && await page.$('#mapa-drones')) {
      const t = await page.evaluate(() => (document.getElementById('k-bases-st') || {}).textContent || '');
      if (!/^\d+ em voo · \d+ prontas? · \d+ recarregando$/.test(t)) falhas.push(`KPI de bases sem a soma de estados: "${t}"`);
    }
    const texto = () => page.evaluate(() => document.getElementById('area').innerText);
    if (rota === 'visao') {
      const at = await page.evaluate(() => ['juridico', 'editais', 'comunicacao'].filter(r => !document.querySelector(`a.atalho-mod[href="#/${r}"]`)));
      if (at.length) falhas.push(`visão geral sem atalho para: ${at.join(', ')}`);
    }
    if (rota === 'receita') {
      const t = await texto();
      if (!t.includes('da dívida ativa de R$ 343,1 mi (estoque bruto)')) falhas.push('simulador de recuperação sem "R$ 343,1 mi (estoque bruto)"');
      if (t.includes('227,3')) falhas.push('Receita ainda mostra a dívida ativa de R$ 227,3 mi');
    }
    if (rota === 'juridico') {
      const t = await texto();
      ['R$ 343,1 mi', 'R$ 219,9 mi', 'R$ 123,2 mi', 'Execuções com perfil de extinção (Res. CNJ 547)', 'Domicílio Judicial Eletrônico', 'LC 214/2025', 'A representação judicial e os pareceres oficiais seguem com os procuradores municipais.']
        .forEach(x => { if (!t.includes(x)) falhas.push(`#/juridico sem "${x}"`); });
      const etapas = await page.$$eval('.funil.cobranca .etapa', l => l.length);
      if (etapas !== 5) falhas.push(`funil da cobrança com ${etapas} etapas`);
    }
    if (rota === 'editais') {
      const r = await page.evaluate(() => {
        const primeiro = document.querySelector('#lista-editais .edital');
        const antes = document.querySelectorAll('#lista-editais .edital').length;
        const sel = document.getElementById('f-area'); sel.value = 'Saúde'; sel.dispatchEvent(new Event('change'));
        const saude = Array.from(document.querySelectorAll('#lista-editais .edital')).every(e => e.innerText.includes('Saúde'));
        const depois = document.querySelectorAll('#lista-editais .edital').length;
        sel.value = ''; sel.dispatchEvent(new Event('change'));
        return { topo: primeiro ? primeiro.innerText : '', destaque: primeiro && primeiro.classList.contains('em-destaque'), reaisNoTopo: Array.from(document.querySelectorAll('#lista-editais .edital')).slice(0, 3).every(e => e.querySelector('.selo.real')), antes, depois, saude, area: document.getElementById('area').innerText };
      });
      if (!r.destaque || !r.topo.includes('Barueri elegível') || !r.topo.includes('nova janela a cada 180 dias')) falhas.push('PPP de iluminação fora do destaque ou sem os selos "Barueri elegível" e "nova janela a cada 180 dias"');
      if (!r.reaisNoTopo) falhas.push('os 3 editais reais não estão no topo com selo de fonte oficial');
      if (!(r.depois < r.antes && r.depois > 0 && r.saude)) falhas.push(`filtro por área não funciona (${r.antes} > ${r.depois})`);
      if (!r.area.includes('Pendência no CAUC trava transferências voluntárias (LRF, art. 25)')) falhas.push('#/editais sem a nota do CAUC');
      if (!/fora da conta do retorno/.test(r.area)) falhas.push('#/editais sem o aviso de editais fora da conta do retorno');
    }
    if (rota === 'comunicacao') {
      const r = await page.evaluate(() => {
        const alc = () => document.getElementById('av-alcance').textContent;
        const a0 = alc();
        const chk = document.querySelector('#av-bairros input:not(:checked)'); chk.click();
        const a1 = alc();
        const sel = document.getElementById('av-tema'); sel.value = 'Obras no bairro'; sel.dispatchEvent(new Event('change'));
        const dois0 = /dois níveis/.test(document.getElementById('av-aprov').innerText);
        const sw = document.getElementById('av-eleitoral'); sw.click();
        const bloqueados = Array.from(sel.options).filter(o => o.disabled).map(o => o.value);
        const r = { a0, a1, temaDepois: sel.value, bloqueados, regra: !document.getElementById('av-regra').classList.contains('oculto') && /Lei 9\.504\/1997, art\. 73, VI, b/.test(document.getElementById('av-regra').innerText), dois0, dois1: /dois níveis/.test(document.getElementById('av-aprov').innerText), previa: document.getElementById('pv-titulo').textContent };
        sw.click(); chk.click();
        return r;
      });
      if (r.a0 === r.a1) falhas.push(`alcance estimado não mudou ao marcar um bairro (${r.a0})`);
      if (r.bloqueados.join() !== 'Obras no bairro,Participação') falhas.push(`modo eleitoral bloqueou: ${r.bloqueados.join(', ')}`);
      if (r.temaDepois !== 'Defesa Civil') falhas.push(`modo eleitoral não trocou o tema bloqueado (ficou "${r.temaDepois}")`);
      if (!r.regra) falhas.push('modo eleitoral sem a regra da Lei 9.504/1997, art. 73, VI, b');
      if (r.dois0 || !r.dois1) falhas.push('aprovação em dois níveis deveria aparecer só na Defesa Civil');
      if (!r.previa) falhas.push('prévia do aviso vazia');
      const antes = await page.$$eval('#t-hist tbody tr', l => l.length);
      await page.click('#av-enviar');
      await page.waitForSelector('.modal');
      const m = await page.evaluate(() => document.querySelector('.modal').innerText);
      const depois = await page.$$eval('#t-hist tbody tr', l => l.length);
      if (!/Aviso enviado \(simulação\)/.test(m) || !/Nenhuma mensagem real/.test(m)) falhas.push('envio sem a confirmação simulada');
      if (depois !== antes + 1) falhas.push('envio não entrou no histórico');
      await page.click('.modal [data-fechar]');
    }
    return falhas;
  },
  async morador(page) {
    const falhas = [];
    const robots = await page.evaluate(() => (document.querySelector('meta[name=robots]') || {}).content || '');
    if (robots !== 'noindex, nofollow') falhas.push('morador.html sem meta robots noindex, nofollow');
    // botão de entrada sem imitar a marca gov.br
    const ent = await page.evaluate(() => { const b = document.getElementById('entrar'); return { texto: b ? b.textContent.trim() : '', marca: !!document.querySelector('#login .gov, .btn-govbr'), nota: (document.querySelector('#login .nota-acesso') || {}).textContent || '' }; });
    if (ent.texto !== 'Explorar o app (login simulado)' || ent.marca) falhas.push(`botão de entrada: "${ent.texto}"${ent.marca ? ' com a marca gov.br' : ''}`);
    if (ent.nota !== 'Login simulado. Na versão real, acesso pelo gov.br. Não é canal oficial.') falhas.push(`nota abaixo do botão de entrada: "${ent.nota}"`);
    const hash = await page.evaluate(() => location.hash);
    const t = await page.evaluate(() => document.getElementById('tela').innerText);
    if (hash === '' || hash === '#/inicio') {
      const s = await page.evaluate(() => { const a = document.querySelector('.cabeca a.sino-m'); return a ? { href: a.getAttribute('href'), n: a.querySelector('.badge-m').textContent } : null; });
      if (!s || s.href !== '#/avisos' || !(+s.n > 0)) falhas.push(`sino de avisos ausente ou sem contador: ${JSON.stringify(s)}`);
      const at = await page.evaluate(() => ['#/avisos', '#/oportunidades', '#/mais/servicos'].filter(h => !document.querySelector(`.atalhos a[href="${h}"]`)));
      if (at.length) falhas.push(`início sem atalho para: ${at.join(', ')}`);
    }
    if (hash === '#/avisos') {
      const n0 = await page.$$eval('.aviso-m:not(.lido)', l => l.length);
      if (n0 < 10) falhas.push(`avisos não lidos: ${n0}, esperado 10 ou mais`);
      ['Alerta de chuva forte', 'Rio Tietê', 'PPIPA', 'Lembrete de consulta', 'intenção de matrícula', 'Recapeamento na sua rua amanhã', 'Você pediu, a prefeitura fez', 'Emprega+', 'LDO', 'Jornal Oficial'].forEach(x => { if (!t.includes(x)) falhas.push(`avisos sem "${x}"`); });
      await page.click('.aviso-m:not(.lido)');
      const n1 = await page.$$eval('.aviso-m:not(.lido)', l => l.length);
      if (n1 !== n0 - 1) falhas.push(`marcar como lido não funcionou (${n0} para ${n1})`);
    }
    if (hash === '#/avisos/preferencias') {
      const dc = await page.evaluate(() => { const i = document.querySelector('input[name="pref-dc"]'); return i ? i.checked && i.disabled : false; });
      if (!dc) falhas.push('Defesa Civil não está sempre ligado e desabilitado');
      const canais = await page.$$eval('input[name="pref-canal"]', l => l.map(i => i.value).join());
      if (canais !== 'app,whatsapp,sms,email') falhas.push(`canais das preferências: ${canais}`);
      if (!/LGPD/.test(t) || !await page.$('#descadastrar')) falhas.push('preferências sem LGPD ou sem link de descadastro');
    }
    if (hash === '#/oportunidades' && !['Emprega+', 'Concursos', 'Cursos EAD', 'Chamamentos culturais'].every(x => t.includes(x))) falhas.push('oportunidades sem vagas, concursos, cursos ou chamamentos');
    if (hash === '#/oportunidades/empresas' && !/ME\/EPP/.test(t)) falhas.push('licitações para empresas sem selo ME/EPP');
    if (hash === '#/mais/servicos') {
      const s = await page.$$eval('.servico-m', l => l.map(x => x.querySelector('b').textContent));
      if (s.join() !== 'App Saúde Barueri,OUV Barueri,Aprova Digital,Barueri sem Papel,App Pais e Alunos,Emprega+ Barueri,Benfácil') falhas.push(`serviços da cidade: ${s.join(', ')}`);
      if ((t.match(/integrado ao Barueri Digital/g) || []).length !== 7) falhas.push('serviços sem o selo "integrado ao Barueri Digital"');
    }
    if (hash === '#/mais/transparencia' && (!t.includes('R$ 343,1 milhões') || t.includes('227,3'))) falhas.push('transparência sem a dívida ativa de R$ 343,1 milhões');
    return falhas;
  }
};

// layout no celular: sem rolagem horizontal, nenhum botão ou chip cortado na borda (fora de área rolável),
// sino do gestor na mesma linha do "Agendar", edital em uma coluna e, no morador, o fim da lista acima da barra de abas
async function checarLayoutCelular(page) {
  return page.evaluate(() => {
    const falhas = [], iw = innerWidth;
    const nome = el => el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + (typeof el.className === 'string' && el.className.trim() ? '.' + el.className.trim().split(/\s+/).join('.') : '');
    const sw = document.documentElement.scrollWidth;
    if (sw > iw) falhas.push(`rolagem horizontal: scrollWidth ${sw} > innerWidth ${iw}`);
    const rolavel = el => { for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) { if (/auto|scroll/.test(getComputedStyle(p).overflowX)) return true; } return false; };
    Array.from(document.querySelectorAll('a, button, .chip, .pilula, .selo')).forEach(el => {
      if (el.closest('.lateral, .leaflet-container') || !el.getClientRects().length || rolavel(el)) return;
      const r = el.getBoundingClientRect();
      if (r.width && (r.right > iw + 1 || r.left < -1)) falhas.push(`cortado na borda: ${nome(el)} "${el.textContent.trim().slice(0, 30)}" (${Math.round(r.left)} a ${Math.round(r.right)})`);
    });
    // menus do topo e filtros de avisos cabem inteiros na tela, sem rolagem escondida
    document.querySelectorAll('.topo nav, .topo-g, #filtro-avisos').forEach(el => {
      if (el.scrollWidth > el.clientWidth + 1) falhas.push(`${nome(el)} não cabe na largura: scrollWidth ${el.scrollWidth} > ${el.clientWidth}`);
    });
    const sino = document.querySelector('.topo-g #sino'), cta = document.querySelector('.topo-g a.cta-topo');
    if (sino && cta) {
      const s = sino.getBoundingClientRect(), c = cta.getBoundingClientRect();
      if (Math.abs((s.top + s.bottom) / 2 - (c.top + c.bottom) / 2) > 2) falhas.push(`sino fora da linha do "Agendar" (sino em y=${Math.round(s.top)}, Agendar em y=${Math.round(c.top)})`);
    }
    document.querySelectorAll('.ed-dados').forEach((d, i) => {
      const cols = getComputedStyle(d).gridTemplateColumns.split(' ').length;
      if (cols !== 1) falhas.push(`cartão de edital ${i + 1} com ${cols} colunas no celular`);
    });
    // capa: grade dos 17 módulos em uma coluna, sem estourar a largura
    const grade = document.getElementById('grade-modulos');
    if (grade) {
      const cols = getComputedStyle(grade).gridTemplateColumns.split(' ').length;
      if (cols !== 1) falhas.push(`grade de módulos da capa com ${cols} colunas no celular`);
      if (grade.scrollWidth > grade.clientWidth + 1 || grade.getBoundingClientRect().right > iw + 1) falhas.push(`grade de módulos com rolagem horizontal: scrollWidth ${grade.scrollWidth} > ${grade.clientWidth}`);
    }
    // gestor: KPIs do topo com o valor em uma linha e nenhum texto cortado
    document.querySelectorAll('.kpis .kpi').forEach(k => {
      const v = k.querySelector('.val');
      if (k.scrollWidth > k.clientWidth + 1 || (v && v.scrollWidth > v.clientWidth + 1)) falhas.push(`KPI cortado: "${(v || k).textContent.trim().slice(0, 30)}"`);
      else if (v && v.getBoundingClientRect().height > parseFloat(getComputedStyle(v).lineHeight) * 1.5) falhas.push(`valor do KPI quebrado em mais de uma linha: "${v.textContent.trim().slice(0, 30)}"`);
    });
    document.querySelectorAll('#tela .op-item .txt b, #lista-editais .ed-dados b').forEach(b => {
      if (b.scrollWidth > b.clientWidth + 1) falhas.push(`texto espremido ou cortado: "${b.textContent.trim().slice(0, 30)}"`);
    });
    const abas = document.querySelector('nav.abas');
    if (abas) {
      window.scrollTo(0, document.documentElement.scrollHeight);
      const topoAbas = abas.getBoundingClientRect().top;
      const visiveis = sel => Array.from(document.querySelectorAll(sel)).filter(e => e.getClientRects().length && e.getBoundingClientRect().height);
      const itens = visiveis('#tela .lista-item, #tela .aviso-m, #tela .servico-m, #tela .cartao');
      const ultimo = itens[itens.length - 1], filhos = visiveis('#tela .tela > *'), fim = filhos[filhos.length - 1], rodape = document.querySelector('.rodape-app');
      if (!ultimo) falhas.push('nenhum item de lista encontrado na tela do morador');
      [['último item da lista', ultimo], ['fim da tela', fim], ['rodapé', rodape]].forEach(([rot, el]) => {
        if (el && el.getBoundingClientRect().bottom > topoAbas + 0.5) falhas.push(`${rot} (${nome(el)}) coberto pela barra inferior: termina em ${Math.round(el.getBoundingClientRect().bottom)}, barra começa em ${Math.round(topoAbas)}`);
      });
    }
    return falhas;
  });
}

// capa e #/retorno precisam mostrar exatamente os mesmos números
async function compararRetorno(ctx, base) {
  const p = await ctx.newPage();
  await p.goto(base + '/index.html', { waitUntil: 'load' });
  const capa = await p.evaluate(() => ({ mult: document.getElementById('ret-mult').textContent, curta: document.getElementById('ret-curta').textContent, base: document.getElementById('ret-base').textContent }));
  await p.goto(base + '/gestor.html#/retorno', { waitUntil: 'load' });
  await p.waitForSelector('#base-retorno');
  const g = await p.evaluate(() => ({ heroi: document.querySelector('.heroi-retorno p').textContent, base: document.getElementById('base-retorno').textContent, ret: document.querySelector('#r-ret').closest('.kpi').querySelector('.det').textContent, inv: document.querySelector('#r-inv').closest('.kpi').querySelector('.det').textContent }));
  await p.goto(base + '/gestor.html#/visao', { waitUntil: 'load' });
  const visao = await p.evaluate(() => (document.querySelector('a.atalho-mod[href="#/retorno"] b') || {}).textContent || '');
  await p.close();
  const falhas = [];
  const m1 = capa.mult.match(/R\$ ([\d,]+) a R\$ ([\d,]+)/), m2 = g.heroi.match(/R\$ ([\d,]+) e R\$ ([\d,]+)/);
  if (!m1 || !m2 || m1[1] !== m2[1] || m1[2] !== m2[2]) falhas.push(`retorno por R$ 1: capa "${capa.mult}" x gestor "${g.heroi}"`);
  if (capa.base !== g.base) falhas.push(`base do cálculo diferente: capa "${capa.base}" x gestor "${g.base}"`);
  const num = s => (s.match(/[\d]+(?:,\d)?/g) || []);
  num(g.ret).concat(num(g.inv)).forEach(n => { if (!capa.base.includes('R$ ' + n + ' mi')) falhas.push(`valor ${n} do #/retorno não está na capa`); });
  const c = capa.curta.match(/^Investimento de R\$ (\d+) a (\d+) mi em 5 anos, retorno de R\$ (\d+) a (\d+) mi$/), v = visao.match(/R\$ (\d+) mi a R\$ (\d+) mi/);
  if (!c || !v || c[3] !== v[1] || c[4] !== v[2]) falhas.push(`retorno em 5 anos: capa "${capa.curta}" x visão geral "${visao}"`);
  return { falhas, resumo: `capa "${capa.mult}" · "${capa.curta}"` };
}

async function main() {
  const srv = await servir();
  const base = 'http://127.0.0.1:' + srv.address().port;
  const navegador = await chromium.launch();
  const resultados = [];
  let totalFalhas = 0;

  for (const larg of LARGURAS) {
    const celular = !!larg.ctx.isMobile;
    const ctx = await navegador.newContext(Object.assign({ locale: 'pt-BR', timezoneId: 'America/Sao_Paulo' }, larg.ctx));
    await ctx.addInitScript(antesDaPagina);
    const registrar = (nome, falhas, info) => { resultados.push({ largura: larg.nome, nome, falhas, info }); totalFalhas += falhas.length; console.log(`  ${falhas.length ? 'FALHA' : 'ok   '} ${larg.nome}  ${nome}${info ? '  (' + info + ')' : ''}`); falhas.forEach(f => console.log('          - ' + f)); };
    const vigiar = page => { const erros = []; page.on('console', m => { if (m.type() === 'error') erros.push('console: ' + m.text()); }); page.on('pageerror', e => erros.push('erro de página: ' + e.message)); return erros; };
    const tipoTela = url => url.includes('gestor.html') ? 'gestor' : url.includes('morador.html') ? 'morador' : 'capa';
    async function verificar(page, erros, nome, rota) {
      await esperarMapas(page);
      const t = await checarTela(page, celular);
      const tipo = tipoTela(page.url());
      const esp = await ESPECIFICAS[tipo](page, celular, rota);
      registrar(nome, erros.splice(0).concat(t.falhas, esp), t.info);
    }

    console.log(`\n== ${larg.nome}: rotas abertas direto pela URL`);
    const diretas = ROTAS_GESTOR.map(r => ['gestor.html#/' + r, r]).concat([['gestor.html#/drones/tributos', 'drones'], ['index.html', null]], ROTAS_MORADOR.map(h => ['morador.html' + h, null]));
    for (const [url, rota] of diretas) {
      const page = await ctx.newPage();
      const erros = vigiar(page);
      await page.goto(base + '/' + url, { waitUntil: 'load' });
      await verificar(page, erros, url, rota);
      await page.close();
    }

    console.log(`\n== ${larg.nome}: navegação pelo menu`);
    const page = await ctx.newPage();
    const erros = vigiar(page);
    await page.goto(base + '/index.html', { waitUntil: 'load' });
    await verificar(page, erros, 'menu: index.html');
    await page.click('a.cta.gestor');
    await page.waitForURL(/gestor\.html/);
    await verificar(page, erros, 'menu: capa > Entrar como gestor > #/visao', 'visao');
    const abrirMenu = async () => { if (celular) { await page.click('#menu-btn'); await page.waitForTimeout(350); } };
    for (const r of ROTAS_GESTOR.slice(1).concat(['visao'])) {
      await abrirMenu();
      await page.click(`.nav-item[data-m="${r}"]`);
      await page.waitForFunction(id => location.hash === '#/' + id, r);
      await verificar(page, erros, `menu: #/${r}`, r);
      if (r === 'drones') {
        await page.click('.abas-g button[data-aba="tributos"]');
        await page.waitForSelector('#mapa-trib');
        await verificar(page, erros, 'menu: #/drones > aba Mapeamento para tributos', 'drones');
        await page.click('.abas-g button[data-aba="monitor"]');
        await page.waitForSelector('#mapa-drones');
        await verificar(page, erros, 'menu: #/drones > aba Monitoramento 24h', 'drones');
      }
    }
    await abrirMenu();
    await page.click('.lateral a[href="morador.html"]');
    await page.waitForURL(/morador\.html/);
    await verificar(page, erros, 'menu: gestor > App do morador');
    for (const [seletor, nome] of [['.aba[data-aba="pedidos"]', 'Pedidos'], ['.aba[data-aba="mais"]', 'Mais'], ['a.lista-item[href="#/mais/mapa"]', 'Mais > Mapa de serviços'], ['a.voltar', 'voltar'], ['a.lista-item[href="#/mais/educacao"]', 'Mais > Educação'], ['.aba[data-aba="inicio"]', 'Início'],
      ['.cabeca a.sino-m', 'sino > Avisos'], ['a[href="#/avisos/preferencias"]', 'Avisos > Preferências'], ['.aba[data-aba="mais"]', 'Mais'], ['a.lista-item[href="#/oportunidades"]', 'Mais > Oportunidades'],
      ['.abas-m a[href="#/oportunidades/empresas"]', 'Oportunidades > Para empresas'], ['a.voltar', 'voltar'], ['a.lista-item[href="#/mais/servicos"]', 'Mais > Serviços da cidade'], ['.aba[data-aba="inicio"]', 'Início']]) {
      await page.click(seletor);
      await page.waitForTimeout(250);
      await verificar(page, erros, `menu: morador > ${nome}`);
    }
    await page.click('a[href="index.html"]:visible');
    await page.waitForURL(/index\.html/);
    await verificar(page, erros, 'menu: morador > Capa');
    await page.close();

    const cmp = await compararRetorno(ctx, base);
    registrar('capa x #/retorno x #/visao: mesmos números', cmp.falhas, cmp.resumo);
    await ctx.close();
  }

  for (const cel of CELULARES) {
    console.log(`\n== ${cel.nome}: layout no celular (bordas, barra inferior, sino, editais)`);
    const ctx = await navegador.newContext(Object.assign({ locale: 'pt-BR', timezoneId: 'America/Sao_Paulo' }, cel.ctx));
    await ctx.addInitScript(antesDaPagina);
    for (const url of LAYOUT_CELULAR) {
      const page = await ctx.newPage();
      await page.goto(base + '/' + url, { waitUntil: 'load' });
      await page.waitForTimeout(300);
      const falhas = await checarLayoutCelular(page);
      resultados.push({ largura: cel.nome, nome: 'layout: ' + url, falhas });
      totalFalhas += falhas.length;
      console.log(`  ${falhas.length ? 'FALHA' : 'ok   '} ${cel.nome}  layout: ${url}`);
      falhas.forEach(f => console.log('          - ' + f));
      await page.close();
    }
    await ctx.close();
  }

  await navegador.close();
  srv.close();
  const ok = resultados.filter(r => !r.falhas.length).length;
  console.log(`\n${ok} de ${resultados.length} verificações sem falha.` + (totalFalhas ? ` ${totalFalhas} falha(s).` : ''));
  process.exit(totalFalhas ? 1 : 0);
}

main().catch(e => { console.error(e); process.exit(1); });
