output "kubeconfig" {
  value     = kind_cluster.local.kubeconfig
  sensitive = true
}
