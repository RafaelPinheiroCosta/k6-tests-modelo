# Projeto Modelo de Testes de Performance com k6

Este projeto foi criado como material didático para ensinar testes de performance usando **k6** em uma API Java Spring Boot com autenticação JWT.

A API usada como referência possui endpoints de autenticação e usuários:

- `POST /auth/login`
- `GET /auth/me`
- `GET /usuarios`
- `POST /usuarios/cadastro`

O objetivo não é apenas executar scripts, mas entender **o que cada tipo de teste mede**, **como interpretar os resultados** e **como organizar testes de performance em um projeto real**.

---

## 1. O que é k6?

O **k6** é uma ferramenta de teste de performance, carga e stress. Ele permite simular usuários virtuais acessando uma aplicação e medir como a API responde sob diferentes cenários.

Diferente do Playwright ou Selenium, o k6 **não abre navegador**. Ele faz requisições diretamente para a API.

Fluxo simplificado:

```txt
k6
↓
requisições HTTP
↓
API Spring Boot
↓
respostas
↓
métricas de performance
```

---

## 2. Para que serve teste de performance?

Teste de performance serve para responder perguntas como:

- A API responde rápido?
- Quantos usuários simultâneos ela suporta?
- Em que ponto começa a ficar lenta?
- Qual endpoint é mais pesado?
- O sistema falha sob carga?
- O tempo de resposta está dentro do limite aceitável?

---

## 3. Conceitos fundamentais do k6

### VU — Virtual User

VU significa **usuário virtual**.

Exemplo:

```js
vus: 5
```

Significa que o k6 vai simular 5 usuários executando o script ao mesmo tempo.

---

### Iteration

Uma iteração é uma execução completa da função principal:

```js
export default function () {
  // fluxo do usuário
}
```

Se dentro dela existem 3 requisições, cada iteração executa as 3 requisições.

---

### Check

`check` é uma validação funcional.

Exemplo:

```js
check(response, {
  'status 200': (r) => r.status === 200,
});
```

Isso verifica se a resposta veio com HTTP 200.

Importante: `check` não é igual a threshold. O check valida comportamento. O threshold define critério de aprovação de performance.

---

### Threshold

Threshold é um critério de aprovação/reprovação.

Exemplo:

```js
thresholds: {
  http_req_failed: ['rate<0.01'],
  http_req_duration: ['p(95)<1000'],
}
```

Significa:

```txt
menos de 1% de falha
95% das requisições abaixo de 1000ms
```

---

### p95

`p95` significa percentil 95.

Exemplo:

```txt
p(95)=800ms
```

Significa que 95% das requisições responderam em até 800ms.

O p95 é mais útil que a média porque a média pode esconder picos ruins.

---

## 4. Estrutura do projeto

```txt
k6-tests/
├── README.md
├── config/
│   └── environments.js
├── helpers/
│   ├── auth.js
│   ├── checks.js
│   └── payloads.js
├── tests/
│   ├── 01-smoke-login.js
│   ├── 02-smoke-auth-me.js
│   ├── 03-load-listar-usuarios.js
│   ├── 04-stress-listar-usuarios.js
│   ├── 05-spike-listar-usuarios.js
│   ├── 06-soak-listar-usuarios.js
│   ├── 07-cadastro-publico.js
│   └── 08-fluxo-completo.js
└── package.json
```

---

## 5. Instalação do k6 no Windows

Pesquise o pacote:

```bash
winget search k6
```

Instale:

```bash
winget install GrafanaLabs.k6
```

Verifique:

```bash
k6 version
```

---

## 6. Como configurar a URL da API

Por padrão, o projeto usa:

```js
http://localhost:8080
```

Para mudar sem alterar o código, use variável de ambiente:

```bash
k6 run -e BASE_URL=http://localhost:8080 tests/01-smoke-login.js
```

Exemplo com Render:

```bash
k6 run -e BASE_URL=https://sua-api.onrender.com tests/01-smoke-login.js
```

---

## 7. Como configurar usuário e senha

Por padrão:

```txt
ADMIN_EMAIL=admin@senai.com
ADMIN_SENHA=123456
```

Para sobrescrever:

```bash
k6 run ^
  -e BASE_URL=http://localhost:8080 ^
  -e ADMIN_EMAIL=admin@senai.com ^
  -e ADMIN_SENHA=123456 ^
  tests/01-smoke-login.js
```

No PowerShell, use crase:

```powershell
k6 run `
  -e BASE_URL=http://localhost:8080 `
  -e ADMIN_EMAIL=admin@senai.com `
  -e ADMIN_SENHA=123456 `
  tests/01-smoke-login.js
```

---

## 8. Testes disponíveis

### 01 — Smoke Login

Arquivo:

```txt
tests/01-smoke-login.js
```

Objetivo:

Verificar se o endpoint de login está funcionando.

Executar:

```bash
k6 run tests/01-smoke-login.js
```

Conceito:

Smoke test é um teste rápido para validar se o sistema está minimamente funcionando antes de executar testes maiores.

---

### 02 — Smoke Auth Me

Arquivo:

```txt
tests/02-smoke-auth-me.js
```

Objetivo:

Fazer login e validar o endpoint autenticado:

```txt
GET /auth/me
```

Executar:

```bash
k6 run tests/02-smoke-auth-me.js
```

Conceito:

Este teste mostra como usar `setup()` para autenticar antes da execução principal.

---

### 03 — Load Test Listar Usuários

Arquivo:

```txt
tests/03-load-listar-usuarios.js
```

Objetivo:

Testar a API com uma carga esperada.

Executar:

```bash
k6 run tests/03-load-listar-usuarios.js
```

Conceito:

Load test mede o comportamento do sistema sob carga normal ou esperada.

---

### 04 — Stress Test Listar Usuários

Arquivo:

```txt
tests/04-stress-listar-usuarios.js
```

Objetivo:

Aumentar a carga progressivamente para descobrir o limite da API.

Executar:

```bash
k6 run tests/04-stress-listar-usuarios.js
```

Conceito:

Stress test força o sistema acima do uso normal para descobrir onde ele começa a degradar.

---

### 05 — Spike Test Listar Usuários

Arquivo:

```txt
tests/05-spike-listar-usuarios.js
```

Objetivo:

Simular um aumento brusco de usuários.

Executar:

```bash
k6 run tests/05-spike-listar-usuarios.js
```

Conceito:

Spike test mede como o sistema reage a picos repentinos de acesso.

---

### 06 — Soak Test Listar Usuários

Arquivo:

```txt
tests/06-soak-listar-usuarios.js
```

Objetivo:

Manter carga por mais tempo para observar estabilidade.

Executar:

```bash
k6 run tests/06-soak-listar-usuarios.js
```

Conceito:

Soak test, ou teste de resistência, ajuda a encontrar lentidão progressiva, vazamento de memória e degradação ao longo do tempo.

---

### 07 — Cadastro Público

Arquivo:

```txt
tests/07-cadastro-publico.js
```

Objetivo:

Testar o endpoint público:

```txt
POST /usuarios/cadastro
```

Executar:

```bash
k6 run tests/07-cadastro-publico.js
```

Conceito:

Este teste mostra POST com `multipart/form-data` e geração de dados dinâmicos para evitar conflito de e-mail repetido.

---

### 08 — Fluxo Completo

Arquivo:

```txt
tests/08-fluxo-completo.js
```

Objetivo:

Executar um fluxo de negócio:

```txt
login
↓
consultar usuário autenticado
↓
listar usuários
↓
cadastrar usuário público
```

Executar:

```bash
k6 run tests/08-fluxo-completo.js
```

Conceito:

Esse tipo de teste simula um fluxo mais próximo de um uso real, mas deve ser usado com cuidado porque mistura endpoints diferentes.

---

## 9. Como interpretar o resultado

Exemplo de saída:

```txt
http_req_duration........ avg=500ms p(95)=900ms
http_req_failed.......... 0.00%
checks_succeeded......... 100%
iterations............... 100
http_reqs................ 300
```

Interpretação:

- `http_req_duration`: tempo das requisições.
- `http_req_failed`: percentual de requisições HTTP com falha.
- `checks_succeeded`: percentual de validações funcionais aprovadas.
- `iterations`: quantas vezes o fluxo foi executado.
- `http_reqs`: total de requisições enviadas.

---

## 10. Diferença entre erro funcional e erro de performance

Um teste pode estar funcionalmente correto e reprovar em performance.

Exemplo:

```txt
checks_succeeded = 100%
http_req_failed = 0%
p95 = 3500ms
```

Isso significa:

```txt
a API respondeu corretamente
mas respondeu devagar
```

---

## 11. Por que usar setup()?

Quando você faz login dentro de cada iteração, você mede:

```txt
login + endpoint testado
```

Quando usa `setup()`, você mede melhor o endpoint principal:

```txt
setup() → login uma vez
default() → endpoint sob teste
```

Isso ajuda a não misturar custo de autenticação com custo da funcionalidade.

---

## 12. Cuidados importantes

### Não testar produção sem autorização

Testes de carga podem derrubar sistemas.

Use ambiente local, homologação ou um ambiente preparado.

---

### Cuidado com cadastro

O teste de cadastro cria dados novos. Em ambiente real, isso pode poluir o banco.

Use banco de teste ou estratégia de limpeza.

---

### Cuidado com Render Free

Ambientes gratuitos podem dormir, ter cold start, CPU limitada e latência alta. Isso afeta muito os resultados.

---

### Status 200 não é suficiente

Sempre valide também:

- JSON retornado
- token existente
- campos esperados
- status correto
- regras de negócio

---

## 13. Ordem recomendada para os alunos

1. Rodar `01-smoke-login.js`
2. Entender token JWT
3. Rodar `02-smoke-auth-me.js`
4. Rodar `03-load-listar-usuarios.js`
5. Interpretar p95, média e erros
6. Rodar `04-stress-listar-usuarios.js`
7. Comparar load vs stress
8. Rodar `05-spike-listar-usuarios.js`
9. Rodar `07-cadastro-publico.js`
10. Discutir riscos de teste com POST
11. Rodar `08-fluxo-completo.js`

---

## 14. Exemplo de execução completa

Local:

```bash
k6 run -e BASE_URL=http://localhost:8080 tests/01-smoke-login.js
```

Render:

```bash
k6 run -e BASE_URL=https://sua-api.onrender.com tests/01-smoke-login.js
```

Com usuário e senha:

```bash
k6 run ^
  -e BASE_URL=https://sua-api.onrender.com ^
  -e ADMIN_EMAIL=admin@senai.com ^
  -e ADMIN_SENHA=123456 ^
  tests/03-load-listar-usuarios.js
```

---

## 15. Próximas evoluções

Depois deste projeto, você pode evoluir para:

- relatório HTML
- saída JSON
- integração com GitHub Actions
- integração com Grafana Cloud
- testes com massa de dados em arquivo CSV
- limpeza automática de dados criados
- comparação de resultados entre versões
