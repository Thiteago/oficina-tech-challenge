variable "aws_region" {
  description = "Região da AWS"
  type        = string
}

variable "cluster_name" {
  description = "Nome do cluster EKS"
  type        = string
}

variable "db_name" {
  description = "Nome do banco de dados"
  type        = string
}

variable "db_username" {
  description = "Nome do usuário do banco de dados"
  type        = string
}

variable "db_identifier" {
  description = "Identificador da instância do banco de dados"
  type        = string
}

variable "db_password" {
  description = "Senha do banco de dados"
  type        = string
  sensitive   = true
}

variable "subnet_name" {
  description = "Nome do subnet group do RDS"
  type        = string
}
