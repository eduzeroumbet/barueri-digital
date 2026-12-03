/* Barueri Digital: utilidades compartilhadas (ícones, formatação, selos, tabelas, mapas, feed) */
(function (g) {
  'use strict';

  // ---------- ícones SVG inline (traço 2px, grade 24) ----------
  var P = {
    casa: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>',
    moeda: '<circle cx="12" cy="12" r="9"/><path d="M15 9.5c-.5-1-1.6-1.5-3-1.5-1.7 0-3 .9-3 2.1 0 2.9 6 1.4 6 4.3 0 1.2-1.3 2.1-3 2.1-1.4 0-2.6-.6-3-1.6M12 6.5V8m0 8v1.5"/>',
    lista: '<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1"/><circle cx="4.5" cy="12" r="1"/><circle cx="4.5" cy="18" r="1"/>',
    coracao: '<path d="M12 20s-7.5-4.6-9.2-9.3C1.6 7.3 4 4 7.3 4c2 0 3.5 1.1 4.7 2.7C13.2 5.1 14.7 4 16.7 4 20 4 22.4 7.3 21.2 10.7 19.5 15.4 12 20 12 20z"/><path d="M7 11h2.5l1.5-2.5 2 5 1.5-2.5H17"/>',
    grade: '<rect x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.5"/>',
    escola: '<path d="M2 9.5 12 4l10 5.5-10 5.5z"/><path d="M6 12v4.5c0 1.4 2.7 3 6 3s6-1.6 6-3V12M22 9.5V15"/>',
    onibus: '<rect x="4" y="3" width="16" height="14" rx="3"/><path d="M4 10h16M8 17v3M16 17v3"/><circle cx="8" cy="13.5" r=".8"/><circle cx="16" cy="13.5" r=".8"/>',
    carro: '<path d="M5 16V11l2-5h10l2 5v5"/><path d="M3 16h18v3H3zM5 11h14"/><circle cx="7.5" cy="13.5" r=".8"/><circle cx="16.5" cy="13.5" r=".8"/>',
    mapa: '<path d="M9 4 3 6.5v13.5l6-2.5 6 2.5 6-2.5V4l-6 2.5z"/><path d="M9 4v13.5M15 6.5V20"/>',
    wifi: '<path d="M2 8.5a15 15 0 0 1 20 0M5 12a10.5 10.5 0 0 1 14 0M8.5 15.5a5.5 5.5 0 0 1 7 0"/><circle cx="12" cy="19" r="1"/>',
    camera: '<rect x="2.5" y="6.5" width="13" height="10" rx="2"/><path d="m15.5 10 6-3v10l-6-3"/>',
    semaforo: '<rect x="8" y="2.5" width="8" height="19" rx="3"/><circle cx="12" cy="7" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="12" cy="17" r="1.5"/>',
    alerta: '<path d="M12 3 2 20h20z"/><path d="M12 10v4M12 17v.5"/>',
    sino: '<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>',
    busca: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
    relogio: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    grafico: '<path d="M3 3v18h18"/><path d="m7 15 4-4 3 3 5-6"/>',
    barras: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    documento: '<path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8z"/><path d="M14 3v5h5M8.5 13h7M8.5 17h7"/>',
    balanca: '<path d="M12 3v18M7 21h10M4 7h16M6 7l-3 7a3.5 3.5 0 0 0 6 0zM18 7l-3 7a3.5 3.5 0 0 0 6 0z"/>',
    predio: '<path d="M4 21V5l8-3v19M12 21V8l8 3v10M2 21h20M7 8h2M7 12h2M7 16h2M15 13h2M15 17h2"/>',
    usuario: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',
    usuarios: '<circle cx="9" cy="8" r="3.5"/><path d="M2 20c1-3.5 3.6-5.5 7-5.5s6 2 7 5.5"/><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M18 14.8c2 .7 3.3 2.4 4 5.2"/>',
    sair: '<path d="M15 4h4a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-4M10 17l5-5-5-5M15 12H3"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    copiar: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',
    pix: '<path d="M12 2.8 21.2 12 12 21.2 2.8 12z"/><path d="m7.5 7.5 4.5 4.5 4.5-4.5M7.5 16.5l4.5-4.5 4.5 4.5"/>',
    qr: '<rect x="3.5" y="3.5" width="6" height="6" rx="1"/><rect x="14.5" y="3.5" width="6" height="6" rx="1"/><rect x="3.5" y="14.5" width="6" height="6" rx="1"/><path d="M14.5 14.5h2.5v2.5M20.5 14.5v6h-6M17 20.5v0"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    seta: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    voltar: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
    calendario: '<rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
    remedio: '<rect x="3" y="8.5" width="18" height="7" rx="3.5" transform="rotate(-45 12 12)"/><path d="m8.5 8.5 7 7"/>',
    escudo: '<path d="M12 3 4 6v6c0 4.5 3.4 8 8 9 4.6-1 8-4.5 8-9V6z"/><path d="m9 12 2 2 4-4"/>',
    raio: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
    pino: '<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
    telefone: '<path d="M5 3h3.5l1.5 4.5-2.2 1.4a12 12 0 0 0 7.3 7.3l1.4-2.2L21 15.5V19a2 2 0 0 1-2 2A17 17 0 0 1 3 5a2 2 0 0 1 2-2z"/>',
    megafone: '<path d="M3 10v4a1 1 0 0 0 1 1h3l9 5V4L7 9H4a1 1 0 0 0-1 1zM19.5 9a4 4 0 0 1 0 6M7 15l1.5 5.5"/>',
    olho: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    lixo: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
    arvore: '<path d="M12 22v-6M12 2 6 10h3l-4 6h14l-4-6h3z"/>',
    lampada: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.3 1 2.1v.5h5V16c0-.8.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>',
    obra: '<path d="M2 20h20M4 20l3-12h10l3 12M8.5 8 10 3h4l1.5 5M6 14h12"/>',
    tendencia: '<path d="m3 17 6-6 4 4 8-8"/><path d="M15 7h6v6"/>',
    queda: '<path d="m3 7 6 6 4-4 8 8"/><path d="M15 17h6v-6"/>',
    filtro: '<path d="M3 5h18l-7 8.5V20l-4-2v-4.5z"/>',
    martelo: '<path d="m14 4 6 6M11.5 6.5l6 6M8 10l6 6M3 21l7.5-7.5M13 3l8 8-3 3-8-8z"/>',
    alvo: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
    estrela: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    ambulancia: '<path d="M2 16V7a1 1 0 0 1 1-1h11v10M14 9h4l3 4v3h-7"/><circle cx="6.5" cy="17.5" r="1.8"/><circle cx="17.5" cy="17.5" r="1.8"/><path d="M8 9v4M6 11h4"/>',
    caixa: '<path d="M3 7.5 12 3l9 4.5v9L12 21l-9-4.5z"/><path d="m3 7.5 9 4.5 9-4.5M12 12v9"/>',
    camada: '<path d="M12 3 2 8.5l10 5.5 10-5.5z"/><path d="m2 13 10 5.5L22 13"/>',
    servidor: '<rect x="3" y="4" width="18" height="7" rx="1.5"/><rect x="3" y="13" width="18" height="7" rx="1.5"/><path d="M7 7.5h.01M7 16.5h.01"/>',
    chip: '<rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/>',
    gota: '<path d="M12 3s-6 6.5-6 11a6 6 0 0 0 12 0c0-4.5-6-11-6-11z"/>',
    foto: '<rect x="3" y="5" width="18" height="15" rx="2"/><circle cx="12" cy="12.5" r="3.5"/><path d="M8 5l1.5-2h5L16 5"/>',
    seringa: '<path d="m18 2 4 4M20 4l-9.5 9.5M14 4l6 6M15.5 8.5 7 17l-3 1 1-3 8.5-8.5M4 20l-2 2"/>',
    globo: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.5 3.8 5.5 3.8 9S14.5 18.5 12 21c-2.5-2.5-3.8-5.5-3.8-9S9.5 5.5 12 3z"/>',
    livro: '<path d="M4 4.5A1.5 1.5 0 0 1 5.5 3H20v15H5.5A1.5 1.5 0 0 0 4 19.5zM4 19.5A1.5 1.5 0 0 0 5.5 21H20"/>',
    selo: '<circle cx="12" cy="9" r="6"/><path d="m8.5 14-1.5 7 5-2.5 5 2.5-1.5-7"/><path d="m9.5 9 1.8 1.8L14.8 7.5"/>',
    drone: '<rect x="9.5" y="9.5" width="5" height="5" rx="1.2"/><path d="m9.5 9.5-3-3M14.5 9.5l3-3M9.5 14.5l-3 3M14.5 14.5l3 3"/><circle cx="5.5" cy="5.5" r="2.5"/><circle cx="18.5" cy="5.5" r="2.5"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/>',
    retorno: '<path d="M20 11a8 8 0 0 0-14.3-4.9L4 8"/><path d="M4 3.5V8h4.5"/><path d="M4 13a8 8 0 0 0 14.3 4.9L20 16"/><path d="M20 20.5V16h-4.5"/><path d="M12 8.5v7M14 10c-.3-.6-1-1-2-1-1.1 0-2 .6-2 1.4 0 1.9 4 1 4 2.9 0 .8-.9 1.4-2 1.4-1 0-1.7-.4-2-1"/>',
    agilidade: '<circle cx="12" cy="13.5" r="8"/><path d="M10 2.5h4M12 2.5v3M18.5 6.5 20 5"/><path d="m12.8 9.5-2.6 4.2h3.6l-2.6 4.2"/>',
    radar: '<circle cx="12" cy="12" r="9"/><path d="M12 7a5 5 0 1 0 5 5"/><path d="m12 12 6.4-6.4"/><circle cx="12" cy="12" r="1"/>',
    mensagem: '<path d="M5 4.5h14a1.5 1.5 0 0 1 1.5 1.5v9a1.5 1.5 0 0 1-1.5 1.5H10l-5 4v-4a1.5 1.5 0 0 1-1.5-1.5V6A1.5 1.5 0 0 1 5 4.5z"/><path d="M8 9h8M8 12.5h5"/>',
    chuva: '<path d="M7 15a4.5 4.5 0 1 1 1.1-8.9A5.5 5.5 0 0 1 18.5 8a3.5 3.5 0 0 1-.5 7z"/><path d="m8 18-1 2.5M12 18l-1 2.5M16 18l-1 2.5"/>',
    maleta: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M3 12.5h18M11 12.5v2h2v-2"/>',
    celular: '<rect x="6.5" y="2.5" width="11" height="19" rx="2.5"/><path d="M10.5 18.5h3"/>',
    carimbo: '<path d="M9.5 3.5h5l-1 6.5h-3z"/><path d="M5 13.5a3.5 3.5 0 0 1 3.5-3.5h7a3.5 3.5 0 0 1 3.5 3.5V16H5zM4 20.5h16"/>',
    externo: '<path d="M14 4h6v6M20 4l-9 9"/><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>'
  };
  // tamanho fixo (padrão 20px) nos atributos do SVG, para nunca crescer sem CSS; classes específicas ampliam
  function svgIcone(nome, tam) {
    var t = tam || 20;
    return '<svg width="' + t + '" height="' + t + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + (P[nome] || P.grade) + '</svg>';
  }
  function icone(nome, cls, tam) {
    return '<span class="ic ' + (cls || '') + '" aria-hidden="true"' + (tam ? ' style="width:' + tam + 'px;height:' + tam + 'px"' : '') + '>' + svgIcone(nome, tam) + '</span>';
  }
  function hidratarIcones(raiz) {
    (raiz || document).querySelectorAll('[data-i]').forEach(function (el) {
      if (el.dataset.feito) return;
      el.dataset.feito = '1';
      el.classList.add('ic');
      el.setAttribute('aria-hidden', 'true');
      el.innerHTML = svgIcone(el.dataset.i, +el.dataset.tam || 0);
    });
  }

  // ---------- formatação pt-BR ----------
  var fBRL = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
  var fBRL0 = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });
  var fNum = new Intl.NumberFormat('pt-BR');
  function brl(v, centavos) { return (centavos === false ? fBRL0 : fBRL).format(v); }
  function num(v, casas) { return new Intl.NumberFormat('pt-BR', { minimumFractionDigits: casas || 0, maximumFractionDigits: casas || 0 }).format(v); }
  function pct(v, casas) { return num(v, casas === undefined ? 1 : casas) + '%'; }
  function compacto(v) {
    var a = Math.abs(v);
    if (a >= 1e9) return 'R$ ' + num(v / 1e9, 2) + ' bi';
    if (a >= 1e6) return 'R$ ' + num(v / 1e6, 1) + ' mi';
    if (a >= 1e3) return 'R$ ' + num(v / 1e3, 0) + ' mil';
    return brl(v);
  }
  function data(iso) { var p = iso.split('-'); return p[2] + '/' + p[1] + '/' + p[0]; }
  function hora(d) { return (d || new Date()).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', second: '2-digit' }); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  // ---------- selos ----------
  function seloSim() { return '<span class="selo sim" title="Dado ilustrativo, gerado para o protótipo">simulado</span>'; }
  function seloCalc() { return '<span class="selo sim" title="Estimativa da proposta, a confirmar com os dados da prefeitura">cálculo a confirmar</span>'; }
  function seloReal(fonte) { return '<span class="selo real" tabindex="0" data-tip="Fonte: ' + esc(fonte) + '" aria-label="Fonte oficial: ' + esc(fonte) + '">fonte oficial</span>'; }
  // selo da capa: title com o documento e a data; com URL oficial conhecida, vira link para a fonte
  function seloFonte(fonte, url) {
    var at = ' data-tip="Fonte: ' + esc(fonte) + '" title="' + esc(fonte) + '"';
    if (!url) return '<span class="selo real" tabindex="0"' + at + ' aria-label="Fonte oficial: ' + esc(fonte) + '">fonte oficial</span>';
    return '<a class="selo real" href="' + esc(url) + '" target="_blank" rel="noopener"' + at + ' aria-label="Fonte oficial: ' + esc(fonte) + ' (abre em nova aba)">fonte oficial</a>';
  }

  // ---------- toast e modal ----------
  function toast(msg) {
    var area = document.querySelector('.toast-area');
    if (!area) { area = document.createElement('div'); area.className = 'toast-area'; area.setAttribute('role', 'status'); document.body.appendChild(area); }
    var t = document.createElement('div');
    t.className = 'toast';
    t.innerHTML = icone('check') + '<span>' + esc(msg) + '</span>';
    area.appendChild(t);
    setTimeout(function () { t.remove(); }, 3200);
  }
  function modal(titulo, html, aoAbrir) {
    var f = document.createElement('div');
    f.className = 'modal-fundo';
    f.innerHTML = '<div class="modal" role="dialog" aria-modal="true" aria-label="' + esc(titulo) + '"><h3><span>' + esc(titulo) + '</span><button class="fechar" aria-label="Fechar">' + icone('x') + '</button></h3><div class="modal-corpo">' + html + '</div></div>';
    function fechar() { f.remove(); document.removeEventListener('keydown', tecla); }
    function tecla(e) { if (e.key === 'Escape') fechar(); }
    f.addEventListener('click', function (e) { if (e.target === f || e.target.closest('.fechar') || e.target.closest('[data-fechar]')) fechar(); });
    document.addEventListener('keydown', tecla);
    document.body.appendChild(f);
    if (aoAbrir) aoAbrir(f.querySelector('.modal-corpo'), fechar);
    return fechar;
  }
  function copiar(texto, msg) {
    function ok() { toast(msg || 'Copiado para a área de transferência'); }
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(texto).then(ok, ok);
    else { var t = document.createElement('textarea'); t.value = texto; document.body.appendChild(t); t.select(); try { document.execCommand('copy'); } catch (e) { /* sem suporte */ } t.remove(); ok(); }
  }

  // ---------- tabela com busca, filtros e ordenação ----------
  function tabela(el, cfg) {
    var estado = { dados: cfg.dados.slice(), busca: '', filtros: {}, ordem: cfg.ordem || null };
    var idBase = 't' + Math.random().toString(36).slice(2, 8);
    var barra = '<div class="tabela-barra">';
    if (cfg.busca !== false) barra += '<input class="entrada" type="search" placeholder="' + (cfg.placeholder || 'Buscar...') + '" aria-label="Buscar na tabela" id="' + idBase + 'b">';
    (cfg.filtros || []).forEach(function (f, i) {
      barra += '<select class="entrada" data-f="' + i + '" aria-label="' + esc(f.rotulo) + '"><option value="">' + esc(f.rotulo) + ': todos</option>' +
        f.opcoes.map(function (o) { var v = typeof o === 'object' ? o.valor : o; var r = typeof o === 'object' ? o.rotulo : o; return '<option value="' + esc(v) + '">' + esc(r) + '</option>'; }).join('') + '</select>';
    });
    barra += '<span class="contagem"></span></div>';
    el.innerHTML = barra + '<div class="tabela-wrap"' + (cfg.altura ? ' style="max-height:' + cfg.altura + 'px"' : '') + '><table class="tabela"><thead><tr>' +
      cfg.colunas.map(function (c, i) { return '<th data-c="' + i + '" class="' + (c.dir ? 'dir' : '') + '" scope="col">' + esc(c.titulo) + '<span class="seta">&#9650;&#9660;</span></th>'; }).join('') +
      '</tr></thead><tbody></tbody></table></div>';
    var tbody = el.querySelector('tbody');
    var contagem = el.querySelector('.contagem');
    function valorOrd(c, row) { return c.ordenar ? c.ordenar(row) : row[c.chave]; }
    function texto(row) { return cfg.colunas.map(function (c) { var v = row[c.chave]; return Array.isArray(v) ? v.join(' ') : v; }).join(' ').toLowerCase(); }
    function render() {
      var q = estado.busca.toLowerCase();
      var lista = estado.dados.filter(function (row) {
        if (q && texto(row).indexOf(q) < 0) return false;
        for (var k in estado.filtros) {
          var f = cfg.filtros[k];
          if (estado.filtros[k] !== '' && !f.teste(row, estado.filtros[k])) return false;
        }
        return true;
      });
      if (estado.ordem) {
        var c = cfg.colunas[estado.ordem.col];
        lista.sort(function (a, b) {
          var va = valorOrd(c, a), vb = valorOrd(c, b);
          if (typeof va === 'string') return va.localeCompare(vb, 'pt-BR') * estado.ordem.dir;
          return ((va === null ? -Infinity : va) - (vb === null ? -Infinity : vb)) * estado.ordem.dir;
        });
      }
      el.querySelectorAll('th').forEach(function (th) {
        var on = estado.ordem && +th.dataset.c === estado.ordem.col;
        th.classList.toggle('ord', !!on);
        th.querySelector('.seta').innerHTML = on ? (estado.ordem.dir > 0 ? '&#9650;' : '&#9660;') : '&#9650;&#9660;';
        th.setAttribute('aria-sort', on ? (estado.ordem.dir > 0 ? 'ascending' : 'descending') : 'none');
      });
      contagem.textContent = num(lista.length) + ' de ' + num(estado.dados.length) + ' registros';
      tbody.innerHTML = lista.length ? lista.map(function (row, i) {
        return '<tr data-idx="' + estado.dados.indexOf(row) + '">' + cfg.colunas.map(function (c) {
          var v = row[c.chave];
          return '<td class="' + (c.dir ? 'dir num' : '') + '">' + (c.fmt ? c.fmt(v, row) : esc(v === null || v === undefined ? '' : v)) + '</td>';
        }).join('') + '</tr>';
      }).join('') : '<tr><td class="vazio" colspan="' + cfg.colunas.length + '">Nenhum registro encontrado</td></tr>';
      hidratarIcones(tbody);
      if (cfg.aoRender) cfg.aoRender(tbody, lista);
    }
    var busca = el.querySelector('input[type=search]');
    if (busca) busca.addEventListener('input', function () { estado.busca = busca.value.trim(); render(); });
    el.querySelectorAll('select[data-f]').forEach(function (s) { s.addEventListener('change', function () { estado.filtros[s.dataset.f] = s.value; render(); }); });
    el.querySelector('thead').addEventListener('click', function (e) {
      var th = e.target.closest('th'); if (!th) return;
      var col = +th.dataset.c;
      estado.ordem = estado.ordem && estado.ordem.col === col ? { col: col, dir: -estado.ordem.dir } : { col: col, dir: cfg.colunas[col].dir ? -1 : 1 };
      render();
    });
    render();
    return {
      atualizar: function (novos) { estado.dados = novos.slice(); render(); },
      dados: function () { return estado.dados; },
      definirFiltro: function (i, v) { var s = el.querySelector('select[data-f="' + i + '"]'); if (s) { s.value = v; estado.filtros[i] = v; render(); } }
    };
  }

  // ---------- mapas (Leaflet) ----------
  // no celular: um dedo rola a página; o mapa move e amplia com dois dedos (pinça)
  function criarMapa(el, opts) {
    if (!g.L) { el.innerHTML = '<div style="padding:20px;color:#64748B">Mapa indisponível sem conexão com a internet.</div>'; return null; }
    var o = opts || {};
    var celular = L.Browser.mobile;
    var m = L.map(el, { zoomControl: true, scrollWheelZoom: !celular && o.scroll !== false, dragging: !celular, touchZoom: true, attributionControl: true }).setView(o.centro || DADOS.mapa.centro, o.zoom || DADOS.mapa.zoom);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '&copy; colaboradores do OpenStreetMap' }).addTo(m);
    if (celular) {
      var aviso = L.control({ position: 'bottomleft' });
      aviso.onAdd = function () { var d = L.DomUtil.create('div', 'aviso-dedos'); d.textContent = 'Use dois dedos para mover o mapa'; return d; };
      aviso.addTo(m);
    }
    // recalcula o tamanho assim que o container fica visível e sempre que ele muda de tamanho
    var ativo = true;
    function ajustar() { if (ativo && el.isConnected && el.clientWidth && el.clientHeight) m.invalidateSize(); }
    requestAnimationFrame(ajustar);
    setTimeout(ajustar, 60);
    var ro = g.ResizeObserver ? new ResizeObserver(ajustar) : null;
    if (ro) ro.observe(el);
    m.on('unload', function () { ativo = false; if (ro) ro.disconnect(); });
    return m;
  }
  function ponto(lat, lng, cor, raio, popup) {
    var c = L.circleMarker([lat, lng], { radius: raio || 6, color: '#fff', weight: 2, fillColor: cor, fillOpacity: .95 });
    if (popup) c.bindPopup(popup);
    return c;
  }
  // camadas: [{id, nome, cor, grupo (L.LayerGroup), on}]
  function controleCamadas(mapa, container, camadas) {
    container.classList.add('legenda-mapa');
    container.innerHTML = camadas.map(function (c) {
      return '<button type="button" class="camada' + (c.on ? ' on' : '') + '" data-id="' + c.id + '" aria-pressed="' + !!c.on + '"><span class="ponto" style="background:' + c.cor + '"></span>' + esc(c.nome) + '</button>';
    }).join('');
    camadas.forEach(function (c) { if (c.on) c.grupo.addTo(mapa); });
    container.addEventListener('click', function (e) {
      var b = e.target.closest('.camada'); if (!b) return;
      var c = camadas.filter(function (x) { return x.id === b.dataset.id; })[0];
      var on = !b.classList.contains('on');
      b.classList.toggle('on', on); b.setAttribute('aria-pressed', on);
      if (on) c.grupo.addTo(mapa); else mapa.removeLayer(c.grupo);
    });
  }
  function corStatus(s) { return s === 'online' ? '#10B981' : (s === 'instável' ? '#F59E0B' : '#EF4444'); }
  function classeStatus(s) { return s === 'online' ? 'ok' : (s === 'instável' ? 'alerta' : 'critico'); }

  // ---------- gráficos ----------
  var CORES = ['#1D4ED8', '#10B981', '#F59E0B', '#7C3AED', '#0891B2', '#DB2777', '#EA580C', '#94A3B8'];
  function configurarGraficos() {
    if (!g.Chart) return false;
    Chart.defaults.font.family = 'Inter, system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif';
    Chart.defaults.font.size = 12;
    Chart.defaults.color = '#475569';
    Chart.defaults.borderColor = '#EEF2F7';
    Chart.defaults.plugins.legend.labels.usePointStyle = true;
    Chart.defaults.plugins.legend.labels.boxWidth = 8;
    Chart.defaults.plugins.tooltip.backgroundColor = '#0B2545';
    Chart.defaults.plugins.tooltip.padding = 10;
    Chart.defaults.plugins.tooltip.cornerRadius = 8;
    Chart.defaults.maintainAspectRatio = false;
    return true;
  }
  var graficos = {};
  function grafico(id, cfg) {
    if (!g.Chart) return null;
    var el = document.getElementById(id);
    if (!el) return null;
    if (graficos[id]) graficos[id].destroy();
    graficos[id] = new Chart(el, cfg);
    return graficos[id];
  }
  function destruirGraficos() { Object.keys(graficos).forEach(function (id) { graficos[id].destroy(); delete graficos[id]; }); }

  // ---------- QR code ilustrativo em SVG (não escaneável) ----------
  function qrSvg(texto, tam) {
    var n = 29, h = 2166136261;
    for (var i = 0; i < texto.length; i++) { h ^= texto.charCodeAt(i); h = Math.imul(h, 16777619); }
    var r = (function (a) { return function () { a = (a + 0x6D2B79F5) | 0; var t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; })(h);
    function finder(x, y) { return '<rect x="' + x + '" y="' + y + '" width="7" height="7" fill="#0B2545"/><rect x="' + (x + 1) + '" y="' + (y + 1) + '" width="5" height="5" fill="#fff"/><rect x="' + (x + 2) + '" y="' + (y + 2) + '" width="3" height="3" fill="#0B2545"/>'; }
    function reservado(x, y) { return (x < 8 && y < 8) || (x > n - 9 && y < 8) || (x < 8 && y > n - 9); }
    var mods = '';
    for (var y = 0; y < n; y++) for (var x = 0; x < n; x++) {
      if (reservado(x, y)) continue;
      if (x === 6 || y === 6 ? (x + y) % 2 === 0 : r() < 0.48) mods += 'M' + x + ' ' + y + 'h1v1h-1z';
    }
    return '<svg viewBox="-2 -2 ' + (n + 4) + ' ' + (n + 4) + '" width="' + (tam || 200) + '" height="' + (tam || 200) + '" role="img" aria-label="QR code Pix ilustrativo" shape-rendering="crispEdges"><rect x="-2" y="-2" width="' + (n + 4) + '" height="' + (n + 4) + '" fill="#fff"/>' +
      finder(0, 0) + finder(n - 7, 0) + finder(0, n - 7) + '<path d="' + mods + '" fill="#0B2545"/></svg>';
  }
  function crc16(s) {
    var crc = 0xFFFF;
    for (var i = 0; i < s.length; i++) { crc ^= s.charCodeAt(i) << 8; for (var j = 0; j < 8; j++) crc = (crc & 0x8000) ? ((crc << 1) ^ 0x1021) & 0xFFFF : (crc << 1) & 0xFFFF; }
    return crc.toString(16).toUpperCase().padStart(4, '0');
  }
  function campo(id, v) { return id + String(v.length).padStart(2, '0') + v; }
  function pixCopiaCola(valor, txid) {
    var conta = campo('00', 'br.gov.bcb.pix') + campo('01', 'pix@barueridigital.exemplo');
    var s = campo('00', '01') + campo('26', conta) + campo('52', '0000') + campo('53', '986') + campo('54', valor.toFixed(2)) +
      campo('58', 'BR') + campo('59', 'BARUERI DIGITAL EXEMPLO') + campo('60', 'BARUERI') + campo('62', campo('05', txid)) + '6304';
    return s + crc16(s);
  }

  // ---------- geradores para o feed em tempo real ----------
  function sortear(l) { return l[Math.floor(Math.random() * l.length)]; }
  function embaralhar(l) { var a = l.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function minutosAtras(min) { return new Date(Date.now() - min * 60000); }
  // mantém só o item mais recente de cada tipo (a lista já vem do mais novo para o mais antigo)
  function unicosPorTipo(lista, tipo, max) {
    var vistos = {};
    return lista.filter(function (x) { var k = tipo(x); if (vistos[k]) return false; vistos[k] = true; return true; }).slice(0, max || lista.length);
  }
  // placa simulada sempre mascarada: nunca exibe uma placa de formato válido completo (ex.: SDW•••8)
  var MASCARA = '•••';
  function mascararPlaca(p) { var s = String(p).replace(/[^A-Za-z0-9]/g, '').toUpperCase(); return s.slice(0, 3) + MASCARA + s.slice(-1); }
  var ICONE_CAT = { 'Buraco na via': 'obra', 'Iluminação pública': 'lampada', 'Poda de árvore': 'arvore', 'Entulho e descarte': 'lixo', 'Falta de medicamento': 'remedio', 'Solicitação de vaga em creche': 'escola' };
  // prioridade fixa por tipo de evento
  var PRIO_CAT = { 'Buraco na via': 'média', 'Iluminação pública': 'média', 'Poda de árvore': 'baixa', 'Entulho e descarte': 'baixa', 'Falta de medicamento': 'alta', 'Solicitação de vaga em creche': 'baixa' };
  var PRIO_SAUDE = { 'Falta de insumo': 'média', 'Equipamento quebrado': 'média', 'Transferência': 'alta' };
  // quando (Date) e o tipo são opcionais: sem eles, hora atual e tipo sorteado
  function gerarDemanda(quando, categoria) {
    var d = quando || new Date();
    var cat = categoria || sortear(DADOS.modelosFeed.cidadao);
    var b = sortear(DADOS.bairros);
    return {
      categoria: cat, icone: ICONE_CAT[cat] || 'alerta', bairro: b.nome, prioridade: PRIO_CAT[cat] || 'média',
      lat: b.lat + (Math.random() - .5) * 0.012, lng: b.lng + (Math.random() - .5) * 0.012,
      protocolo: '156-2026-' + String(Math.floor(88000 + Math.random() * 9000)),
      hora: hora(d), ts: d.getTime(), canal: sortear(['App', 'App', 'WhatsApp', 'Telefone 156'])
    };
  }
  function gerarDemandaSaude(quando, modelo) {
    var d = quando || new Date();
    var m = modelo || sortear(DADOS.modelosFeed.saude);
    var u = sortear(DADOS.simulado.ubs);
    return { tipo: m.tipo, texto: sortear(m.textos), ubs: u.nome, prioridade: PRIO_SAUDE[m.tipo] || 'média', hora: hora(d), ts: d.getTime(), icone: m.tipo === 'Transferência' ? 'ambulancia' : (m.tipo === 'Falta de insumo' ? 'caixa' : 'alerta') };
  }
  function gerarPlaca(quando, modelo) {
    var d = quando || new Date();
    var m = modelo || sortear(DADOS.modelosFeed.placas);
    var c = sortear(DADOS.simulado.cameras);
    var L1 = 'ABCDEFGHJKLMNPRSTUVWXYZ';
    var placa = L1[Math.floor(Math.random() * 23)] + L1[Math.floor(Math.random() * 23)] + L1[Math.floor(Math.random() * 23)] + MASCARA + Math.floor(Math.random() * 10);
    return { tipo: m.tipo, grave: m.grave, placa: placa, camera: c.id, via: c.via, lat: c.lat, lng: c.lng, hora: hora(d), ts: d.getTime() };
  }

  // ---------- investimento e retorno: números e textos únicos para a capa e o gestor ----------
  function resumoRetorno() {
    var C = DADOS.simulado.retorno.cenarios;
    function s(l) { return l.reduce(function (a, v) { return a + v; }, 0); }
    function tot(c) { var inv = s(c.investimento), ret = s(c.retorno); return { inv: inv, ret: ret, liq: ret - inv, mult: ret / inv }; }
    function mi(v) { return 'R$ ' + num(v, 1) + ' mi'; }
    var c = tot(C.conservador), m = tot(C.meta);
    return {
      conservador: c, meta: m,
      multiplo: 'R$ ' + num(c.mult, 1) + ' a R$ ' + num(m.mult, 1),
      base: 'Investimento de ' + mi(c.inv) + ' (conservador) a ' + mi(m.inv) + ' (meta) em 5 anos; retorno de ' + mi(c.ret) + ' a ' + mi(m.ret) + '.',
      cenarios: 'O conservador junta custo alto com ganho baixo; a meta, custo baixo com ganho alto.',
      curta: 'Investimento de R$ ' + num(m.inv) + ' a ' + num(c.inv) + ' mi em 5 anos, retorno de R$ ' + num(c.ret) + ' a ' + num(m.ret) + ' mi',
      fontes: 'ISS, IPTU por drone, dívida ativa e compras'
    };
  }
  // agenda chamadas em intervalos aleatórios entre min e max segundos
  function aCada(minS, maxS, fn) {
    var ativo = true;
    (function prox() { setTimeout(function () { if (!ativo) return; fn(); prox(); }, (minS + Math.random() * (maxS - minS)) * 1000); })();
    return function () { ativo = false; };
  }

  // ---------- roteamento por hash ----------
  function rotear(padrao, aoMudar) {
    function ler() { var h = location.hash.replace(/^#\/?/, ''); var p = h.split('/'); return { rota: p[0] || padrao, sub: p[1] || '' }; }
    window.addEventListener('hashchange', function () { aoMudar(ler()); });
    aoMudar(ler());
  }

  g.BD = {
    icone: icone, hidratarIcones: hidratarIcones,
    brl: brl, num: num, pct: pct, compacto: compacto, data: data, hora: hora, esc: esc,
    seloSim: seloSim, seloReal: seloReal, seloFonte: seloFonte, seloCalc: seloCalc,
    toast: toast, modal: modal, copiar: copiar,
    tabela: tabela,
    criarMapa: criarMapa, ponto: ponto, controleCamadas: controleCamadas, corStatus: corStatus, classeStatus: classeStatus,
    CORES: CORES, configurarGraficos: configurarGraficos, grafico: grafico, destruirGraficos: destruirGraficos,
    qrSvg: qrSvg, pixCopiaCola: pixCopiaCola,
    gerarDemanda: gerarDemanda, gerarDemandaSaude: gerarDemandaSaude, gerarPlaca: gerarPlaca, aCada: aCada, sortear: sortear,
    embaralhar: embaralhar, minutosAtras: minutosAtras, unicosPorTipo: unicosPorTipo, mascararPlaca: mascararPlaca,
    resumoRetorno: resumoRetorno,
    rotear: rotear
  };
  // hidrata já o que foi lido (scripts ficam no fim do body), evitando salto de layout; o resto no DOMContentLoaded
  hidratarIcones();
  document.addEventListener('DOMContentLoaded', function () { hidratarIcones(); });
})(window);
