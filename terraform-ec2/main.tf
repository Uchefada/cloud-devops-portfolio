terraform {
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
  }
}

provider "aws" {
  region = "eu-north-1"
}

data "aws_ami" "ubuntu" {
  most_recent = true
  owners      = ["099720109477"]

  filter {
    name   = "name"
    values = ["ubuntu/images/hvm-ssd-gp3/ubuntu-noble-24.04-amd64-server-*"]
  }
}

resource "aws_vpc" "portfolio_vpc" {
  cidr_block           = "10.0.0.0/16"
  enable_dns_hostnames = true
  tags                 = { Name = "uchefada-portfolio-vpc" }
}

resource "aws_internet_gateway" "igw" {
  vpc_id = aws_vpc.portfolio_vpc.id
  tags   = { Name = "uchefada-igw" }
}

resource "aws_subnet" "public_subnet" {
  vpc_id                  = aws_vpc.portfolio_vpc.id
  cidr_block              = "10.0.1.0/24"
  map_public_ip_on_launch = true
  tags                    = { Name = "uchefada-public-subnet" }
}

resource "aws_route_table" "public_rt" {
  vpc_id = aws_vpc.portfolio_vpc.id
  route {
    cidr_block = "0.0.0.0/0"
    gateway_id = aws_internet_gateway.igw.id
  }
}

resource "aws_route_table_association" "public_assoc" {
  subnet_id      = aws_subnet.public_subnet.id
  route_table_id = aws_route_table.public_rt.id
}

resource "aws_security_group" "web_sg" {
  name   = "uchefada-web-sg"
  vpc_id = aws_vpc.portfolio_vpc.id

  ingress {
    from_port   = 80
    to_port     = 80
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  egress {
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }
}

resource "aws_instance" "web_server" {
  ami                    = data.aws_ami.ubuntu.id
  instance_type          = "t3.micro"
  subnet_id              = aws_subnet.public_subnet.id
  vpc_security_group_ids = [aws_security_group.web_sg.id]

  user_data = <<-USERDATA
              #!/bin/bash
              apt-get update -y
              apt-get install -y docker.io
              systemctl start docker
              mkdir -p /root/web
              cat << 'HTML' > /root/web/index.html
              <!DOCTYPE html>
              <html>
              <head><meta charset="UTF-8"><title>Uchefada Live AWS Server</title></head>
              <body style="font-family: Arial; text-align: center; padding: 50px; background: #0f172a; color: white;">
                <h1>☁️ Live from AWS EC2 + Docker + Terraform!</h1>
                <p>Provisioned in a custom AWS VPC by <strong>Augustine Odom (Uchefada)</strong>.</p>
              </body>
              </html>
              HTML
              cat << 'DOCKER' > /root/web/Dockerfile
              FROM nginx:alpine
              COPY index.html /usr/share/nginx/html/index.html
              DOCKER
              docker build -t uchefada-aws-web /root/web
              docker run -d -p 80:80 uchefada-aws-web
              USERDATA

  tags = { Name = "uchefada-docker-server" }
}

output "live_website_url" {
  value = "http://${aws_instance.web_server.public_ip}"
}
