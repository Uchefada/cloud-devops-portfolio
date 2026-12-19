# ☁️ Cloud & DevOps Engineering Portfolio

[![DevOps Portfolio CI Pipeline](https://github.com/Uchefada/cloud-devops-portfolio/actions/workflows/devops-ci.yml/badge.svg)](https://github.com/Uchefada/cloud-devops-portfolio/actions)

End-to-end Cloud & DevOps infrastructure, containerization, Kubernetes orchestration, observability, and CI/CD portfolio built and maintained by **Augustine Odom (Uchefada)**.

---

## 🏗️ End-to-End Architecture & Workflow

```text
[Ubuntu Linux CLI] ──▶ [GitHub Repository] ──▶ [GitHub Actions CI/CD]
                                                       │
                       ┌───────────────────────────────┴───────────────────────────────┐
                       ▼                                                               ▼
        [Docker & Kubernetes Cluster]                                    [Live Endpoint Health Check]
     (Full-Stack Python/SQLite Storefront + 3 K8s Pods)                                   (DNS dig + HTTP curl audit)
                       │
                       ▼
           [AWS Cloud Infrastructure]                  [Observability & Event Streaming]
     (VPC + EC2 + IAM + S3 + FinOps Budgets)             (Prometheus + Grafana + Apache Kafka)
```

---

## 🛠️ Completed Hands-On Projects & Modules

| Module / Pillar | Focus Area | Artifacts in Repository | Key Skills Demonstrated |
| :--- | :--- | :--- | :--- |
| **1. Linux & Bash** | System Administration & Automation | `healthcheck.sh`, `progress.txt` | Ubuntu WSL, file permissions (`chmod`), DNS (`dig`), HTTP diagnostics (`curl`), Git CLI |
| **2. AWS & FinOps** | Cloud Security, Cost Guardrails & Storage | AWS CLI (`eu-north-1`) | Least-privilege IAM policies, `$0.01` Zero-Spend Budget alerts, S3 bucket provisioning |
| **3. Docker** | Application Containerization | `docker-web/Dockerfile`, `docker-web/index.html` | Multi-version image builds (`v1`, `v2`), Nginx Alpine containers, port mapping |
| **4. Terraform IaC** | Infrastructure as Code | `terraform-aws/main.tf`, `.gitignore` | Declarative AWS S3 provisioning (`init`, `plan`, `apply`, `destroy`) |
| **5. GitHub Actions** | Continuous Integration (CI/CD) | `.github/workflows/devops-ci.yml` | Automated container builds & scheduled cron health monitoring (`✔` passing) |
| **6. AWS VPC & EC2** | Cloud Networking & Live Compute | `terraform-ec2/main.tf` | Custom VPC, Public Subnet, Internet Gateway, Security Group, automated EC2 Docker host |
| **7. Kubernetes** | Container Orchestration & Self-Healing | `k8s/deployment.yaml` | Local `kind` cluster, `kubectl` management, 3-replica pod scaling & auto-healing |
| **8. Observability & Alerting** | Real-Time Metrics & Email Incident Response | `monitoring/prometheus.yml`, `monitoring/alert_rules.yml`, `monitoring/docker-compose.yml` | Prometheus 5s scraping, Blackbox `/api/health` probing & Alertmanager SMTP `[FIRING]`/`[RESOLVED]` email alerts |
| **9. State & Streaming** | Team State Locking & Event Messaging | `terraform-remote-state/backend.tf`, `kafka-event-bus/docker-compose.yml` | AWS S3 remote Terraform backend & Apache Kafka KRaft event broker |
| **10. Full-Stack Storefront API** | Containerized Web App & Persistent Order DB | `docker-web/server.py`, `docker-web/app.js`, `docker-web/Dockerfile` | Responsive storefront UI, REST API (`/api/checkout`, `/api/orders`, `/api/health`) & persistent SQLite volume |

---

## 🚀 Quick Start (Run Locally)

```bash
# 1. Run the automated website health check
chmod +x healthcheck.sh && ./healthcheck.sh

# 2. Build and launch the containerized web application
docker build -t uchefada-web:v3 ./docker-web
docker run -d --name uchefada-storefront -p 8080:80 -v storefront-data:/data uchefada-web:v3

# 4. Launch Prometheus + Blackbox Exporter + Alertmanager email alerting
docker compose -f monitoring/docker-compose.yml up -d

# 3. Deploy 3 scaled pods to Kubernetes
kubectl apply -f k8s/deployment.yaml
```
