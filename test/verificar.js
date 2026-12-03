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
}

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
