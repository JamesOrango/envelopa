# Roteiro do vídeo de apresentação (máximo 5 minutos)

O vídeo deve cobrir, nesta ordem: **(1) o sistema, (2) as tecnologias, (3) o uso de IA e (4) os testes.**
Tempo-alvo: **4 min 30 s**, para sobrar margem.

## Antes de gravar

Deixe abertas, em abas/janelas separadas:

1. A aplicação em produção: https://jamesorango.github.io/envelopa/ (com os dados limpos: DevTools → Application → Local Storage → apagar `envelopa:budget`, ou aba anônima).
2. O repositório no GitHub, na página inicial (README).
3. A página **Actions** do repositório, com a execução mais recente verde aberta (mostra os 3 sistemas operacionais e o deploy).
4. O editor (VS Code) com os arquivos: `src/domain/budget.test.ts`, `src/components/EnvelopeForm.test.tsx`, `e2e/expenses.spec.ts`, `.github/workflows/ci.yml`.
5. Um terminal na pasta do projeto, com fonte grande.

Grave em 1080p (QuickTime, OBS ou a gravação de tela do macOS: ⌘ + Shift + 5). Fale de forma natural; o texto abaixo é um guia, não precisa ser lido literalmente.

---

## 1. O sistema — 0:00 a 1:00

**Tela:** aplicação em produção.

> "Olá, eu sou o Tiago Gonçalves Laranjo e este é o **Envelopa**, meu trabalho prático de Engenharia de Software 2. É um controle de gastos pessoais pelo método de envelopes: eu defino um orçamento mensal por categoria e cada despesa sai de um envelope."

Demonstre, sem pressa (cerca de 40 s):

1. Criar o envelope **Mercado** com **600**. → aparece o cartão "R$ 0,00 de R$ 600,00".
2. Registrar a despesa **Feira**, **120,50**. → o cartão e o resumo atualizam ("Disponível: R$ 479,50").
3. Criar o envelope **Lazer** com **100** e registrar **Show**, **150**. → aparece **Estourado** e "Excedido em R$ 50,00".
4. Clicar em **Mês anterior** e voltar. → "as despesas são filtradas por mês".
5. Recarregar a página. → "os dados ficam salvos no navegador".

> "Tudo isso está publicado no GitHub Pages, com deploy automático a cada push."

## 2. Tecnologias — 1:00 a 1:45

**Tela:** README, seção *Tecnologias* (ou a estrutura de pastas no editor).

> "O sistema é uma aplicação React escrita em TypeScript e construída com Vite. A regra de negócio fica isolada na pasta `domain`, em funções puras, sem React — é isso que facilita testar. Os testes de unidade usam Vitest e Testing Library; os testes end-to-end usam Playwright; a cobertura é medida com o coverage-v8 do Vitest, com um limite mínimo de 80 % que faz o build falhar. O CI/CD é feito com GitHub Actions, rodando em Linux, macOS e Windows, e o deploy vai para o GitHub Pages."

## 3. Uso de IA — 1:45 a 2:30

**Tela:** README, seção *Uso de IA*; depois o histórico de commits no GitHub (mostrar um commit com o `Co-Authored-By`).

> "Usei o Claude Code, da Anthropic, como par de programação no terminal. Primeiro ele me ajudou a analisar o enunciado e montar um checklist dos requisitos; depois, a partir das decisões que eu tomei — o tema, o nome, as funcionalidades, a stack e a plataforma de produção — ele gerou a maior parte do código, dos testes e do pipeline, em passos pequenos. Cada passo foi verificado rodando os testes, o lint e o verificador de tipos antes do commit. Todos os commits com participação da IA têm o trailer `Co-Authored-By`, e a seção *Uso de IA* do README documenta isso. Eu revisei e validei o resultado, criei o repositório e conduzi o deploy."

## 4. Testes — 2:30 a 4:20

**Tela:** editor e terminal.

1. **Teste de unidade do domínio** (`src/domain/budget.test.ts`, ~25 s): mostrar 2 ou 3 testes, por exemplo `rejeita nome duplicado ignorando maiúsculas e minúsculas` e `remove também as despesas do envelope`.
   > "Os testes de unidade testam o domínio pela API pública, um comportamento por teste, com nomes que descrevem o que o sistema faz."
2. **Teste de componente** (`src/components/EnvelopeForm.test.tsx`, ~20 s): mostrar `envia o nome e o orçamento convertido em centavos`.
   > "Os componentes são testados como o usuário os usa: pelo rótulo do campo e pelo botão, com a Testing Library."
3. **Teste end-to-end** (`e2e/expenses.spec.ts`, ~20 s): mostrar `sinaliza o envelope como estourado...`.
   > "Os testes end-to-end rodam no Chromium contra o build de produção, com seletores acessíveis e sem esperas fixas."
4. **Rodar no terminal** (~35 s):
   ```shell
   npm run test:coverage
   ```
   > "São 140 testes de unidade — 102 do domínio e 38 de componentes — e a cobertura fica acima de 95 %, com o mínimo de 80 % exigido na configuração."
   ```shell
   npm run test:e2e
   ```
   > "E 10 testes end-to-end, todos passando."
5. **GitHub Actions** (~20 s): abrir a execução mais recente.
   > "A cada push o GitHub Actions roda tudo isso em Linux, macOS e Windows, publica os relatórios como artefatos e, se tudo passar na `main`, faz o deploy no GitHub Pages."

## 5. Encerramento — 4:20 a 4:40

**Tela:** README (links no topo).

> "Os links do sistema em produção, do repositório, do build no Actions e deste vídeo estão no README e na submissão do Moodle. Obrigado!"

---

## Checklist final

- [ ] Vídeo com no máximo 5 minutos, publicado no YouTube (pode ser *não listado*).
- [ ] Mostrou: sistema, tecnologias, uso de IA e testes.
- [ ] Links para o Moodle: produção, repositório, execução mais recente do Actions (verde) e vídeo.
