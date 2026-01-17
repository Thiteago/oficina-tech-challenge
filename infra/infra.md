# 🏗️ Infraestrutura como Código (IaC) – Oficina Tech Challenge

Este documento documenta **toda a infraestrutura necessária para executar a API Oficina Tech Challenge em ambiente local**, utilizando **Terraform, Kubernetes (KIND)** e **Docker**, além de explicar claramente **como e por que cada recurso existe**.


## 📦 Visão Geral da Arquitetura

```
┌──────────────────────────┐
│        Host Local        │
│                          │
│  kubectl / terraform     │
│        │                 │
│        ▼                 │
│  ┌───────────────────┐  │
│  │   Cluster KIND     │  │
│  │                   │  │
│  │  ┌─────────────┐  │  │
│  │  │  API (Node) │◄─┼──┼─ port-forward
│  │  └─────────────┘  │  │
│  │         ▲          │  │
│  │         │          │  │
│  │  ┌─────────────┐  │  │
│  │  │  Postgres   │  │  │
│  │  └─────────────┘  │  │
│  └───────────────────┘  │
└──────────────────────────┘
```

---

## 🧱 Recursos Criados

### Kubernetes

| Recurso                   | Descrição                                |
| ------------------------- | ---------------------------------------- |
| **Deployment (API)**      | Executa a aplicação Node.js (Express)    |
| **Deployment (Postgres)** | Executa o banco de dados PostgreSQL      |
| **Service (API)**         | Expõe a API internamente (NodePort)      |
| **Service (Postgres)**    | Permite comunicação interna com o banco  |
| **Secrets**               | Armazena credenciais sensíveis (DB, JWT) |
| **HPA**                   | Auto scaling baseado em CPU              |
| **Job (Prisma)**          | Executa migrations do banco              |

### Terraform

| Recurso          | Função                          |
| ---------------- | ------------------------------- |
| **kind_cluster** | Cria o cluster Kubernetes local |

---

## 🛠️ Pré-requisitos

Instale previamente:

* Docker
* kubectl
* Terraform
* Node.js (apenas para desenvolvimento local)

### Instalar kubectl (Linux)

```bash
curl -LO https://storage.googleapis.com/kubernetes-release/release/$(curl -s https://storage.googleapis.com/kubernetes-release/release/stable.txt)/bin/linux/amd64/kubectl
chmod +x kubectl
sudo mv kubectl /usr/local/bin/
```

### Instalar Terraform

(Link de Download da página oficial)[https://developer.hashicorp.com/terraform/tutorials/aws-get-started/install-cli]
---

## 🚀 Execução Local (Passo a Passo)

### 1️⃣ Clonar o repositório

```bash
git clone <repo-url>
cd <repo>
```

---

### 2️⃣ Provisionar infraestrutura com Terraform

> O Terraform é responsável **apenas por criar o cluster Kubernetes local (KIND)**.

```bash
cd infra
terraform init
terraform apply
```

✔ Isso criará o cluster local e configurará o contexto do kubectl.

---

### 3️⃣ Criar secrets necessários

#### 📄 Criar Secret do Postgres

Copie o template:

```bash
cp k8s/templates/database/postgres-secret.template.yaml k8s/apply/database/postgres-secret.yaml
```

Edite o arquivo `postgres-secret.yaml` preenchendo:

* `POSTGRES_DB`
* `POSTGRES_USER`
* `POSTGRES_PASSWORD`

---

#### 📄 Criar Secret da API

Copie o template:

```bash
cp k8s/templates/api/secret.template.yaml k8s/apply/api/secret.local.yaml
```

Preencha:

* `DATABASE_URL`
* `JWT_SECRET`

---

### 4️⃣ Criar secret para imagem Docker privada

A imagem da API é **privada no Docker Hub** (`teagou/oficina-tech-challenge:latest`).

```bash
kubectl create secret docker-registry regcred \
  --docker-server=https://index.docker.io/v1/ \
  --docker-username=SEU_USUARIO \
  --docker-password=SEU_ACCESS_TOKEN \
  --docker-email=SEU_EMAIL \
  --dry-run=client -o yaml > k8s/apply/api/regcred.local.yaml
```
---

### 5️⃣ Subir os recursos Kubernetes

```bash
kubectl apply -f k8s/apply/api/ --recursive
kubectl apply -f k8s/apply/database/ --recursive
```

---

### 6️⃣ Executar migrations do banco (Prisma)

```bash
kubectl apply -f k8s/apply/jobs/prisma-migrate-job.yaml
```

Ver logs:

```bash
kubectl logs job/prisma-migrate
```

Após sucesso:

```bash
kubectl delete job prisma-migrate
```

---

### 7️⃣ Acessar a API (IMPORTANTE)

#### ⚠️ Por que `kubectl port-forward` é necessário?

Quando usamos **KIND**, os serviços Kubernetes **não ficam acessíveis via `localhost` automaticamente**.

Mesmo que o Pod esteja rodando, **sua máquina não consegue acessar o cluster** sem um túnel.

➡️ O `kubectl port-forward` cria um **túnel temporário** entre sua máquina e o Service do Kubernetes.

#### ✔ Comando correto:

```bash
kubectl port-forward svc/svc-oficina-tech-challenge-api 3000:80
```

Agora a API estará acessível em:

```
http://localhost:3000
```

Exemplo:

```bash
curl http://localhost:3000/health/live
```

> ⚠️ O port-forward só funciona enquanto o comando estiver rodando.

---

## 🧪 Validações Úteis

### Ver pods

```bash
kubectl get pods
```

### Ver services

```bash
kubectl get svc
```

### Entrar no Postgres

```bash
kubectl exec -it <postgres-pod> -- psql -U <user> -d <db>
```

```sql
\dt
```

---

## 🧹 Parar tudo

```bash
kubectl delete -f k8s/apply/ --recursive
```

Remover cluster:

```bash
terraform destroy
```

---

