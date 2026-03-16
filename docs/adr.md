## 📚 Architecture Decision Records (ADRs) - Tech Challenge Fase 3

### ADR 001: Segregação da Infraestrutura em Múltiplos Repositórios

<b>Contexto</b>: Com o crescimento do projeto e a adoção de práticas de Cloud Native (AWS EKS, RDS, Serverless), manter o código da infraestrutura (Terraform) junto com o código da aplicação (Node.js) no mesmo repositório começou a gerar gargalos nos pipelines de CI/CD e risco de alterações acidentais na infraestrutura durante deploys de software.

<b>Decisão</b>: Adotamos o padrão de múltiplos repositórios (Multi-Repo), segregando o projeto em:

1. Lambda (Auth)
2. Infraestrutura EKS (Terraform)
3. Infraestrutura Banco de Dados (Terraform)
4. Aplicação Principal API (K8s/Node.js)

<b>Consequências:</b>

- Positivas: Redução do raio de explosão (blast radius); pipelines de CI/CD mais rápidos e independentes; ciclo de vida do banco de dados desvinculado do ciclo da aplicação.

- Negativas: Maior complexidade na gestão de Secrets e passagem de variáveis (como URLs) entre os repositórios.

### ADR 002: Banco de Dados Gerenciado Externo (AWS RDS) vs. Pod no Kubernetes

<b>Contexto</b>: A aplicação precisa de um banco de dados relacional (PostgreSQL) para armazenar dados de clientes e ordens de serviço. Hospedar o banco de dados dentro do próprio cluster Kubernetes (via StatefulSets) exige alta complexidade de administração, gerenciamento de volumes persistentes (EBS) e rotinas manuais de backup.

<b>Decisão</b>: Optou-se por utilizar o **Amazon RDS (Relational Database Service)** provisionado via Terraform, mantendo o estado (stateful) completamente fora do cluster Kubernetes (stateless).

<b>Consequências:</b>

- Positivas: Alta disponibilidade gerenciada pela AWS; backups automatizados; a aplicação no EKS torna-se totalmente stateless, facilitando a escalabilidade.

- Negativas: Custo financeiro ligeiramente superior ao de rodar um Pod interno; necessidade de gerenciar regras de rede (Security Groups) para permitir a comunicação do EKS com o RDS.

### ADR 003: Delegação de Autenticação para Arquitetura Serverless (API Gateway + Lambda)

<b>Contexto</b>: A validação de credenciais (CPF) e a geração de tokens JWT consumiam recursos da API principal. Tráfego malicioso ou picos de acesso apenas para validação de login poderiam degradar a performance das rotinas vitais da oficina.

<b>Decisão</b>: Implementamos o padrão de Security Gatekeeper utilizando **AWS API Gateway e AWS Lambda**. A Lambda atua como um microsserviço independente responsável exclusivamente pela autenticação, emitindo um token JWT assinado que o backend no K8s apenas valida.

<b>Consequências:</b>

Positivas: Padrão "Fail Fast" (requisições inválidas são barradas antes de chegarem ao cluster); escalabilidade instantânea e independente para o fluxo de login; redução de carga no backend principal

Negativas: Introdução de latência de rede adicional (pulo extra) no momento do login; necessidade de compartilhar e sincronizar a chave secreta (`JWT_SECRET`) entre a Lambda e o K8s.

### ADR 004: Escalabilidade Automática com Horizontal Pod Autoscaler (HPA)

<b>Contexto</b>: A oficina possui horários de pico (início da manhã e fim da tarde) onde o volume de requisições aumenta drasticamente, enquanto durante a noite o tráfego é quase nulo. Manter um número fixo e alto de réplicas da aplicação 24/7 gera desperdício de recursos.

<b>Decisão</b>: Foi implementado o uso do **Horizontal Pod Autoscaler (HPA)** no Kubernetes, configurado para monitorar o consumo de CPU. A aplicação escalará de 1 até 10 réplicas sempre que a utilização média de CPU ultrapassar 30%.

<b>Consequências:</b>

- Positivas: Otimização de custos de infraestrutura; resiliência automática contra picos repentinos de tráfego.

- Negativas: Exige configuração estrita de `requests` e `limits` de recursos (CPU/Memória) no `deployment.yaml`; a aplicação precisa inicializar rapidamente para que o scale-out seja efetivo a tempo de absorver a carga.

### ADR 005: Execução de Migrações de Banco via K8s InitContainers

<b>Contexto</b>: Com o banco de dados (RDS) desacoplado da infraestrutura da aplicação, surgiu o desafio de gerenciar o schema (tabelas e colunas). Rodar comandos de migração manualmente fere os princípios de CI/CD, e executar a migração no pipeline do GitHub Actions exigiria expor o banco de dados diretamente para a internet.

<b>Decisão</b>: Utilizamos o padrão de **InitContainers** no manifesto de Deployment do Kubernetes. Antes de iniciar o container principal do Node.js, um container temporário executa `npx prisma migrate deploy` conectando-se de forma segura e interna ao RDS.

<b>Consequências:</b>

- Positivas: Garante que a aplicação nunca inicie com um banco de dados desatualizado; não é necessário expor o RDS para a internet (tráfego restrito à VPC do EKS).

- Negativas: Aumenta ligeiramente o tempo de startup de um novo Pod; se a migração falhar, a aplicação entra em `CrashLoopBackOff` e o deploy é interrompido.