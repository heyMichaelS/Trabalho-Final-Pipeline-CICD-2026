# Serviço de Pagamento

Projeto Node.js criado para simular pagamentos, consultar o último pagamento realizado e validar as regras de negócio com testes automatizados. A solução inclui uma pipeline de integração contínua no GitHub Actions com execução por push, execução manual, execução agendada, geração de relatório e publicação do relatório como artefato da pipeline.

## Tecnologias utilizadas

- Node.js
- JavaScript com ES Modules
- Mocha
- Node Assert
- Mochawesome
- GitHub Actions

## Estrutura do projeto

```text
.
|-- .github/
|   `-- workflows/
|       `-- testes.yml
|-- src/
|   `-- servicoPagamento.js
|-- test/
|   |-- pageObjects/
|   |   `-- servicoPagamento.page.js
|   |-- reporters/
|   |   `-- ctrfReporter.cjs
|   `-- servicoPagamento.test.js
|-- .gitignore
|-- package-lock.json
|-- package.json
`-- README.md
```

## Regras da aplicação

A classe principal do projeto é `ServicoDePagamento`, localizada em `src/servicoPagamento.js`.

Ela possui dois métodos:

- `pagar(codigoBarras, empresa, valor)`: registra um pagamento e retorna os dados do pagamento realizado.
- `consultarUltimoPagamento()`: retorna apenas o último pagamento registrado.

Cada pagamento possui as propriedades:

- `codigoBarras`
- `empresa`
- `valor`
- `categoria`

Quando o valor do pagamento for maior que `100.00`, a categoria será `cara`. Quando o valor for menor ou igual a `100.00`, a categoria será `padrão`.

Caso `consultarUltimoPagamento()` seja chamado sem nenhum pagamento realizado, a classe lança o erro `Nenhum pagamento realizado.`.

## Testes automatizados

Os testes ficam na pasta `test` e usam Mocha como executor, Node Assert para validações e um Page Object em `test/pageObjects/servicoPagamento.page.js` para organizar as ações usadas nos cenários.

Cenários cobertos:

- pagamento com valor maior que `100.00` recebe categoria `cara`
- pagamento com valor menor ou igual a `100.00` recebe categoria `padrão`
- consulta retorna apenas o último pagamento realizado
- consulta sem pagamentos lança erro

Para instalar as dependências:

```bash
npm install
```

Para executar os testes:

```bash
npm test
```

Para executar os testes com geração de relatório:

```bash
npm run test:report
```

O relatório HTML é gerado na pasta `mochawesome-report/`.

Para gerar o relatório CTRF usado pelo GitHub Test Reporter:

```bash
npm run test:ctrf
```

O relatório CTRF é gerado em `ctrf/ctrf-report.json`.

## Pipeline de integração contínua

A pipeline está definida em `.github/workflows/testes.yml`.

Ela executa os seguintes passos:

1. Baixa o código do repositório com `actions/checkout`.
2. Configura o Node.js com `actions/setup-node`.
3. Instala as dependências com `npm ci`, garantindo instalação reprodutível a partir do `package-lock.json`.
4. Executa os testes com `npm run test:report`.
5. Gera o relatório CTRF com `npm run test:ctrf`.
6. Publica o relatório CTRF no resumo da execução com `ctrf-io/github-test-reporter`.
7. Publica a pasta `mochawesome-report/` como artefato chamado `relatorio-testes-mochawesome`.

## Atendimento aos requisitos

| Requisito | Como foi atendido |
| --- | --- |
| Trabalho individual | O projeto está documentado como uma entrega individual e pode ser executado de forma independente. |
| Utilizar GitHub Actions | Foi criado o workflow `.github/workflows/testes.yml`. |
| Pipeline executando com sucesso | A pipeline instala dependências, executa os testes e publica o relatório. Após enviar o projeto ao GitHub, a execução deve aparecer na aba `Actions`. |
| Testes automatizados executando com sucesso | Os testes são executados com `npm run test:report`, usando Mocha. |
| Relatório de execução armazenado na pipeline | O relatório Mochawesome é publicado como artefato pelo `actions/upload-artifact`, e o relatório CTRF também é publicado pelo `ctrf-io/github-test-reporter`. |
| Aplicação correta dos conceitos estudados | A solução aplica integração contínua, automação de testes, execução agendada, execução manual e armazenamento de evidências. |
| Uso adequado das ferramentas escolhidas | Node.js, Mocha, Mochawesome e GitHub Actions foram usados de acordo com suas funções no projeto. |
| Documentação completa no README | Este README descreve aplicação, testes, pipeline, formas de execução, relatório e conceitos utilizados. |

## Formas de execução

O workflow contempla três formas de execução:

- `push`: executa automaticamente quando houver push nas branches `main` ou `develop`.
- `workflow_dispatch`: permite execução manual pela aba Actions do GitHub.
- `schedule`: executa automaticamente toda segunda-feira às 09:00 UTC, conforme a expressão cron `0 9 * * 1`.

## Evidências de execução da pipeline

As imagens abaixo documentam as três formas de execução configuradas no GitHub Actions. Em todos os casos, a pipeline `Testes Automatizados` foi executada com status `Success`, gerando os artefatos de relatório da execução.

### Execução por push

Esta execução foi disparada automaticamente após um `push` na branch `main`. A evidência mostra o evento `on: push`, status de sucesso, duração da execução e dois artefatos gerados.

![Execução da pipeline por push](docs/images/pipeline-push.png)

### Execução manual

Esta execução foi iniciada manualmente pela aba `Actions` do GitHub, usando o gatilho `workflow_dispatch`. A evidência mostra o evento `on: workflow_dispatch`, status de sucesso, duração da execução e dois artefatos gerados.

![Execução manual da pipeline](docs/images/pipeline-manual.png)

### Execução agendada

Esta execução foi disparada automaticamente pelo agendamento configurado no workflow, usando o gatilho `schedule`. A evidência mostra o evento `on: schedule`, status de sucesso, duração da execução e dois artefatos gerados.

![Execução agendada da pipeline](docs/images/pipeline-schedule.png)

## Relatórios de testes

A pipeline gera dois relatórios de testes:

- Mochawesome: relatório HTML armazenado como artefato da execução.
- CTRF/GitHub Test Reporter: relatório JSON publicado no resumo da execução do GitHub Actions.

Mesmo que algum teste falhe, as etapas de publicação usam `if: always()` para tentar armazenar e exibir os relatórios da execução.

Para acessar o relatório Mochawesome no GitHub:

1. Abra o repositório no GitHub.
2. Entre na aba `Actions`.
3. Selecione uma execução do workflow `Testes Automatizados`.
4. Baixe o artefato `relatorio-testes-mochawesome`.
5. Abra o arquivo `mochawesome.html` no navegador.

Para acessar o relatório CTRF no GitHub:

1. Abra uma execução do workflow `Testes Automatizados`.
2. Veja o resumo gerado pelo `ctrf-io/github-test-reporter` na página da execução.
3. Baixe o artefato `relatorio-testes-ctrf`, se quiser consultar o JSON gerado.

## Conceitos utilizados

Integração contínua é a prática de validar automaticamente o código sempre que uma alteração é enviada ao repositório. Nesta solução, o GitHub Actions atua como ferramenta de CI, executando os testes em um ambiente limpo e padronizado.

O uso de testes automatizados ajuda a identificar regressões rapidamente. O relatório Mochawesome facilita a leitura do resultado dos testes porque apresenta os cenários executados, tempo de execução, falhas e detalhes em HTML. O relatório CTRF segue um formato padronizado de resultados de teste e permite que o GitHub Test Reporter publique um resumo diretamente na execução da pipeline.

O armazenamento do relatório como artefato permite consultar evidências da execução depois que a pipeline termina, o que é útil para auditoria, entrega acadêmica e análise de falhas.
