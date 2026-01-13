# 🚗 Oficina Tech Challenge FIAP

Este projeto foi desenvolvido como parte do **Tech Challenge** da **FIAP**, com o objetivo de aplicar conceitos de **Domain-Driven Design (DDD)**, **boas práticas de qualidade de software** e **segurança** no desenvolvimento de um sistema de gestão para uma oficina mecânica.

---

## 🧩 Sobre o projeto

Uma oficina mecânica de médio porte enfrenta desafios em seus processos internos, como controle de ordens de serviço, estoque e comunicação com clientes.  
O sistema proposto visa resolver esses problemas oferecendo uma **API RESTful** para gerenciamento completo de **clientes**, **veículos**, **serviços**, **peças** e **ordens de serviço**, permitindo também o **acompanhamento em tempo real** do andamento das manutenções.

### ✳️ Funcionalidades principais
- **Gestão de Ordens de Serviço (OS):**
  - Identificação do cliente por CPF/CNPJ.
  - Cadastro de veículo (placa, marca, modelo, ano).
  - Inclusão de serviços e peças.
  - Geração automática de orçamento.
  - Envio de orçamento para aprovação.
  - Acompanhamento do status da OS.

- **Gestão Administrativa:**
  - CRUD de clientes, veículos, serviços e peças.
  - Controle de estoque.
  - Monitoramento do tempo médio de execução dos serviços.

- **Segurança:**
  - Autenticação JWT para rotas administrativas.
  - Validação de dados sensíveis (CPF/CNPJ, placa, etc.).

---

## 🧱 Arquitetura

O projeto segue a arquitetura **Clean Architecture** juntamente com **Domain-Driven Design (DDD)**, estruturado em camadas bem definidas para favorecer a manutenção e evolução do código.
```
└── src
    ├── contexts
    │   ├── context
    │       └── module
    │           ├── application
    │           │   ├── services
    │           │   └── validators
    │           ├── domain
    │           │   ├── entities
    │           │   │   └── entity
    │           │   └── value-objects
    │           │       └── value-object
    │           ├── infra
    │           │   └── prisma
    │           │       └── repository 
    │           └── presentation
    │               ├── controllers
    │               │   └── controller
    │               └── routes
    │                   ├── routes
    │                   └── docs
    │                       └── route_docs
    └── shared
        ├── auth
        │   └── jwt.service.js
        └── infra
            ├── database
            │   └── prisma.js
            ├── http
            │   └── middlewares
            │       └── auth.js
            └── mail
                ├── mail.service.js
                └── providers
                    └── mock-mail.provider.js
```

---

## ⚙️ Tecnologias utilizadas

- **Node.js / Express.js** — framework backend
- **PostgreSQL** — banco de dados relacional
- **Prisma ORM** — mapeamento e queries tipadas
- **Swagger** — documentação das APIs (`/api-docs`)
- **SonarQube** — análise de qualidade e vulnerabilidades
- **Docker / Docker Compose** — orquestração e ambiente de execução

---

## 🚀 Executando o projeto

### 🔧 Pré-requisitos
- **Docker** e **Docker Compose** instalados.
- Opcional: **Node.js** para rodar localmente sem container.

### ⚙️ Variáveis de ambiente
Crie um arquivo `.env` na raiz do projeto com as seguintes variáveis:

```env
DATABASE_URL=postgresql://usuario:senha@db:5432/oficina
JWT_SECRET=sua_chave_secreta_aqui
```

### 📘 Documentação de IaC (Infrastructure as Code)
[Documentação de Infraestrutura](infra/infra.md)


### ▶️ Executar com Docker Compose

```bash
docker compose up --build
```

Após a inicialização, o Swagger estará disponível em:


### 📘 Documentação da API
Toda a documentação e exemplos de uso dos endpoints estão disponíveis no Swagger:

```
URL: http://localhost:3000/api-docs
```

### 🧪 Qualidade e segurança
O projeto inclui integração com o SonarQube para garantir:

- Padrões de código consistentes.
- Detecção de vulnerabilidades.
- Métricas de cobertura e manutenibilidade.

### 📧 Configuração de E-mails

O sistema utiliza estratégias diferentes para envio de e-mails dependendo do ambiente (`NODE_ENV`).

**🛠️ Ambiente de Desenvolvimento (Local)**
Em desenvolvimento, utilizamos o Mailpit para simular um servidor SMTP. Ele intercepta todos os e-mails enviados pela aplicação e disponibiliza uma interface web para visualização, evitando envios reais acidentais.

1. Suba o container do Mailpit:
```
docker run -d \
  --name mailpit \
  -p 8025:8025 \
  -p 1025:1025 \
  axllent/mailpit
```

2. Configure seu arquivo `.env` para conectar no container:
```
# Configuração para o Mailpit local
SMTP_HOST=localhost
SMTP_PORT=1025
SMTP_SECURE=false
SMTP_USER=
SMTP_PASS=
```

3. Visualizando os E-mails: Acesse o painel do Mailpit em seu navegador:
(http://localhost:8025)

**🚀 Ambiente de Produção**
Para o envio real de e-mails, você deve preencher as variáveis de ambiente com as credenciais do seu provedor SMTP (AWS SES, SendGrid, Mailgun, etc).

Adicione/Edite as seguintes chaves no seu .env (ou nas variáveis de ambiente do servidor):

```
# Exemplo de configuração (Ajuste conforme seu provedor)
SMTP_HOST=smtp.exemplo.com
SMTP_PORT=587
SMTP_USER=seu-usuario-smtp
SMTP_PASS=sua-senha-super-segura
SMTP_SECURE=true
```