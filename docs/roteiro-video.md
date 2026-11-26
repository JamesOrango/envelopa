# Roteiro do vídeo (≈ 3 min, máximo 5)

Cobre, nesta ordem, os 4 pontos exigidos: **sistema, tecnologias, uso de IA e testes.**

## Preparação

Deixe abertas: **(a)** https://jamesorango.github.io/envelopa/ em aba anônima (sem dados); **(b)** o README no GitHub; **(c)** a página **Actions** com a execução verde; **(d)** um terminal na pasta do projeto, fonte grande. Rode `npm run test:coverage` e `npm run test:e2e` uma vez antes, para aquecer o cache. Grave com ⌘ + Shift + 5.

## 1. Sistema — 0:00 a 0:50 · tela (a)

> "Eu sou Tiago Gonçalves Laranjo e este é o **Envelopa**, meu trabalho prático de Engenharia de Software 2: um controle de gastos pessoais por envelopes. Defino um orçamento mensal por categoria e cada despesa sai de um envelope."

Fazer enquanto fala: criar envelope **Mercado / 600** → despesa **Feira / 120,50** (cartão mostra *Disponível: R$ 479,50*) → criar **Lazer / 100** → despesa **Show / 150** (cartão fica **Estourado**) → recarregar a página (dados continuam).

> "Está em produção no GitHub Pages, com deploy automático a cada push."

## 2. Tecnologias — 0:50 a 1:20 · tela (b), seção *Tecnologias*

> "É uma aplicação React em TypeScript, construída com Vite. A regra de negócio fica isolada em funções puras, sem React, o que facilita testar. Testes de unidade com Vitest e Testing Library, end-to-end com Playwright, cobertura com coverage-v8 e mínimo de 80 %. CI/CD no GitHub Actions, em Linux, macOS e Windows, com deploy no GitHub Pages."

## 3. Uso de IA — 1:20 a 1:50 · tela (b), seção *Uso de IA*

> "Usei o Claude Code como par de programação no terminal. Eu defini o tema, as funcionalidades, a stack e a plataforma; a IA gerou a maior parte do código, dos testes e do pipeline em passos pequenos, cada um verificado com testes, lint e verificação de tipos antes do commit. Os commits com participação da IA têm o trailer `Co-Authored-By`, e o README documenta isso. Eu revisei, validei e conduzi o deploy."

## 4. Testes — 1:50 a 3:00 · tela (d), depois (c)

Rodar `npm run test:coverage`:

> "São 140 testes de unidade, 102 do domínio e 38 de componentes, com cobertura acima de 95 %. Cada teste verifica um comportamento, pela API pública ou pela interface acessível, com nome descritivo em português."

Rodar `npm run test:e2e`:

> "E 10 testes end-to-end no Chromium, contra o build de produção, com seletores acessíveis e sem esperas fixas."

Abrir a execução verde no Actions:

> "A cada push, o GitHub Actions roda tudo isso em Linux, macOS e Windows, publica os relatórios como artefatos e, passando na `main`, faz o deploy no GitHub Pages."

## 5. Fim — 3:00

> "Os links do sistema, do repositório, do build e deste vídeo estão no README e no Moodle. Obrigado!"
