variable "aws_region" {
  description = "Região da AWS"
  type        = string
  default     = "us-east-1"
}

variable "cluster_name" {
  type        = string
  default     = "oficina-techchallenge-cluster"
}

variable "db_name" {
  type        = string
  default     = "oficinadb"
}

variable "db_username" {
  type        = string
  default     = "admin"
}

variable "db_password" {
  type        = string
  sensitive   = true
}
