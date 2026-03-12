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

### Como Executar Localmente com Kubernetes

Para simular o ambiente de produção (AWS EKS) na sua própria máquina, você pode utilizar o Minikube, Kind ou o Docker Desktop com Kubernetes habilitado.

Siga o passo a passo abaixo para subir a aplicação e um banco de dados temporário no seu cluster local.

<b>Pré-requisitos</b>
- Ter um cluster Kubernetes local rodando (ex: `minikube start`).

- Ter o kubectl instalado e apontando para o seu cluster local.

<b>Passo 1: Subir um Banco de Dados Local no Kubernetes</b>

Como a nossa API precisa de um PostgreSQL para iniciar (e rodar as migrações do Prisma), vamos criar um banco de dados temporário de forma imperativa direto no cluster:

```
# Cria um Pod com o PostgreSQL
kubectl run postgres-local --image=postgres:15 --env="POSTGRES_USER=postgres" --env="POSTGRES_PASSWORD=postgres" --env="POSTGRES_DB=oficina_db" --port=5432

# Expõe o Pod como um Serviço na rede interna do cluster
kubectl expose pod postgres-local --port=5432
```

A URL interna desse banco será: `postgresql://postgres:postgres@postgres-local:5432/oficina_db`

<b>Passo 2: Configurar as Secrets (Simulando o GitHub Actions)</b>

No pipeline de CI/CD, o GitHub Actions injeta as senhas nos arquivos de template. Localmente, faremos isso manualmente:
1. Duplique o arquivo de template:
```
cp k8s/templates/api/secret.template.yaml k8s/templates/api/secret.local.yaml
```

2. Edite o novo arquivo `k8s/templates/api/secret.local.yaml` substituindo as variáveis pelos valores locais:

```
apiVersion: v1
kind: Secret
metadata:
  name: oficina-secrets
type: Opaque
stringData:
  DATABASE_URL: "postgresql://postgres:postgres@postgres-local:5432/oficina_db"
  JWT_SECRET: "minha-chave-secreta-local"
  LAMBDA_INTERNAL_TOKEN: "token-local-123"
  ```

3. Aplique a secret no seu cluster:
```
kubectl apply -f k8s/templates/api/secret.local.yaml
```

(Nota: O arquivo `regcred` para baixar a imagem do Docker Hub só é necessário localmente se o seu repositório no Docker Hub for privado. Se for público, o Kubernetes baixará a imagem sem problemas).

<b>Passo 3: Fazer o Deploy da Aplicação</b>

Com o banco rodando e as secrets configuradas, basta aplicar os manifestos da API:
```
kubectl apply -f k8s/apply/api/
```
Para acompanhar se o Pod da API subiu corretamente e se o initContainer executou as migrações do Prisma com sucesso, utilize:
```
kubectl get pods -w
```

<b>Passo 4: Acessar a API Localmente</b>
Como estamos em um ambiente local, o tipo `LoadBalancer` do nosso serviço não criará um link na AWS. Para acessar a API através do seu navegador ou Postman, precisamos fazer um redirecionamento de porta (Port-Forward):

```
kubectl port-forward svc/svc-oficina-tech-challenge-api 3000:80
```
Pronto! A sua API estará disponível e respondendo em: `http://localhost:3000`

<b>Limpeza (Tear Down)</b>
Para destruir os recursos locais criados após os testes:
```
kubectl delete -f k8s/apply/api/
kubectl delete pod postgres-local
kubectl delete svc postgres-local
kubectl delete secret oficina-secrets
```