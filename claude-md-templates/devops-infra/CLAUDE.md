# Project: TODO: Project Name

## Overview

<!-- TODO: customize — what infrastructure does this manage? -->

Infrastructure-as-Code project managing cloud resources with Terraform/OpenTofu and containerized deployments.

## Architecture

```
/
├── terraform/
│   ├── environments/
│   │   ├── dev/              # Dev environment config
│   │   │   ├── main.tf
│   │   │   ├── variables.tf
│   │   │   └── terraform.tfvars
│   │   ├── staging/
│   │   └── production/
│   ├── modules/              # Reusable Terraform modules
│   │   ├── networking/       # VPC, subnets, security groups
│   │   ├── compute/          # ECS, EC2, Lambda
│   │   ├── database/         # RDS, DynamoDB
│   │   └── monitoring/       # CloudWatch, alerts
│   └── shared/               # Backend config, provider versions
├── docker/
│   ├── app/                  # Application Dockerfile(s)
│   ├── nginx/                # Reverse proxy config
│   └── docker-compose.yml    # Local development stack
├── k8s/                      # Kubernetes manifests (if applicable)
│   ├── base/                 # Kustomize base
│   └── overlays/             # Per-environment overrides
├── scripts/                  # Operational scripts
│   ├── deploy.sh
│   ├── rollback.sh
│   └── db-backup.sh
├── .github/workflows/        # CI/CD pipelines
└── monitoring/
    ├── dashboards/           # Grafana/CloudWatch dashboard JSON
    └── alerts/               # Alert rule definitions
```

<!-- TODO: customize — adjust for your cloud provider and tooling -->

## Build & Run

```bash
# Initialize Terraform (run once per environment)
cd terraform/environments/dev
terraform init

# Plan changes (always review before apply)
terraform plan -out=plan.tfplan

# Apply changes
terraform apply plan.tfplan

# Destroy (with confirmation)
terraform destroy

# Build Docker image
docker build -t myapp:latest -f docker/app/Dockerfile .

# Run local stack
docker compose -f docker/docker-compose.yml up

# Validate Terraform syntax
terraform validate

# Format Terraform files
terraform fmt -recursive

# Lint with tflint
tflint --recursive

# Security scan with tfsec/checkov
tfsec terraform/
checkov -d terraform/

# Kubernetes apply (if applicable)
kubectl apply -k k8s/overlays/dev/
```

## Code Style

### Terraform

```hcl
# GOOD: descriptive names, clear types, validation
variable "instance_type" {
  description = "EC2 instance type for application servers"
  type        = string
  default     = "t3.medium"

  validation {
    condition     = can(regex("^t3\\.", var.instance_type))
    error_message = "Only t3 instance types are allowed in this environment."
  }
}

resource "aws_instance" "app_server" {
  ami           = data.aws_ami.app.id
  instance_type = var.instance_type
  subnet_id     = module.networking.private_subnet_ids[0]

  tags = merge(local.common_tags, {
    Name = "${var.project}-app-${var.environment}"
  })
}

# BAD: unnamed resources, hardcoded values, no tags
resource "aws_instance" "this" {
  ami           = "ami-12345678"
  instance_type = "t3.medium"
  subnet_id     = "subnet-abc123"
}
```

### Dockerfiles

```dockerfile
# GOOD: multi-stage, non-root user, minimal final image
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci --production=false
COPY . .
RUN npm run build

FROM node:20-alpine
RUN addgroup -g 1001 appgroup && adduser -u 1001 -G appgroup -s /bin/sh -D appuser
WORKDIR /app
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules ./node_modules
USER appuser
EXPOSE 3000
CMD ["node", "dist/index.js"]

# BAD: single stage, root user, copies everything
FROM node:20
COPY . .
RUN npm install
CMD ["npm", "start"]
```

### Kubernetes manifests

```yaml
# GOOD: resource limits, health checks, non-root security context
apiVersion: apps/v1
kind: Deployment
metadata:
  name: app
spec:
  replicas: 3
  template:
    spec:
      securityContext:
        runAsNonRoot: true
        runAsUser: 1001
      containers:
        - name: app
          image: myapp:1.2.3  # Pin exact version, never use :latest
          resources:
            requests:
              cpu: 100m
              memory: 128Mi
            limits:
              cpu: 500m
              memory: 512Mi
          livenessProbe:
            httpGet:
              path: /health
              port: 3000
            initialDelaySeconds: 10
          readinessProbe:
            httpGet:
              path: /ready
              port: 3000
```

## Key Decisions

<!-- TODO: customize -->

- **Cloud provider**: [AWS / GCP / Azure] — [rationale]
- **IaC tool**: [Terraform / OpenTofu / Pulumi / CDK] — [rationale]
- **Container orchestration**: [ECS / EKS / GKE / plain Docker] — [rationale]
- **CI/CD**: [GitHub Actions / GitLab CI / ArgoCD] — [rationale]

## Testing

```bash
# Terraform validation
terraform validate
terraform plan  # Review the plan output carefully

# Lint
tflint --recursive
hadolint docker/app/Dockerfile

# Security scanning
tfsec terraform/
checkov -d terraform/
trivy image myapp:latest

# Smoke test after deployment
curl -f https://app.example.com/health || echo "Health check failed"
```

- Always `terraform plan` before `terraform apply`
- Review plan output for unexpected destroys or replacements
- Run security scans in CI before merge
- Test Docker builds locally before pushing

## Never Do This

1. **Never apply Terraform without reviewing the plan** — always `plan` then `apply`
2. **Never hardcode secrets in Terraform or Docker** — use secret managers (AWS Secrets Manager, Vault)
3. **Never use `latest` tag in production** — pin exact image versions
4. **Never run containers as root** — always specify a non-root user
5. **Never store Terraform state locally for shared infra** — use remote backend (S3 + DynamoDB)

## Common Patterns

### Remote state backend

```hcl
# terraform/shared/backend.tf
terraform {
  backend "s3" {
    bucket         = "myproject-terraform-state"
    key            = "env/dev/terraform.tfstate"
    region         = "us-east-1"
    dynamodb_table = "terraform-locks"
    encrypt        = true
  }
}
```

### Tagging strategy

```hcl
locals {
  common_tags = {
    Project     = var.project
    Environment = var.environment
    ManagedBy   = "terraform"
    Team        = var.team
  }
}
```

### Blue/green deployment

```bash
#!/bin/bash
# scripts/deploy.sh — zero-downtime deployment
set -euo pipefail

NEW_VERSION=$1
echo "Deploying version ${NEW_VERSION}..."

# Build and push new image
docker build -t "myapp:${NEW_VERSION}" .
docker push "myapp:${NEW_VERSION}"

# Update task definition / deployment
# TODO: customize for your orchestrator
aws ecs update-service --cluster main --service app --force-new-deployment

echo "Deployed ${NEW_VERSION} successfully"
```

## Environment Variables

<!-- TODO: customize -->

| Variable | Required | Description |
|----------|----------|-------------|
| `AWS_REGION` | Yes | AWS region for resources |
| `TF_VAR_environment` | Yes | Target environment (dev/staging/prod) |
| `TF_VAR_project` | Yes | Project name for resource tagging |
