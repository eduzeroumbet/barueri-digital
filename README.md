# Barueri Digital

Protótipo navegável de uma plataforma única de gestão inteligente para a Prefeitura de Barueri (SP), com dois lados:

- **App do morador** (`morador.html`): mobile-first. No desktop aparece dentro de uma moldura de celular.
- **Centro de comando do gestor** (`gestor.html`): painel desktop com 17 módulos.

## Módulos do centro de comando

| Rota | Módulo | O que mostra |
| --- | --- | --- |
| `#/visao` | Visão geral | KPIs, mapa, ocorrências ao vivo e atalhos para drones, demandas e retorno |
| `#/retorno` | Investimento e retorno | Cenários conservador e meta, retorno acumulado em 5 anos, alavancas por ano |
| `#/drones` | Drones 24h | 7 bases automáticas, voos animados e feed de missões; aba `#/drones/tributos` com mapeamento aéreo para o IPTU |
| `#/demandas` | Mapa de demandas | Dados reais da Ouvidoria 2025, mapa por bairro com todos os canais, ranking, temas em alta e pauta da visita ao bairro (exporta para PDF pela impressão) |
| `#/agilidade` | Agilidade nas decisões | Calculadora do tempo de resposta, ciclo de decisão de um projeto, vistoria por drone e custo do atraso |
| `#/receita` | Receita e Tributos | Execução 2025, cobrança inteligente do IPTU, dívida ativa e malha fina do ISS |
| `#/transito` | Trânsito inteligente | Câmeras LPR, semáforos adaptativos e alertas de placa |
| `#/escolas` | Escolas conectadas | Link de internet das 107 escolas |
| `#/saude` | Saúde em tempo real | Filas, equipes e insumos das 22 UBS |
| `#/licitacoes` | Licitações | Funil da Lei 14.133 com análise de risco |
| `#/contratos` | Contratos | Vigências, aditivos, garantias e fiscais de contrato; processos e prazos ficam no Jurídico integrado |
| `#/mapa` | Mapa de serviços | Equipamentos públicos e pedidos abertos em camadas |
| `#/indicadores` | Indicadores | Connected Smart Cities e ODS |
| `#/atendimento` | Atendimento ao cidadão | Pedidos, SLA, satisfação e ranking de secretarias |
| `#/juridico` | Jurídico integrado | Dívida ativa real de 2025 (bruto, provisão e líquido, DCA 2025), funil da cobrança no formato do STF (Tema 1.184 e Resolução CNJ 547/2024), execuções com perfil de extinção, prazos do Domicílio Judicial Eletrônico, TCE-SP/Audesp e pareceres, monitor de leis |
| `#/editais` | Editais e oportunidades | Radar de captação com 3 editais reais no topo (PPP de iluminação e cidades inteligentes, Novo PAC Seleções 2026, FEHIDRO Alto Tietê) e itens simulados, filtro por área, calendário do PCA e prazos que não podem falhar (RREO, RGF, DCA, Audesp, SIOPS, SIOPE, CAUC) |
| `#/comunicacao` | Central de avisos | Compor aviso por tema, bairro e canal, prévia no celular, alcance estimado, aprovação em dois níveis para a Defesa Civil, modo eleitoral (Lei 9.504/1997, art. 73, VI, b) e histórico de envios |

## Telas do app do morador

| Rota | Tela |
| --- | --- |
| `morador.html#/inicio` | Início com sino de avisos (contador de não lidos) e atalhos |
| `morador.html#/tributos`, `#/pedidos`, `#/saude`, `#/mais` | Abas do app |
| `morador.html#/avisos` | Avisos por tema, bairro e hora; marcar como lido |
| `morador.html#/avisos/preferencias` | Temas (Defesa Civil sempre ligado), CEP e bairros, canais, descadastro e LGPD |
| `morador.html#/oportunidades` | Vagas do Emprega+, concursos, cursos EAD e chamamentos culturais |
| `morador.html#/oportunidades/empresas` | Licitações abertas com selo ME/EPP (LC 123/2006) |
| `morador.html#/mais/servicos` | Serviços que a prefeitura já oferece, integrados ao Barueri Digital |
| `morador.html#/mais/educacao`, `#/mais/transito`, `#/mais/mapa`, `#/mais/transparencia`, `#/mais/ouvidoria`, `#/mais/wifi` | Demais telas do menu Mais |

Os números de investimento e retorno, do ciclo de decisão e da calculadora de agilidade levam o selo **cálculo a confirmar**: são estimativas da proposta.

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
index.html          capa: proposta, 4 números oficiais, "Barueri não começa do zero", os 17 módulos, jurídico/editais/avisos e "Investimento, não despesa"
morador.html        app do morador (abas Início, Tributos, Pedidos com "No seu bairro", Saúde, Mais; Avisos, Oportunidades e Serviços da cidade)
gestor.html         centro de comando (17 módulos)
assets/
  dados.js          objeto global DADOS: dados reais (com fonte) e simulados (semente fixa)
  comum.js          ícones SVG, formatação pt-BR, selos, tabela com busca/ordenação, mapas, feed ao vivo
  comum.css         identidade visual compartilhada
  morador.js/.css   telas do app do morador
  gestor.js/.css    módulos do centro de comando
  favicon.svg
test/verificar.js   verificações automáticas (npm test)
test/navegador.js   verificação no navegador (npm run test:navegador)
robots.txt          só a capa indexável
.nojekyll           publicação direta no GitHub Pages
```

A navegação usa hash routing: `morador.html#/tributos`, `morador.html#/mais/transito`, `gestor.html#/receita`, `gestor.html#/drones/tributos` etc.

## Dados

`assets/dados.js` separa:

- `DADOS.reais`: população (IBGE), LOA 2026 (Lei Municipal 3.191/2025), execução de receitas 2025 (RREO 6º bimestre, reproduzido no RAG Saúde 2025), dívida ativa em 31/12/2025 (bruto, provisão para perdas e líquido, DCA 2025 no Siconfi), escolas, estudantes, UBS, profissionais de saúde, fibra, Wi-Fi, câmeras e ranking Connected Smart Cities, área do município (65,7 km², Dados Gerais da prefeitura), IPTU 2026 (97.647 imóveis e lançamento de R$ 73.069.050, notícia da prefeitura de 23/01/2026), Ouvidoria 2025 (11.179 manifestações, temas e prazos, Relatório Anual da Ouvidoria Geral) e a referência de Chula Vista (EUA). Cada item tem o campo `fonte`. Também traz `existentes` (o que a prefeitura já oferece e o que o Barueri Digital acrescenta, com fonte) e `editaisReais` (PPP de iluminação e cidades inteligentes, Novo PAC Seleções 2026 e FEHIDRO Alto Tietê).
- `DADOS.simulado`: escolas, UBS, câmeras LPR, semáforos, licitações, contratos, processos, 300 imóveis da cobrança inteligente, malha fina do ISS, indicadores e perfil fictício do morador. Gerados por um pseudoaleatório com semente fixa, então são sempre iguais.
- Dados dos módulos novos (`retorno`, `drones`, `mapeamento`, `demandas`, `entregas`): usam um **segundo** gerador mulberry32 com outra semente, para não mexer na sequência dos dados acima. O teste confere uma impressão digital dos dados antigos. Os dados simulados do jurídico, dos editais, da central de avisos, dos avisos e das oportunidades do morador usam um **terceiro** gerador, pelo mesmo motivo.

Os feeds ao vivo (demandas do cidadão, da saúde e alertas de placa) são gerados no navegador a cada poucos segundos.

## Testes

```bash
npm test
```

Confere que os arquivos principais existem, carrega `dados.js` num contexto `vm` e valida as contagens (107 escolas, 22 UBS, 300 imóveis, 30 licitações, 40 contratos), confere que os dados simulados antigos não mudaram, que as 7 bases de drone e os ~60 imóveis com divergência estão dentro do mapa, que as demandas usam bairros válidos, os números reais novos (97.647, 11.179, 65,7 km², dívida ativa 2025), os blocos `existentes` e `editaisReais`, os 17 módulos no gestor e na capa, as seções novas da capa, as telas novas do morador e as rotas novas no README, verifica que nenhum HTML/JS contém travessão e que todos os links `href`/`src` locais apontam para arquivos existentes. Também confere o `noindex` de `morador.html` e `gestor.html` e o `robots.txt`. Não precisa de navegador.

Verificação no navegador (Playwright com Chromium, precisa de internet para Leaflet, Chart.js e os tiles do mapa):

```bash
npm install && npx playwright install chromium   # uma vez
npm run test:navegador
```

Serve a pasta localmente e abre `gestor.html#/visao`, `#/retorno`, `#/drones` (e a aba de tributos), `#/demandas`, `#/agilidade`, `#/receita`, `#/juridico`, `#/editais`, `#/comunicacao`, `index.html` e `morador.html` (com as telas de mapa, avisos, preferências, oportunidades e serviços da cidade) em 1440x900 e 390x844, direto pela URL e navegando pelo menu. Falha com erro de console, gráfico com altura 0, mapa Leaflet sem tiles ou com tamanho diferente do container, rolagem horizontal, placa com formato válido completo, bases de drone que não somam 7, capa e `#/retorno` com números diferentes, ou cards e CTAs da capa que não sejam links focáveis por teclado. Também testa o modo eleitoral e o alcance da Central de avisos, o selo "Barueri elegível" no radar de editais, a dívida ativa de R$ 343,1 mi e o contador do sino do morador.

## Publicação no GitHub Pages

Publicável a partir da raiz da branch `main` (Settings > Pages > Deploy from a branch > `main` / `root`).

Endereço público: https://barueri.xavante.tech/ (domínio próprio configurado pelo arquivo `CNAME`). Os links entre páginas são relativos, então o site funciona na raiz do domínio.

Proposta e protótipo: Xavante Tech · edu@xavante.tech
