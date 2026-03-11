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

## 🧭 Evolução do Projeto por Fases

O sistema da Oficina Mecânica está sendo desenvolvido de forma evolutiva, dividido em fases incrementais, conforme os desafios propostos no Tech Challenge da FIAP.
Cada fase adiciona novos requisitos técnicos, arquiteturais e de infraestrutura, preparando a aplicação para ambientes produtivos e escaláveis.

### 🔹 Fase 1 – MVP Funcional (Concluída)

Objetivo:
Desenvolver a primeira versão funcional (MVP) do back-end do sistema da oficina mecânica, aplicando Domain-Driven Design (DDD), boas práticas de qualidade de software e segurança.

Principais entregas:
- API REST para gestão de Ordens de Serviço (OS), clientes, veículos, serviços e peças;
- Geração e acompanhamento do status das Ordens de Serviço;
- Autenticação JWT para rotas administrativas;
- Validação de dados sensíveis (CPF/CNPJ, placa);
- Testes automatizados para os fluxos principais;
- Aplicação containerizada com Docker e ambiente local via Docker Compose;
- Documentação das APIs via Swagger.

### Vídeo demonstrativo: https://youtu.be/TT4g2X-X5QE

### 🔹 Fase 2 – Qualidade, Escalabilidade e Automação(Concluída)

Objetivo:
Evoluir a aplicação desenvolvida na Fase 1 para garantir qualidade, resiliência, escalabilidade e automação, utilizando práticas modernas de infraestrutura e entrega contínua.

Principais objetivos desta fase:
- Refatoração do código aplicando Clean Architecture e Clean Code;
- Ampliação da cobertura de testes automatizados;
- Conteinerização completa da aplicação;
- Orquestração com Kubernetes, incluindo:
  - Deployments;
  - Services;
  - ConfigMaps e Secrets;
  - Horizontal Pod Autoscaler (HPA);
- Provisionamento da infraestrutura em nuvem utilizando Terraform;
- Implementação de pipeline CI/CD automatizado, incluindo:
  - Build da aplicação;
  - Execução de testes;
  - Build e push da imagem Docker;
  - Deploy automatizado no cluster Kubernetes.

### Vídeo demonstrativo: https://youtu.be/Mt2KoIdG_48

### 🔹 Fase 3 –  Monitoramento (Atual)

Objetivo:
Evoluir a aplicação desenvolvida na Fase 2 para elevar a aplicação a um nível de operação corporativa, utilizando práticas consolidadas de cloud, segurança e automação. O projeto foi segregado em quatro repositórios. Este representa o **Repositório 4**, sendo responsável exclusivamente pela lógica de negócios (API), empacotamento em containers e manifestos de implantação (Deployment, Service, HPA, Secrets e ConfigMaps). A infraestrutura subjacente (Cluster EKS e Banco de Dados RDS) é gerenciada externamente via Terraform.

-Repositório 1: <a href="https://github.com/Thiteago/lambda-oficina-techchallenge">Lambda (Function Serverless)</a><br>
-Repositório 2: <a href="https://github.com/pedrosrc/infra-terraform-tech-challenge" target="_blank">Infraestrutura Kubernetes (Terraform)</a> <br>
-Repositório 3:<a href="https://github.com/pedrosrc/database-terraform-soat" target="_blank"> Infraestrutura do Banco de Dados Gerenciado (Terraform)</a><br> 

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

### 📦 Componentes da Aplicação

<p align="center">
  <img src="https://i.imgur.com/sv5sGA2.jpeg"
       alt="Diagrama dos componentes"
       width="800" />
</p>

- **Camada de Apresentação (Presentation Layer):**
  Responsável pela exposição da API REST, contendo controllers, rotas e documentação Swagger.
  Atua como ponto de entrada das requisições HTTP.

- **Camada de Aplicação (Application Layer):**
  Contém os serviços de aplicação e regras de orquestração dos casos de uso, coordenando as operações entre domínio e infraestrutura.

- **Camada de Domínio (Domain Layer):**
  Núcleo da aplicação, contendo entidades, value objects e regras de negócio, independente de frameworks ou infraestrutura.

- **Camada de Infraestrutura (Infrastructure Layer):**
  Implementa detalhes técnicos como persistência de dados (Prisma/PostgreSQL), envio de e-mails, autenticação JWT e integrações externas.
---

### 🏗️ Infraestrutura (IaC)

```
k8s/
├── apply/
│   └── api/
│       ├── configMap.yaml       # Configurações globais (App Name, Port, Log Level)
│       ├── deployment.yaml      # Definição do Pod, Replicas e Migrações (initContainer)
│       ├── hpa.yaml             # Configuração de Auto-scaling (HPA) baseado em CPU
│       └── service.yaml         # Exposição da API via LoadBalancer da AWS
└── templates/
    └── api/
        ├── regcred.template.yaml # Template para o Secret de autenticação do Docker Hub
        └── secret.template.yaml  # Template para DATABASE_URL (RDS) e JWT_SECRET
```

<b>Diagrama de Arquitetura da Pasta</b>
```mermaid
graph TD
    subgraph "k8s/templates (Segurança)"
        T1[regcred.template] -->|envsubst| S1(Secret: regcred)
        T2[secret.template] -->|envsubst| S2(Secret: oficina-secrets)
    end

    subgraph "k8s/apply (Execução)"
        CM[configMap.yaml] --> Pod
        S1 -.->|ImagePullSecrets| Pod
        S2 -.->|EnvVars| Pod
        
        subgraph Pod [Deployment.yaml]
            IC[initContainer: Prisma Migrate] --> APP[Container: Node.js API]
        end
        
        SVC[service.yaml] -->|Direciona Tráfego| Pod
        HPA[hpa.yaml] -->|Monitora CPU| Pod
    end

    Pod -->|Conecta| RDS[(AWS RDS PostgreSQL)]
```
<b>Descrição dos Componentes</b>
- `templates/api/`: Contém os arquivos base que o CI/CD utiliza para injetar as Secrets do GitHub. O arquivo `secret.template.yaml` é essencial para conectar a aplicação ao banco de dados gerenciado criado no Repositório 3.

- `apply/api/deployment.yaml`: Agora centraliza a lógica de implantação. A inclusão do `initContainers` garante que as migrações do Prisma sejam executadas antes da API iniciar, mantendo a consistência do schema no RDS.
- `apply/api/service.yaml`: Define o tipo `LoadBalancer`, que no ambiente AWS provisionará automaticamente um ELB (Elastic Load Balancer) para expor a aplicação na internet.
- `apply/api/hpa.yaml`: Garante a alta disponibilidade solicitada no desafio, permitindo que a aplicação escale de 1 a 10 réplicas conforme a carga de processamento.

---
### 🔄 Fluxo de Deploy (CI/CD)

<p align="center">
  <img src="https://i.imgur.com/oXRAbEz.png"
       alt="Diagrama dos componentes"
      />
</p>

O deploy da aplicação é totalmente automatizado através de uma pipeline de Integração Contínua e Entrega Contínua (CI/CD).

Fluxo do pipeline:
1. Commit de código no repositório Git;
2. Execução do pipeline de CI:
   - Instalação das dependências;
   - Execução dos testes automatizados;
   - Build da aplicação;
3. Build da imagem Docker da aplicação;
4. Push da imagem para o registry;
5. Pipeline de CD:
   - Aplicação dos manifestos Kubernetes;
   - Deploy da nova versão da aplicação no cluster EKS;
   - Atualização automática dos pods;
6. O Kubernetes gerencia a escalabilidade e disponibilidade da aplicação.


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

---