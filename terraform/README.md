# Infraestrutura - Oficina Tech Challenge

Este diretório contém os scripts Terraform responsáveis por provisionar
a infraestrutura na AWS.

## Recursos criados
- VPC com subnets públicas e privadas
- Cluster Kubernetes (EKS)
- Banco de Dados PostgreSQL (RDS)

## Pré-requisitos
- Terraform >= 1.6
- AWS CLI instalado
- Conta AWS Academy

## Passo a Passo
1. Instale o terraform <br>
<b>Acesse <a href="https://developer.hashicorp.com/terraform/tutorials/aws-get-started/install-cli"> aqui</a> para instalar</b>

2. Instale AWS CLI
```
sudo dnf install awscli
# OU
sudo apt install awscli
```
3. Configure as credentials do AWS CLI
```
sudo nano .aws/credentials
```
Escreve suas credentials no arquivo:
```
aws_access_key_id= sua key id
aws_secret_access_key= sua access key
aws_session_token= sua session token
```
4. Acesse a pasta terraform do projeto
```
oficina-tech-challenge/terraform
```
Rode:
```
terraform init # primeira vez
# OU
terraform init -upgrade # em caso de alteracao de codigo
```
Logo após:
```
terraform plan
```
