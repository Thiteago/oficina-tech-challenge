provider "aws" {
  region = "us-east-1"
}

resource "aws_security_group" "nodejs_sg" {
  name = "allow_nodejs"

  ingress {
    from_port   = 22
    to_port     = 22
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  ingress {
    from_port   = 3000
    to_port     = 3000
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }
}

resource "aws_instance" "app_server" {
  ami           = "ami-0c55b159cbfafe1f0"
  instance_type = "t2.micro"
  
  vpc_security_group_ids = [aws_security_group.nodejs_sg.id]

  user_data = <<-EOF
              #!/bin/bash
              sudo apt-get update
              sudo apt-get install -y nodejs npm git
              git clone git@github.com:Thiteago/oficina-tech-challenge.git
              cd seu-repo
              npm install
              # Cria o .env com dados do banco (que o Terraform também poderia ter criado)
              echo "DATABASE_URL=..." > .env 
              npm start
              EOF

  tags = {
    Name = "NodeJsApp"
  }
}