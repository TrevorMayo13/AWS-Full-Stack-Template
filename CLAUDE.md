# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with this repository.

## Project Overview

This is an **enterprise-grade full-stack AWS application template** implementing a professional multi-account environment strategy. The project demonstrates best practices for large development teams requiring complete environment isolation, ephemeral branch environments, and automated CI/CD workflows.

**Status**: Clean template ready for deployment - no existing AWS infrastructure deployed.

## Multi-Account Architecture Strategy

This repository implements the industry-standard multi-account AWS architecture pattern used by enterprise development teams:

### Environment Isolation Strategy
- **Development Account**: Isolated sandbox for developers and ephemeral feature branches
- **Staging Account**: Production-mirrored environment for integration testing and QA
- **Production Account**: Live user environment with enterprise security controls

### Key Enterprise Benefits
- **Complete Blast Radius Isolation**: Issues in dev/staging cannot impact production
- **Security Boundaries**: Account-level credential separation and resource isolation
- **Cost Optimization**: Environment-specific resource sizing and automatic cleanup
- **Team Velocity**: Parallel development without environment conflicts
- **Compliance Ready**: Separate account auditing and governance

## Architecture Components

### Serverless AWS Stack
- **Frontend**: React 19 + TypeScript SPA hosted on S3 via CloudFront
- **Backend**: API Gateway + Lambda Functions (Node.js/TypeScript)
- **Database**: RDS MySQL with environment-specific sizing
- **Authentication**: AWS Cognito User Pools with environment isolation
- **Storage**: S3 buckets for frontend assets and file uploads
- **Infrastructure**: 100% Terraform-managed with modular design

### Branch Environment Strategy (Ephemeral Infrastructure)
- **Automatic Creation**: Every pull request triggers isolated environment deployment
- **Complete Stack**: Full infrastructure (VPC, RDS, Lambda, S3, Cognito) per branch
- **Unique URLs**: Each branch gets `https://branch-name.dev.fullstack-app.com`
- **Automatic Cleanup**: Environments destroyed when PR is closed or after 7-day TTL
- **Cost Controlled**: Minimal resource sizing for feature testing

## Repository Structure

```
full-stack-aws-app/
├── frontend/                           # React TypeScript SPA
│   ├── src/
│   │   ├── config/                    # Environment-aware configuration
│   │   │   ├── environment.ts         # Multi-environment detection
│   │   │   └── aws-config.ts          # AWS Amplify configuration
│   │   └── ...
│   ├── .env.example                   # Environment variables template
│   └── package.json                   # Frontend dependencies
├── infrastructure/
│   ├── accounts/                      # Per-account Terraform configurations
│   │   ├── dev/                      # Development account setup
│   │   │   ├── main.tf               # Calls shared application module
│   │   │   ├── variables.tf          # Dev-specific variables
│   │   │   ├── terraform.tfvars      # Dev configuration values
│   │   │   └── outputs.tf            # Dev environment outputs
│   │   ├── staging/                  # Staging account setup
│   │   │   ├── main.tf               # Production-mirror configuration
│   │   │   ├── variables.tf          # Staging-specific variables
│   │   │   ├── terraform.tfvars      # Staging configuration values
│   │   │   └── outputs.tf            # Staging environment outputs
│   │   └── prod/                     # Production account setup
│   │       ├── main.tf               # High-availability configuration
│   │       ├── variables.tf          # Production-specific variables
│   │       ├── terraform.tfvars      # Production configuration values
│   │       └── outputs.tf            # Production environment outputs
│   ├── shared/
│   │   ├── modules/                  # Reusable Terraform modules
│   │   │   ├── application/          # Main orchestrating module
│   │   │   ├── vpc/                  # VPC and networking
│   │   │   ├── database/             # RDS MySQL configuration
│   │   │   ├── cognito/              # User authentication
│   │   │   ├── lambda/               # Serverless functions
│   │   │   ├── api_gateway/          # API management
│   │   │   ├── storage/              # S3 buckets and policies
│   │   │   └── cloudfront/           # CDN and distribution
│   │   └── backend-configs/          # S3 backend configurations
│   │       ├── dev.conf              # Development state backend
│   │       ├── staging.conf          # Staging state backend
│   │       └── prod.conf             # Production state backend
│   └── branch-template/              # Ephemeral environment template
│       ├── main.tf                   # Branch-specific infrastructure
│       ├── variables.tf              # Branch configuration variables
│       └── outputs.tf                # Branch environment outputs
├── lambda/                           # AWS Lambda function source code
├── database/                         # Database schemas and migrations
├── scripts/                          # Deployment and utility scripts
│   ├── init-environment.sh           # Environment initialization
│   └── deploy-frontend.sh            # Multi-environment frontend deployment
├── .github/workflows/                # GitHub Actions CI/CD
│   ├── deploy-environments.yml       # Multi-account deployment pipeline
│   └── cleanup-ephemeral.yml         # Automatic branch environment cleanup
└── package.json                      # Root workspace configuration
```

## Development Commands

### Environment Management
```bash
# Initialize environments (required before first deployment)
./scripts/init-environment.sh dev
./scripts/init-environment.sh staging
./scripts/init-environment.sh prod

# Deploy infrastructure to specific account
npm run deploy:dev                    # Deploy to development account
npm run deploy:staging                # Deploy to staging account
npm run deploy:prod                   # Deploy to production account

# Initialize Terraform for specific environments
npm run infrastructure:init:dev       # Initialize dev backend
npm run infrastructure:init:staging   # Initialize staging backend
npm run infrastructure:init:prod      # Initialize production backend

# Plan infrastructure changes
npm run infrastructure:plan:dev       # Plan dev changes
npm run infrastructure:plan:staging   # Plan staging changes
npm run infrastructure:plan:prod      # Plan production changes
```

### Frontend Development
```bash
# Local development
npm run frontend:dev                  # Start Vite dev server (localhost:5173)

# Environment-specific builds
VITE_ENVIRONMENT=dev npm run frontend:build       # Build for development
VITE_ENVIRONMENT=staging npm run frontend:build   # Build for staging
VITE_ENVIRONMENT=prod npm run frontend:build      # Build for production

# Deploy frontend to environment
./scripts/deploy-frontend.sh dev      # Deploy to dev S3 + CloudFront
./scripts/deploy-frontend.sh staging  # Deploy to staging S3 + CloudFront
./scripts/deploy-frontend.sh prod     # Deploy to prod S3 + CloudFront

# Quality assurance
npm run frontend:lint                 # ESLint checking
npm run frontend:test                 # Run tests
npm run lint                          # Lint all code
npm run test                          # Run all tests
```

## Key Development Practices

### Environment Promotion Workflow
1. **Feature Development**: Create feature branch → Ephemeral environment auto-created via GitHub Actions
2. **Testing**: Test in isolated branch environment with unique URL
3. **Integration**: Merge to dev branch → Automatic deployment to development account
4. **QA**: Promote to staging branch → Integration tests and user acceptance testing
5. **Production**: Promote to main branch → Deploy to production account with monitoring

### Infrastructure as Code Principles
- **Complete AWS infrastructure** defined in Terraform with modular design
- **Separate state backends** for each environment account (isolation)
- **Environment-specific configurations** with shared module reuse (DRY)
- **Immutable infrastructure** - environments created/destroyed as code
- **Version-controlled infrastructure** - all changes tracked in Git

### Authentication & Security Strategy
- **AWS Cognito User Pools** per environment (complete user isolation)
- **Environment-specific domains** and authentication flows
- **Frontend environment detection** for automatic configuration
- **Account-level IAM boundaries** for security isolation
- **Secrets management** via AWS Secrets Manager per environment

### Database Management Strategy
- **Separate RDS instances** per environment account
- **Environment-specific sizing**: db.t3.micro (dev) → db.t3.small (staging) → db.r5.large (prod)
- **Automated backups** with environment-appropriate retention (1 day dev, 14 days staging, 30 days prod)
- **Schema migrations** managed via Lambda functions
- **Demo data seeding** available for development environments

## Technology Stack

### Frontend Technologies
- **React 19** with TypeScript for type safety
- **Vite** for fast development and optimized builds
- **TailwindCSS** with shadcn/ui component system
- **AWS Amplify** for multi-environment authentication
- **Environment-aware configuration** with automatic detection
- **Feature flags** for environment-specific functionality

### Backend Technologies
- **AWS Lambda** with Node.js TypeScript runtime
- **API Gateway** for REST API management with CORS
- **RDS MySQL** with connection pooling and monitoring
- **S3** for file storage with intelligent tiering
- **CloudFront** for CDN and global content delivery

### Infrastructure & DevOps
- **Terraform** with multi-account backend strategy
- **GitHub Actions** for CI/CD automation
- **AWS Organizations** for account management (recommended)
- **Environment-specific resource tagging** for cost allocation
- **Automated cleanup** for cost optimization

## CI/CD Automation Features

### GitHub Actions Workflows

#### Pull Request Environments (`deploy-environments.yml`)
- **Automatic Environment Creation**: Every PR creates isolated infrastructure
- **Complete Stack Deployment**: VPC, RDS, Lambda, S3, Cognito, CloudFront
- **Unique URLs**: `https://feature-123.dev.fullstack-app.com`
- **PR Comments**: Deployment status and environment URLs
- **Automatic Cleanup**: Environment destroyed when PR is closed

#### Environment Promotion (`deploy-environments.yml`)
- **main branch** → Development environment (automatic)
- **staging branch** → Staging environment (automatic)
- **Manual trigger** → Production environment (with approval gates)

#### Cleanup Automation (`cleanup-ephemeral.yml`)
- **Daily cleanup** of expired branch environments
- **TTL-based expiration** (7 days default)
- **Cost optimization** through automatic resource cleanup
- **Cleanup reporting** via GitHub artifacts

### Multi-Account Deployment Features
- **Account-specific AWS credentials** via GitHub secrets
- **Environment-specific Terraform backends** for state isolation
- **Infrastructure validation** with plan/apply workflows
- **Integration testing** in staging environment
- **Production approval gates** for safety

## Environment Configuration

### Development Environment
- **Purpose**: Feature development and integration testing
- **Resources**: Minimal sizing (db.t3.micro, single AZ)
- **Features**: All features enabled, debug logging
- **Access**: Open for all developers
- **Cost**: Optimized for development velocity

### Staging Environment
- **Purpose**: Production mirror for final testing
- **Resources**: Production-like sizing (db.t3.small, multi-AZ)
- **Features**: Production feature set with monitoring
- **Access**: QA team and integration testing
- **Cost**: Balanced for realistic testing

### Production Environment
- **Purpose**: Live user-facing application
- **Resources**: High-availability (db.r5.large, multi-AZ, auto-scaling)
- **Features**: Stable feature set with comprehensive monitoring
- **Access**: Restricted with approval gates
- **Cost**: Optimized for performance and reliability

## Security & Compliance

### Account Isolation Benefits
- **Blast radius containment**: Complete account-level isolation
- **Credential separation**: Different AWS roles and policies per environment
- **Resource isolation**: Zero shared infrastructure between environments
- **Audit compliance**: Separate CloudTrail and monitoring per account
- **Cost allocation**: Clear cost boundaries for budgeting

### Branch Environment Security
- **Automatic expiration**: 7-day TTL prevents resource sprawl
- **Minimal permissions**: Limited IAM scope for branch environments
- **Network isolation**: VPC-level separation from other environments
- **Cost controls**: Small instance sizes with automatic cleanup

## Getting Started (First-Time Setup)

### Prerequisites
- **AWS CLI** configured with access to dev/staging/prod accounts
- **Terraform >= 1.0** installed locally
- **Node.js >= 18** for frontend development
- **GitHub repository** with secrets configured for multi-account access

### Required GitHub Secrets
```yaml
# AWS IAM roles for each account (OpenID Connect recommended)
AWS_ROLE_DEV: arn:aws:iam::DEV-ACCOUNT:role/GitHubActionsRole
AWS_ROLE_STAGING: arn:aws:iam::STAGING-ACCOUNT:role/GitHubActionsRole
AWS_ROLE_PROD: arn:aws:iam::PROD-ACCOUNT:role/GitHubActionsRole

# Database passwords for each environment
DB_PASSWORD_DEV: secure-dev-password
DB_PASSWORD_STAGING: secure-staging-password
DB_PASSWORD_PROD: secure-prod-password
```

### Initial Deployment Steps
1. **Configure AWS accounts** for dev, staging, and production
2. **Create Terraform backends** (S3 buckets and DynamoDB tables for state)
3. **Set up GitHub secrets** for multi-account access
4. **Initialize development environment**:
   ```bash
   ./scripts/init-environment.sh dev
   export TF_VAR_db_password="secure-dev-password"
   cd infrastructure/accounts/dev
   terraform apply
   ```
5. **Deploy frontend**: `./scripts/deploy-frontend.sh dev`
6. **Test deployment**: Verify environment is accessible
7. **Repeat for staging and production** with appropriate configurations

### Development Workflow
1. **Create feature branch** from dev: `git checkout -b feature/new-feature`
2. **Open pull request** → Ephemeral environment automatically created
3. **Test in isolation** using branch-specific URL from PR comments
4. **Code review and testing** in dedicated environment
5. **Merge to dev** → Development environment automatically updated
6. **Promote to staging** → Merge dev into staging branch for QA testing
7. **Deploy to production** → Merge staging into main branch for production deployment

## Advanced Features

### Feature Flag System
- **Environment-based toggles**: Different features per environment
- **Branch environment testing**: Test new features in isolation
- **Progressive rollout**: Safe feature releases through environment promotion
- **Runtime configuration**: Dynamic feature enabling without deployment

### Monitoring & Observability
- **CloudWatch monitoring** per environment
- **Application-level health checks** and metrics
- **Cost monitoring** with environment-specific allocation
- **Performance monitoring** with environment-specific thresholds

### Backup & Disaster Recovery
- **Environment-specific backup policies**: 1 day (dev), 14 days (staging), 30 days (prod)
- **Cross-region replication** for production critical data
- **Automated disaster recovery** procedures per environment
- **Point-in-time recovery** for production databases

## Cost Optimization

### Resource Sizing Strategy
- **Development**: Minimal resources (t3.micro instances)
- **Staging**: Moderate resources (t3.small instances)
- **Production**: Performance-optimized resources (r5.large+ instances)

### Automatic Cleanup Features
- **Ephemeral environments**: Auto-expire after 7 days
- **Lambda function cleanup**: Automatic ENI cleanup
- **S3 lifecycle policies**: Automatic old version cleanup
- **Unused resource detection**: Regular cleanup automation

This architecture provides a robust, scalable foundation for enterprise development teams while maintaining security, cost efficiency, and development velocity.