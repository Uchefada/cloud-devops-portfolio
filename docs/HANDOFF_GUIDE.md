# 📘 System Architecture & Operations Handoff Guide

*Sample client deliverable demonstrating post-deployment documentation, teammate onboarding workflows, and incident response runbooks.*

---

## 1. Architecture Overview (How Everything Connects)
- **Cloud Provider & Region:** AWS (`eu-north-1`)
- **Networking & Compute:** Custom VPC (`10.0.0.0/16`), Public Subnet (`10.0.1.0/24`), Internet Gateway, Security Group (Port 80 open), and Ubuntu EC2 Docker Host provisioned declaratively via Terraform (`terraform-ec2/main.tf`).
- **Application Runtime:** Packaged via `docker-web/Dockerfile` (`nginx:alpine`) for fast builds, low memory footprint, and a minimal security attack surface.
- **Orchestration & Scaling:** Kubernetes Deployment manifest (`k8s/deployment.yaml`) configured for 3-replica pod availability and automated self-healing.
- **CI/CD Automation:** Pushing to the `main` branch automatically triggers `.github/workflows/devops-ci.yml` to validate Docker builds and execute scheduled DNS/HTTP health checks.

---

## 2. How a Teammate Deploys Updates (Day-to-Day Workflow)
1. **Sync the latest repository state:**
   ```bash
   git pull origin main
   ```
2. **Test changes locally with Docker:**
   ```bash
   docker build -t uchefada-web:v2 ./docker-web
   docker run -d -p 8080:80 uchefada-web:v2
   ```
3. **Commit and push to trigger automated CI/CD checks:**
   ```bash
   git add . && git commit -m "feat: update application" && git push
   ```
4. **Verify deployment health:** Open the **GitHub → Actions** tab and confirm the green checkmark (`✔`) passes.

---

## 3. Infrastructure Security & Cost Guardrails (AWS & FinOps)
- **Remote State Management:** Terraform state is configured for AWS S3 (`terraform-remote-state/backend.tf`). Never commit local `.tfstate` files or `.env` secrets to GitHub.
- **Least-Privilege Access (IAM):** Onboard new engineers using dedicated IAM users with scoped JSON policies restricted strictly to required resources—never share root or `AdministratorAccess` credentials.
- **FinOps Budget Alerts:** Maintain active AWS Budgets alerts (`$0.01` Zero-Spend or monthly threshold) and tear down temporary test environments (`terraform destroy`) after validation.

---

## 4. Emergency Incident Runbook (If an Outage Occurs)
1. **Verify Live DNS & HTTP Status:**
   ```bash
   ./healthcheck.sh
   ```
2. **Check Recent Pipeline Runs:** Open **GitHub → Actions** to see if a recent push introduced a broken build.
3. **Inspect & Recover Containers / Pods:**
   - **Docker:** Run `docker ps` and `docker logs <container-id>` to inspect errors, or `docker restart <container-id>`.
   - **Kubernetes:** Run `kubectl get pods` and `kubectl logs <pod-name>`, or delete an unhealthy pod (`kubectl delete pod <pod-name>`) to trigger automatic replacement.
4. **Roll Back Bad Releases:** Revert the breaking commit cleanly with `git revert HEAD && git push`.
