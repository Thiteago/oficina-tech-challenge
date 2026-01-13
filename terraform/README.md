## 🚀 Oficina Tech Challenge – Infraestrutura Local com Terraform + Kubernetes

Este projeto utiliza Infraestrutura como Código (IaC) para provisionar um ambiente local com:

- Docker
- Kubernetes (Kind)
- Terraform
- PostgreSQL em container
- API Node.js (Express)

| ⚠️ Este setup é LOCAL, sem uso de AWS ou cloud.

### 📋 Pré-requisitos
- Docker
- Kubectl
- Kind (Kubernetes local)
- Terraform

### 🐳 Docker – Imagem da aplicação
⚠️ Importante sobre a imagem

A aplicação usa a imagem:
```
teagou/oficina-tech-challenge:latest
```
Essa imagem é PRIVADA no Docker Hub.

Você tem duas opções:
1. Opção 1 (Recomendada – Local) <br>
Build local da imagem
```
docker build -t oficina-tech-challenge:local .
```
Carregar imagem no cluster Kind
```
kind load docker-image oficina-tech-challenge:local --name oficina-cluster
```

📌 Nesse caso, o deployment.yaml deve usar:
```
image: oficina-tech-challenge:local
imagePullPolicy: IfNotPresent
```

2. Opção 2 – Usar imagem privada do Docker Hub
Se optar por usar a imagem privada teagou/oficina-tech-challenge:latest:
Criar secret de autenticação do Docker Hub
```
kubectl create secret docker-registry regcred \
  --docker-username=teagou \
  --docker-password=SEU_TOKEN_DO_DOCKER_HUB \
  --docker-email=seu@email.com
```

### 🏗️ Terraform – Criando o cluster Kubernetes local

Entrar na pasta de Terraform
```
cd terraform
```
Inicializar
```
terraform init
```
Aplicar infraestrutura
```
terraform apply
```
Confirme com `yes`

### Kubernetes Secrets
#### Criando o secret do PostgreSQL
Copie o template:
```
cp k8s/postgres-secret.template.yaml k8s/postgres-secret.yaml
```
Edite o arquivo:
```
apiVersion: v1
kind: Secret
metadata:
  name: postgres-secret
type: Opaque
stringData:
  POSTGRES_DB: oficina
  POSTGRES_USER: postgres
  POSTGRES_PASSWORD: postgres123
```
#### Criando o secret da aplicação
Copie o template:
```
cp k8s/secret.template.yaml k8s/oficina-secrets.yaml
```
Edite:
```
stringData:
  DATABASE_URL: postgres://postgres:postgres123@postgres:5432/oficina
  JWT_SECRET: minha_chave_secreta
```
### ☸️ Subindo os manifests Kubernetes
Na raiz do projeto:
```
kubectl apply -f k8s/ --recursive
```
### Verificando se está tudo rodando
Pods
```
kubectl get pods
```
Esperado:
```
READY   STATUS
1/1     Running
```
Services
```
kubectl get svc


```
Logs da aplicação
```
kubectl logs deployment/oficina-techchallenge
```

### 🌐 Acessando a aplicação
Acesse:
```
curl http://localhost:32000/health
```
### 🛑 Parar tudo
Remover recursos Kubernetes
```
kubectl delete -f k8s/ --recursive
```
Destruir cluster Terraform
```
cd terraform
terraform destroy
```
### 🧪 Debug rápido
Ver events do pod
```
kubectl describe pod <nome-do-pod>
```
Ver variáveis de ambiente no container
```
kubectl exec -it <pod> -- env | grep DATABASE
```
Ver secrets (decodificando)
```
kubectl get secret oficina-secrets \
  -o jsonpath="{.data.DATABASE_URL}" | base64 --decode
```