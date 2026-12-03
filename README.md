# Barueri Digital

Protótipo navegável de uma plataforma única de gestão inteligente para a Prefeitura de Barueri (SP), com dois lados:

- **App do morador** (`morador.html`): mobile-first. No desktop aparece dentro de uma moldura de celular.
- **Centro de comando do gestor** (`gestor.html`): painel desktop com 10 módulos.

> **É um protótipo demonstrativo.** Não é um canal oficial da Prefeitura de Barueri e não usa brasão nem logo oficial. Os números marcados com o selo **simulado** são ilustrativos. Os marcados com **fonte oficial** trazem a fonte no tooltip.

## Como rodar

Site 100% estático (HTML, CSS e JS puro, sem etapa de build). Basta servir a pasta:

```bash
python3 -m http.server 8080   # ou: npm start
# abra http://localhost:8080
```

Bibliotecas carregadas por CDN: Leaflet 1.9 (mapas com tiles OpenStreetMap), Chart.js 4 e a fonte Inter (Google Fonts). Os mapas e gráficos precisam de internet.

## Estrutura

```
index.html          capa: proposta, 4 números oficiais, acesso morador/gestor e os 10 módulos
morador.html        app do morador (abas Início, Tributos, Pedidos, Saúde, Mais)
gestor.html         centro de comando (10 módulos)
assets/
  dados.js          objeto global DADOS: dados reais (com fonte) e simulados (semente fixa)
  comum.js          ícones SVG, formatação pt-BR, selos, tabela com busca/ordenação, mapas, feed ao vivo
  comum.css         identidade visual compartilhada
  morador.js/.css   telas do app do morador
  gestor.js/.css    módulos do centro de comando
  favicon.svg
test/verificar.js   verificações automáticas (npm test)
.nojekyll           publicação direta no GitHub Pages
```

A navegação usa hash routing: `morador.html#/tributos`, `morador.html#/mais/transito`, `gestor.html#/receita`, `gestor.html#/contratos/processos` etc.

## Dados

`assets/dados.js` separa:

- `DADOS.reais`: população (IBGE), LOA 2026 (Lei Municipal 3.191/2025), execução de receitas 2025 (RREO 6º bimestre, reproduzido no RAG Saúde 2025), dívida ativa 2024 (Radar Municipal Evoluta, a confirmar no balanço), escolas, estudantes, UBS, profissionais de saúde, fibra, Wi-Fi, câmeras e ranking Connected Smart Cities. Cada item tem o campo `fonte`.
- `DADOS.simulado`: escolas, UBS, câmeras LPR, semáforos, licitações, contratos, processos, 300 imóveis da cobrança inteligente, malha fina do ISS, indicadores e perfil fictício do morador. Gerados por um pseudoaleatório com semente fixa, então são sempre iguais.

Os feeds ao vivo (demandas do cidadão, da saúde e alertas de placa) são gerados no navegador a cada poucos segundos.

## Testes

```bash
npm test
```

Confere que os arquivos principais existem, carrega `dados.js` num contexto `vm` e valida as contagens (107 escolas, 22 UBS, 300 imóveis, 30 licitações, 40 contratos), verifica que nenhum HTML/JS contém travessão e que todos os links `href`/`src` locais apontam para arquivos existentes.

## Publicação no GitHub Pages

Publicável a partir da raiz da branch `main` (Settings > Pages > Deploy from a branch > `main` / `root`).

Endereço público: https://barueri.xavante.tech/ (domínio próprio configurado pelo arquivo `CNAME`). Os links entre páginas são relativos, então o site funciona na raiz do domínio.

Proposta e protótipo: Xavante Tech · edu@xavante.tech
