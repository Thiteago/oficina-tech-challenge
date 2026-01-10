# Infraestrutura - Oficina Tech Challenge

Este diretório contém os scripts Terraform responsáveis por provisionar
a infraestrutura na AWS.

## Recursos criados
- VPC com subnets públicas e privadas
- Cluster Kubernetes (EKS)
- Banco de Dados PostgreSQL (RDS)

## Pré-requisitos
- Terraform >= 1.6
- AWS CLI configurado
- Conta AWS Academy

## Provisionar infraestrutura
```bash
terraform init
terraform apply
