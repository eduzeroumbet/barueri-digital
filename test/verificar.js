/* Verificações do protótipo Barueri Digital (node puro, sem dependências). Uso: npm test */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const RAIZ = path.resolve(__dirname, '..');
let falhas = 0;
function ok(cond, msg) {
  console.log((cond ? '  ok   ' : '  FALHA ') + msg);
  if (!cond) falhas++;
}

// 1. Arquivos obrigatórios
console.log('Arquivos obrigatórios');
['index.html', 'morador.html', 'gestor.html', 'assets/dados.js', '.nojekyll', 'README.md'].forEach(f => ok(fs.existsSync(path.join(RAIZ, f)), f));

// 2. Contagens dos dados
console.log('Dados (assets/dados.js num contexto vm)');
const ctx = {};
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(RAIZ, 'assets/dados.js'), 'utf8'), ctx, { filename: 'dados.js' });
const D = ctx.DADOS;
ok(!!D && !!D.simulado && !!D.reais, 'objeto global DADOS com blocos reais e simulado');
if (D) {
  const S = D.simulado;
  [['escolas', 107], ['ubs', 22], ['imoveis', 300], ['licitacoes', 30], ['contratos', 40]].forEach(([k, n]) => ok(S[k] && S[k].length === n, `${n} ${k} (encontrado: ${S[k] ? S[k].length : 0})`));
  ok(S.processos.length === 25, '25 processos');
  ok(S.escolas.reduce((a, e) => a + e.matriculas, 0) === D.reais.estudantes.valor, 'matrículas das escolas somam os 62.261 estudantes oficiais');
  const L = D.mapa.limites;
  const fora = [].concat(S.escolas, S.ubs, S.cameras, S.semaforos, S.wifi).filter(p => p.lat < L.latMin || p.lat > L.latMax || p.lng < L.lngMin || p.lng > L.lngMax);
  ok(fora.length === 0, 'todos os pontos dentro dos limites do mapa');
  ok(D.reais.orcamento2026.valor === 6513540000 && D.reais.populacao2024.valor === 330339, 'dados reais principais conferem');
  // determinismo: segunda execução gera os mesmos dados
  const ctx2 = {};
  vm.createContext(ctx2);
  vm.runInContext(fs.readFileSync(path.join(RAIZ, 'assets/dados.js'), 'utf8'), ctx2);
  ok(JSON.stringify(ctx2.DADOS.simulado) === JSON.stringify(S), 'dados simulados são determinísticos');
  // os dados simulados que já existiam não mudam com os módulos novos (segundo gerador com outra semente)
  const ANTIGOS = ['escolas', 'ubs', 'cameras', 'semaforos', 'lentidao', 'wifi', 'ecopontos', 'licitacoes', 'contratos', 'processos', 'imoveis', 'malhaISS', 'arrecadacao2026', 'funcoesLOA', 'indicadoresCSC', 'ods', 'atendimento', 'pedidosAbertos', 'morador', 'transito'];
  const antigos = {};
  ANTIGOS.forEach(k => { antigos[k] = S[k]; });
  const digest = require('crypto').createHash('sha256').update(JSON.stringify(antigos)).digest('hex').slice(0, 16);
  ok(digest === 'c54fb79ee5cc9663', `dados simulados antigos inalterados (impressão ${digest})`);

  // módulos novos: drones, mapeamento, demandas e números reais
  const dentro = p => p.lat >= L.latMin && p.lat <= L.latMax && p.lng >= L.lngMin && p.lng <= L.lngMax;
  ok(S.drones && S.drones.bases.length === 7, '7 bases de drone');
  ok(S.drones && S.drones.bases.every(dentro), 'bases de drone dentro dos limites do mapa');
  const im = S.mapeamento ? S.mapeamento.imoveis : [];
  ok(im.length >= 55 && im.length <= 65, `cerca de 60 imóveis com divergência (encontrado: ${im.length})`);
  ok(im.every(dentro) && im.every(x => x.areaMedida > x.areaCadastrada || x.tipo === 'Mudança de uso para comércio'), 'imóveis com divergência dentro do mapa e com área medida coerente');
  const nomesBairros = new Set(D.bairros.map(b => b.nome));
  ok(S.demandas && S.demandas.length > 0 && S.demandas.every(d => nomesBairros.has(d.bairro)), `demandas com bairros válidos (${S.demandas ? S.demandas.length : 0})`);
  ok(S.demandas.every(dentro), 'demandas dentro dos limites do mapa');
  ok(S.entregas.every(e => nomesBairros.has(e.bairro)) && D.bairros.every(b => S.entregas.some(e => e.bairro === b.nome)), 'entregas em todos os bairros, com bairros válidos');
  ok(D.reais.iptu2026.imoveis === 97647 && D.reais.iptu2026.lancamento === 73069050, 'IPTU 2026: 97.647 imóveis e lançamento de R$ 73.069.050');
  ok(D.reais.ouvidoria2025.geral === 11179 && D.reais.ouvidoria2025.total === 24678, 'Ouvidoria 2025: 11.179 manifestações (24.678 no total)');
  ok(D.reais.areaKm2.valor === 65.7, 'área do município: 65,7 km²');
  ok(['iptu2026', 'ouvidoria2025', 'areaKm2'].every(k => !!D.reais[k].fonte), 'números reais novos têm fonte');
  const somaAno = (c, k) => Math.round(S.retorno.cenarios[c][k].reduce((a, v) => a + v, 0) * 10) / 10;
  ok(somaAno('conservador', 'retorno') === 185.2 && somaAno('meta', 'retorno') === 394.2 && somaAno('conservador', 'investimento') === 63.5 && somaAno('meta', 'investimento') === 40.5, 'retorno e investimento em 5 anos conferem com os cartões');
}

// 2b. Os 14 módulos do centro de comando (gestor.js) e da capa (index.html)
console.log('Módulos');
const MODULOS = ['visao', 'retorno', 'drones', 'demandas', 'agilidade', 'receita', 'transito', 'escolas', 'saude', 'licitacoes', 'contratos', 'mapa', 'indicadores', 'atendimento'];
const gestorJs = fs.readFileSync(path.join(RAIZ, 'assets/gestor.js'), 'utf8');
const idsGestor = (gestorJs.match(/const MODULOS = \[([\s\S]*?)\n  \];/) || ['', ''])[1].match(/id: '([a-z]+)'/g) || [];
ok(JSON.stringify(idsGestor.map(s => s.slice(5, -1))) === JSON.stringify(MODULOS), `14 módulos no gestor, na ordem (encontrados: ${idsGestor.length})`);
ok(MODULOS.every(id => new RegExp('M\\.' + id + ' = function').test(gestorJs)), 'cada módulo tem a sua função de tela');
const indexHtml = fs.readFileSync(path.join(RAIZ, 'index.html'), 'utf8');
ok(MODULOS.every(id => indexHtml.includes(`['${id}',`)), 'os 14 módulos aparecem na grade da capa');
ok(indexHtml.includes('14 módulos, uma só plataforma'), 'capa anuncia 14 módulos');

// 2c. Indexação: só a capa aparece em busca
console.log('Indexação');
const ROBOTS_META = /<meta name="robots" content="noindex, nofollow">/;
['morador.html', 'gestor.html'].forEach(f => ok(ROBOTS_META.test(fs.readFileSync(path.join(RAIZ, f), 'utf8')), `${f} com meta robots noindex, nofollow`));
ok(!/name="robots"/.test(indexHtml), 'index.html continua indexável');
const robotsTxt = fs.existsSync(path.join(RAIZ, 'robots.txt')) ? fs.readFileSync(path.join(RAIZ, 'robots.txt'), 'utf8') : '';
ok(/^Disallow: \/morador\.html$/m.test(robotsTxt) && /^Disallow: \/gestor\.html$/m.test(robotsTxt), 'robots.txt bloqueia morador.html e gestor.html');

// 3. Nenhum travessão nos HTML/JS
console.log('Texto sem travessão');
function listar(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(e => {
    if (e.name === 'node_modules' || e.name.startsWith('.git')) return [];
    const p = path.join(dir, e.name);
    return e.isDirectory() ? listar(p) : [p];
  });
}
const arquivos = listar(RAIZ).filter(f => /\.(html|js)$/.test(f));
const TRAVESSAO = String.fromCharCode(0x2014);
arquivos.forEach(f => ok(!fs.readFileSync(f, 'utf8').includes(TRAVESSAO), 'sem travessão: ' + path.relative(RAIZ, f)));

// 4. Links locais apontam para arquivos existentes
console.log('Links locais');
const htmls = arquivos.filter(f => f.endsWith('.html'));
let totalLinks = 0;
htmls.forEach(f => {
  const html = fs.readFileSync(f, 'utf8');
  const re = /\b(?:href|src)\s*=\s*["']([^"']+)["']/g;
  let m;
  while ((m = re.exec(html))) {
    const url = m[1];
    if (/^(?:[a-z]+:|\/\/|#)/i.test(url) || url.includes('${') || url.includes("'+")) continue;
    const alvo = url.split('#')[0].split('?')[0];
    if (!alvo) continue;
    totalLinks++;
    ok(fs.existsSync(path.resolve(path.dirname(f), alvo)), `${path.relative(RAIZ, f)} -> ${url}`);
  }
});
ok(totalLinks > 0, `${totalLinks} links locais verificados`);

console.log(falhas ? `\n${falhas} verificação(ões) falharam.` : '\nTodas as verificações passaram.');
process.exit(falhas ? 1 : 0);
