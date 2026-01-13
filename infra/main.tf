resource "kind_cluster" "local" {
  name           = var.cluster_name
  node_image     = "kindest/node:v1.27.3"
  wait_for_ready = true
}
