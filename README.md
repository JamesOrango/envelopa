# Envelopa

[![CI](https://github.com/JamesOrango/envelopa/actions/workflows/ci.yml/badge.svg)](https://github.com/JamesOrango/envelopa/actions/workflows/ci.yml)

Controle de gastos pessoais por **envelopes**: você define um orçamento mensal para cada categoria (mercado, transporte, lazer...), registra as despesas e acompanha quanto ainda pode gastar em cada envelope.

- **Sistema em produção:** https://jamesorango.github.io/envelopa/
- **Repositório:** https://github.com/JamesOrango/envelopa
- **Builds (GitHub Actions):** https://github.com/JamesOrango/envelopa/actions

> Trabalho prático da disciplina **Engenharia de Software 2** (DCC/UFMG), Prof. André Hora.

![Tela principal do Envelopa com o resumo do mês, os envelopes e as despesas](docs/screenshot.png)

## Integrantes

- Tiago Gonçalves Laranjo — matrícula 2023001557 (trabalho individual)

## Sobre o sistema

O **Envelopa** aplica o método de orçamento por envelopes: cada categoria de gasto recebe um valor mensal e toda despesa "sai" de um envelope. O objetivo é responder, a qualquer momento, "quanto ainda posso gastar com isso neste mês?".

Funcionalidades:

- **Envelopes** — criar envelopes com nome e orçamento mensal, editar o orçamento e excluir (as despesas do envelope são removidas junto).
- **Despesas** — registrar despesas com descrição, valor, data e envelope; excluir despesas.
- **Acompanhamento** — cada envelope mostra o gasto, o valor disponível, o percentual usado e a situação: *Dentro do orçamento*, *Atenção* (a partir de 80 %) ou *Estourado*.
- **Resumo do mês** — orçamento total, gasto total e disponível, com navegação entre meses (as despesas são filtradas pelo mês selecionado; os orçamentos valem para todos os meses).
- **Validações** — nome obrigatório e único, valores monetários no formato brasileiro (`1.234,56`), datas válidas, mensagens de erro claras.
- **Persistência** — os dados ficam salvos no navegador (`localStorage`), de forma versionada; dados corrompidos não quebram a aplicação.

Os valores monetários são tratados como **inteiros em centavos**, evitando erros de ponto flutuante.

## Tecnologias

| Camada | Tecnologia | Por quê |
|---|---|---|
| Linguagem | **TypeScript 5.9** | Tipagem estática em todo o código, inclusive nos testes. |
| Interface | **React 19** + **Vite 7** | Componentes simples e build rápido; a aplicação é uma SPA estática, publicável em qualquer hospedagem. |
| Testes de unidade | **Vitest 4** + **Testing Library** (`@testing-library/react`, `user-event`, `jest-dom`) | Testes rápidos do domínio puro e dos componentes pela interface acessível (como o usuário usa). |
| Testes end-to-end | **Playwright** (Chromium) | Fluxos completos no navegador contra o build de produção. |
| Cobertura | **@vitest/coverage-v8** | Relatório de cobertura (texto, HTML e lcov) com limite mínimo de 80 % que faz o build falhar. |
| Qualidade | **ESLint 9** (typescript-eslint, react-hooks) + `tsc` | Lint e verificação de tipos a cada commit no CI. |
| CI/CD | **GitHub Actions** | Lint, testes, cobertura e e2e em **Linux, macOS e Windows** a cada push; deploy automático após os testes passarem. |
| Produção | **GitHub Pages** | Hospedagem gratuita, publicada pelo próprio pipeline (entrega contínua). |

Estrutura do código:

```
src/
  domain/        regras de negócio puras (sem React): envelopes, despesas, relatórios, dinheiro, datas, persistência
  hooks/         useBudget: liga o domínio ao estado do React e à persistência
  components/    componentes de interface (formulários, cartões, tabela, resumo, navegação de meses)
  App.tsx        composição da tela; recebe armazenamento e relógio por injeção
  test/          suporte aos testes (setup, armazenamento em memória)
e2e/             testes end-to-end (Playwright)
.github/         workflow de CI/CD
scripts/         utilitários (captura de tela para a documentação)
```

A separação entre **domínio puro** e **interface** é o que torna o sistema fácil de testar: as regras são funções sem efeitos colaterais, e a tela apenas as compõe.

## Uso de IA

Este projeto foi desenvolvido com o **Claude Code** (Anthropic, modelo Claude Fable 5.1), usado como par de programação no terminal. Como a IA contribuiu:

- **Planejamento:** análise do enunciado, checklist dos requisitos e proposta de stack e de arquitetura, discutidas e decididas em conversa com o autor (tema do sistema, nome, funcionalidades, tecnologias, plataforma de produção).
- **Implementação:** a partir dessas decisões, a IA gerou a maior parte do código da aplicação, dos testes de unidade e end-to-end, da configuração de cobertura e do pipeline de CI/CD, em passos pequenos, cada um verificado com a execução dos testes, do lint e do verificador de tipos antes de ser commitado.
- **Documentação:** este README e o roteiro do vídeo (`docs/roteiro-video.md`) foram escritos com apoio da IA.
- **Transparência:** todos os commits em que a IA participou trazem o trailer `Co-Authored-By: Claude Fable 5.1 <noreply@anthropic.com>`.

O autor definiu o escopo e as decisões de projeto, revisou e validou o resultado executando a aplicação e os testes, criou o repositório, conduziu a publicação em produção e é o responsável pelo entendimento e pela manutenção do código. Nenhum dado pessoal foi enviado à IA; as dependências foram fixadas em versões estáveis para evitar surpresas no CI.

## Execução dos testes

Pré-requisitos: **Node.js 22+** e npm.

```shell
npm install                        # instala as dependências

npm test                           # testes de unidade e de componentes (Vitest)
npm run test:coverage              # idem, com relatório de cobertura (falha abaixo de 80%)

npx playwright install chromium    # apenas na primeira vez: baixa o navegador
npm run test:e2e                   # testes end-to-end (faz o build e sobe o vite preview)
npm run test:e2e:ui                # modo interativo do Playwright

npm run lint                       # ESLint
npm run typecheck                  # verificação de tipos
npm run dev                        # roda a aplicação em http://localhost:5173
```

O relatório de cobertura em HTML fica em `coverage/index.html`; o relatório do Playwright, em `playwright-report/`. No CI, ambos são publicados como artefatos de cada execução.

### O que é testado

| Tipo | Quantidade | Onde | O que cobre |
|---|---:|---|---|
| Unidade — domínio | 102 | `src/domain/*.test.ts` | Conversão e formatação de dinheiro, datas e meses, identificadores, criação/edição/remoção de envelopes e despesas, validações, cálculos por envelope e resumo mensal, persistência. |
| Unidade — componentes e tela | 38 | `src/components/*.test.tsx`, `src/App.test.tsx` | Formulários, cartão de envelope, navegação de meses e os fluxos principais da tela, pela interface acessível. |
| End-to-end | 10 | `e2e/*.spec.ts` | Criação, edição e exclusão de envelopes; registro e exclusão de despesas; estouro de orçamento; navegação entre meses; persistência após recarregar; validação. |

Cobertura na última execução local: **99,6 % de linhas, 95 % de branches, 98,9 % de funções** (mínimo exigido: 80 %).

### Boas práticas adotadas nos testes

- **Testes pela API pública:** o domínio é testado por suas funções exportadas e os componentes pela interface que o usuário vê (rótulos, papéis, textos), nunca pelo estado interno.
- **Teste de comportamento, nomes descritivos:** cada teste diz o que o sistema faz, em português (`rejeita nome duplicado ignorando maiúsculas e minúsculas`, `sinaliza o envelope como estourado quando as despesas superam o orçamento`).
- **Testes focados e simples:** uma expectativa principal por teste, sem lógica condicional; variações com `it.each`.
- **Sem mocks globais:** o armazenamento e o relógio são injetados (`MemoryStorage`, `now`), o que mantém os testes determinísticos e independentes do ambiente.
- **E2E robustos:** seletores acessíveis (`getByRole`, `getByLabel`), esperas automáticas do Playwright (sem `sleep`), cada teste em um contexto de navegador limpo, novas tentativas apenas no CI.

## CI/CD

O workflow [`.github/workflows/ci.yml`](.github/workflows/ci.yml) roda a cada push e pull request:

1. **`test`** (matriz **ubuntu-latest**, **macos-latest**, **windows-latest**): `npm ci` → lint → testes de unidade com cobertura (limite de 80 %) → instalação do Chromium → testes e2e → upload dos relatórios como artefatos.
2. **`deploy`** (apenas em pushes na `main`, e só se o job `test` passar nos três sistemas): build de produção e publicação no GitHub Pages.

## Versionamento

- Commits pequenos e frequentes, um passo por commit (funcionalidade, teste, configuração ou documentação), com mensagens no padrão [Conventional Commits](https://www.conventionalcommits.org/pt-br/) em português: `feat`, `test`, `ci`, `docs`, `chore`, `style`.
- O pipeline de CI existe desde os primeiros commits, e cada commit foi feito com os testes passando.
- Histórico linear na branch `main`.

## Licença

[MIT](LICENSE).
