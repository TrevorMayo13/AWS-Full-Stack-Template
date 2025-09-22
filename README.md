# Enterprise Full-Stack AWS Application Template

> **🎯 Production-Ready Multi-Account Architecture for Large Development Teams**

An enterprise-grade full-stack application template implementing AWS multi-account environment strategy with ephemeral branch environments, automated CI/CD, and complete infrastructure isolation.

**Status**: ✅ Clean template ready for deployment - no existing AWS infrastructure

## 🏗️ Architecture Overview

This template demonstrates enterprise best practices for scalable, secure AWS applications:

### 🔐 **Multi-Account Environment Isolation**
- **Separate AWS Accounts**: Development, Staging, and Production with complete isolation
- **Ephemeral Branch Environments**: Auto-created infrastructure for every pull request
- **Account-Level Security**: Blast radius containment and credential separation
- **Cost Optimization**: Environment-specific resource sizing with automatic cleanup

### 🚀 **Modern Serverless Stack**
- **Frontend**: React 19 + TypeScript + Vite hosted on S3/CloudFront
- **Backend**: API Gateway + Lambda Functions (Node.js/TypeScript)
- **Database**: RDS MySQL with environment-specific configurations
- **Authentication**: AWS Cognito User Pools per environment
- **Infrastructure**: 100% Terraform-managed with modular design

### ⚡ **Advanced CI/CD Automation**
- **GitHub Actions**: Automated deployment pipelines with approval gates
- **Infrastructure as Code**: Terraform with separate state backends per account
- **Feature Branch Testing**: Complete isolated environments for each PR
- **Automatic Cleanup**: TTL-based resource management and cost control

## 🚀 Quick Start

### Prerequisites

- **AWS CLI** configured with access to dev/staging/prod accounts
- **Terraform >= 1.0** installed locally
- **Node.js >= 18** for frontend development
- **GitHub** repository with multi-account secrets configured

### 🏁 Initial Setup

1. **Clone and Install Dependencies**
   ```bash
   git clone <your-repo-url>
   cd full-stack-aws-app
   npm install
   cd frontend && npm install
   ```

2. **Configure AWS Backend** (First-time setup)
   ```bash
   # Create S3 buckets and DynamoDB tables for each environment
   # Update backend configurations in infrastructure/shared/backend-configs/
   ```

3. **Initialize Development Environment**
   ```bash
   ./scripts/init-environment.sh dev
   export TF_VAR_db_password="your-secure-dev-password"
   cd infrastructure/accounts/dev
   terraform apply
   ```

4. **Deploy Frontend**
   ```bash
   ./scripts/deploy-frontend.sh dev
   ```

5. **Verify Deployment**
   ```bash
   # Check outputs for URLs and endpoints
   terraform output
   ```

## 🏢 Multi-Account Environment Strategy

### Environment Isolation Matrix

| Environment | Purpose | AWS Account | Resource Size | Auto-Deploy | Approval Required |
|-------------|---------|-------------|---------------|-------------|-------------------|
| **Development** | Feature integration & developer testing | Dedicated dev account | Minimal (t3.micro) | ✅ On main branch | ❌ |
| **Staging** | Production mirror for QA & integration testing | Dedicated staging account | Medium (t3.small) | ✅ On staging branch | ❌ |
| **Production** | Live user-facing environment | Dedicated prod account | Large (r5.large+) | 🔒 Manual trigger | ✅ |
| **Branch Environments** | Ephemeral PR testing & isolation | Dev account (isolated) | Minimal (t3.micro) | ✅ On PR open | ❌ |

### 🔑 Key Enterprise Benefits

- **🛡️ Security**: Complete account-level isolation prevents cross-environment impact
- **💰 Cost Control**: Environment-specific resource sizing with automatic cleanup
- **🚀 Team Velocity**: Parallel development without environment conflicts
- **🔍 Compliance**: Separate auditing, monitoring, and governance per account
- **📊 Observability**: Environment-specific monitoring and alerting

## 📁 Repository Structure

```
full-stack-aws-app/
├── 📱 frontend/                        # React 19 + TypeScript SPA
│   ├── src/
│   │   ├── config/                    # Environment-aware configuration
│   │   │   ├── environment.ts         # Multi-environment detection & feature flags
│   │   │   └── aws-config.ts          # AWS Amplify multi-environment setup
│   │   ├── components/                # React components
│   │   ├── pages/                     # Application pages
│   │   └── utils/                     # Utilities and helpers
│   ├── .env.example                   # Environment variables template
│   └── package.json                   # Frontend dependencies
├── 🏗️ infrastructure/
│   ├── accounts/                      # 🔐 Per-Account Terraform Configurations
│   │   ├── dev/                      # Development account (sandbox)
│   │   │   ├── main.tf               # Calls shared application module
│   │   │   ├── variables.tf          # Dev-specific variables
│   │   │   ├── terraform.tfvars      # Dev configuration values
│   │   │   └── outputs.tf            # Dev environment outputs
│   │   ├── staging/                  # Staging account (prod mirror)
│   │   │   ├── main.tf               # Production-mirror configuration
│   │   │   ├── variables.tf          # Staging-specific variables
│   │   │   ├── terraform.tfvars      # Staging configuration values
│   │   │   └── outputs.tf            # Staging environment outputs
│   │   └── prod/                     # Production account (live users)
│   │       ├── main.tf               # High-availability configuration
│   │       ├── variables.tf          # Production-specific variables
│   │       ├── terraform.tfvars      # Production configuration values
│   │       └── outputs.tf            # Production environment outputs
│   ├── shared/                       # 🔄 Shared Infrastructure Modules
│   │   ├── modules/                  # Reusable Terraform modules
│   │   │   ├── application/          # 🎯 Main orchestrating module
│   │   │   ├── vpc/                  # 🌐 VPC and networking
│   │   │   ├── database/             # 🗄️ RDS MySQL configuration
│   │   │   ├── cognito/              # 🔐 User authentication
│   │   │   ├── lambda/               # ⚡ Serverless functions
│   │   │   ├── api_gateway/          # 🚪 API management
│   │   │   ├── storage/              # 🪣 S3 buckets and policies
│   │   │   └── cloudfront/           # 🌍 CDN and distribution
│   │   └── backend-configs/          # 📦 S3 backend configurations
│   │       ├── dev.conf              # Development state backend
│   │       ├── staging.conf          # Staging state backend
│   │       └── prod.conf             # Production state backend
│   └── branch-template/              # 🌿 Ephemeral Environment Template
│       ├── main.tf                   # Branch-specific infrastructure
│       ├── variables.tf              # Branch configuration variables
│       └── outputs.tf                # Branch environment outputs
├── ⚡ lambda/                         # AWS Lambda function source code
├── 🗄️ database/                      # Database schemas and migrations
├── 🔧 scripts/                       # Deployment and utility scripts
│   ├── init-environment.sh           # Environment initialization
│   └── deploy-frontend.sh            # Multi-environment frontend deployment
├── 🤖 .github/workflows/             # GitHub Actions CI/CD
│   ├── deploy-environments.yml       # Multi-account deployment pipeline
│   └── cleanup-ephemeral.yml         # Automatic branch environment cleanup
├── 📄 package.json                   # Root workspace configuration
├── 📚 README.md                      # This comprehensive guide
└── 🧠 CLAUDE.md                      # Claude Code guidance and memory
```

## 🔧 Development Commands

### 🌍 Environment Management

```bash
# 🚀 Initialize environments (required before first deployment)
./scripts/init-environment.sh dev       # Initialize development environment
./scripts/init-environment.sh staging   # Initialize staging environment
./scripts/init-environment.sh prod      # Initialize production environment

# 🏗️ Deploy infrastructure to specific accounts
npm run deploy:dev                       # Deploy to development account
npm run deploy:staging                   # Deploy to staging account
npm run deploy:prod                      # Deploy to production account

# 🔧 Initialize Terraform for specific environments
npm run infrastructure:init:dev          # Initialize dev Terraform backend
npm run infrastructure:init:staging      # Initialize staging Terraform backend
npm run infrastructure:init:prod         # Initialize production Terraform backend

# 📋 Plan infrastructure changes
npm run infrastructure:plan:dev          # Plan dev environment changes
npm run infrastructure:plan:staging      # Plan staging environment changes
npm run infrastructure:plan:prod         # Plan production environment changes
```

### 📱 Frontend Development

```bash
# 🔥 Local development
npm run frontend:dev                     # Start Vite dev server (http://localhost:5173)

# 🏗️ Environment-specific builds
VITE_ENVIRONMENT=dev npm run frontend:build        # Build for development
VITE_ENVIRONMENT=staging npm run frontend:build    # Build for staging
VITE_ENVIRONMENT=prod npm run frontend:build       # Build for production

# 🚀 Deploy frontend to environments
./scripts/deploy-frontend.sh dev         # Deploy to dev S3 + CloudFront
./scripts/deploy-frontend.sh staging     # Deploy to staging S3 + CloudFront
./scripts/deploy-frontend.sh prod        # Deploy to prod S3 + CloudFront

# ✅ Quality assurance
npm run frontend:lint                    # ESLint checking with TypeScript
npm run frontend:test                    # Run frontend tests
npm run lint                             # Lint all code
npm run test                             # Run all tests
```

## 🔄 CI/CD Automation Features

### 🤖 Automated Workflows

#### 1. **🌿 Pull Request Environments** (`deploy-environments.yml`)
- **Automatic Environment Creation**: Every PR creates complete isolated infrastructure
- **Full Stack Deployment**: VPC, RDS, Lambda, S3, Cognito, CloudFront per branch
- **Unique URLs**: `https://feature-123.dev.fullstack-app.com`
- **PR Comments**: Deployment status and environment URLs automatically posted
- **Automatic Cleanup**: Environment destroyed when PR is closed
- **Cost Controlled**: Minimal resource sizing for feature testing

#### 2. **📈 Environment Promotion** (`deploy-environments.yml`)
- **dev branch** → Development environment (automatic deployment)
- **staging branch** → Staging environment (automatic deployment)
- **main branch** → Production environment (automatic deployment with approval gates)
- **Integration testing** in staging before production
- **Safe deployment patterns** with traffic shifting

#### 3. **🧹 Automatic Cleanup** (`cleanup-ephemeral.yml`)
- **Daily cleanup** of expired branch environments
- **TTL-based expiration** (7 days default, configurable)
- **Cost optimization** through automatic resource cleanup
- **Cleanup reporting** via GitHub artifacts and notifications

### 🎯 GitHub Actions Features

- **🔧 Infrastructure Validation**: Terraform plan and apply with error handling
- **🏗️ Multi-Account Deployment**: Environment-specific AWS credential handling
- **🧪 Integration Testing**: Automated testing in staging environment
- **🚨 Approval Gates**: Manual approval required for production deployments
- **📊 Deployment Reports**: Detailed PR comments with environment URLs and status
- **🔒 Security Scanning**: Automated security checks and compliance validation

## ⚙️ Environment Configuration Details

### 🛠️ Development Environment
- **🎯 Purpose**: Feature development and integration testing
- **💻 Resources**: Minimal sizing for cost efficiency (db.t3.micro, single AZ)
- **🔧 Features**: All features enabled, debug logging, development tools
- **👥 Access**: Open for all developers and automated testing
- **💰 Cost**: Optimized for development velocity over performance

### 🧪 Staging Environment
- **🎯 Purpose**: Production mirror for final testing and QA
- **💻 Resources**: Production-like sizing (db.t3.small, multi-AZ)
- **🔧 Features**: Production feature set with comprehensive monitoring
- **👥 Access**: QA team, integration testing, and stakeholder demos
- **💰 Cost**: Balanced for realistic testing without production costs

### 🏭 Production Environment
- **🎯 Purpose**: Live user-facing application with enterprise requirements
- **💻 Resources**: High-availability configuration (db.r5.large+, multi-AZ, auto-scaling)
- **🔧 Features**: Stable feature set with comprehensive monitoring and alerting
- **👥 Access**: Restricted with approval gates and audit logging
- **💰 Cost**: Optimized for performance, reliability, and user experience

## 🔐 Security & Compliance

### 🛡️ Account Isolation Benefits
- **💥 Blast Radius Containment**: Complete account-level isolation prevents cascading failures
- **🔑 Credential Separation**: Different AWS IAM roles and policies per environment
- **🏗️ Resource Isolation**: Zero shared infrastructure between environments
- **📋 Audit Compliance**: Separate CloudTrail and monitoring per account
- **💰 Cost Allocation**: Clear cost boundaries for budgeting and chargeback

### 🌿 Branch Environment Security
- **⏰ Automatic Expiration**: 7-day TTL prevents resource sprawl and cost overruns
- **🔒 Minimal Permissions**: Limited IAM scope and resource access for branch environments
- **🌐 Network Isolation**: VPC-level separation from other environments
- **💰 Cost Controls**: Small instance sizes with automatic cleanup mechanisms
- **🔍 Monitoring**: Resource usage tracking and automated alerts

## 🚀 Deployment Guide

### 📋 Prerequisites Setup

1. **🔧 AWS Account Configuration**
   ```bash
   # Configure AWS CLI for each account
   aws configure --profile dev-account     # Development account
   aws configure --profile staging-account # Staging account
   aws configure --profile prod-account    # Production account

   # Verify access
   aws sts get-caller-identity --profile dev-account
   ```

2. **🏗️ Terraform Backend Setup**
   ```bash
   # Create S3 buckets for Terraform state (per environment)
   aws s3 mb s3://fullstack-terraform-state-dev --profile dev-account
   aws s3 mb s3://fullstack-terraform-state-staging --profile staging-account
   aws s3 mb s3://fullstack-terraform-state-prod --profile prod-account

   # Create DynamoDB tables for state locking
   aws dynamodb create-table --table-name fullstack-terraform-locks-dev \
     --attribute-definitions AttributeName=LockID,AttributeType=S \
     --key-schema AttributeName=LockID,KeyType=HASH \
     --billing-mode PAY_PER_REQUEST --profile dev-account
   ```

3. **🔐 GitHub Secrets Configuration**
   ```yaml
   # Required GitHub repository secrets
   AWS_ROLE_DEV: arn:aws:iam::DEV-ACCOUNT-ID:role/GitHubActionsRole
   AWS_ROLE_STAGING: arn:aws:iam::STAGING-ACCOUNT-ID:role/GitHubActionsRole
   AWS_ROLE_PROD: arn:aws:iam::PROD-ACCOUNT-ID:role/GitHubActionsRole

   # Environment-specific database passwords
   DB_PASSWORD_DEV: secure-development-password
   DB_PASSWORD_STAGING: secure-staging-password
   DB_PASSWORD_PROD: secure-production-password
   ```

### 🎯 Environment Deployment Steps

```bash
# 🛠️ Development Environment
./scripts/init-environment.sh dev
export TF_VAR_db_password="secure-dev-password"
cd infrastructure/accounts/dev
terraform apply
cd ../../..
./scripts/deploy-frontend.sh dev

# 🧪 Staging Environment
./scripts/init-environment.sh staging
export TF_VAR_db_password="secure-staging-password"
cd infrastructure/accounts/staging
terraform apply
cd ../../..
./scripts/deploy-frontend.sh staging

# 🏭 Production Environment (requires manual approval in CI/CD)
./scripts/init-environment.sh prod
export TF_VAR_db_password="secure-production-password"
cd infrastructure/accounts/prod
terraform apply
cd ../../..
./scripts/deploy-frontend.sh prod
```

## 🔍 Monitoring & Observability

### 📊 Environment Health Monitoring
- **CloudWatch Dashboards**: Per-environment monitoring with custom metrics
- **Application Health Checks**: Lambda function health endpoints
- **Infrastructure Monitoring**: Terraform state and resource health
- **Performance Metrics**: Response times, error rates, and throughput

### 💰 Cost Monitoring & Optimization
- **AWS Cost Explorer**: Integration with environment-specific cost allocation
- **Resource Tagging**: Comprehensive tagging strategy for cost tracking
- **Automatic Cleanup**: Expired resource detection and removal
- **Cost Alerts**: Budget-based notifications and cost anomaly detection

## 🤝 Contributing & Development Workflow

### 🌿 Feature Development Process

1. **🚀 Create Feature Branch**
   ```bash
   git checkout dev
   git pull origin dev
   git checkout -b feature/awesome-new-feature
   git push -u origin feature/awesome-new-feature
   ```

2. **📝 Open Pull Request**
   - Ephemeral environment automatically created via GitHub Actions
   - Complete infrastructure stack deployed to dev account
   - Unique URL generated: `https://awesome-new-feature.dev.fullstack-app.com`
   - Environment details posted in PR comments

3. **🧪 Testing in Isolation**
   - Test changes in dedicated branch environment
   - Share environment URL with stakeholders for feedback
   - Run integration tests against isolated infrastructure
   - Verify feature works end-to-end

4. **🔍 Code Review & Quality Assurance**
   - Peer review of code changes
   - Automated testing in branch environment
   - Security and compliance checks
   - Performance validation

5. **🚀 Merge & Environment Promotion**
   - Merge to dev → Development environment automatically updated
   - Merge dev to staging → Staging environment automatically updated
   - Merge staging to main → Production environment automatically deployed

### 🎯 Branch Environment Benefits
- **🔒 Complete Isolation**: Test without affecting other developers
- **🏗️ Full Infrastructure Stack**: Complete environment for comprehensive testing
- **🔗 URL Sharing**: Share environment with stakeholders and QA teams
- **🧹 Automatic Management**: No manual environment cleanup required
- **💰 Cost Efficient**: Automatic expiration prevents resource sprawl

## 🛠️ Technology Stack Details

### 📱 Frontend Technologies
- **React 19**: Latest React with concurrent features and improved performance
- **TypeScript**: Full type safety with strict TypeScript configuration
- **Vite**: Ultra-fast build tool with HMR and optimized production builds
- **TailwindCSS**: Utility-first CSS framework with design system
- **AWS Amplify**: Multi-environment authentication and AWS service integration
- **Environment-Aware Configuration**: Automatic environment detection and feature flags

### ⚡ Backend Technologies
- **AWS Lambda**: Serverless compute with Node.js TypeScript runtime
- **API Gateway**: REST API management with CORS, authentication, and rate limiting
- **RDS MySQL**: Managed relational database with automated backups
- **S3**: Object storage with intelligent tiering and lifecycle policies
- **CloudFront**: Global CDN with edge locations and custom domains

### 🏗️ Infrastructure & DevOps
- **Terraform**: Infrastructure as Code with modular design and remote state
- **GitHub Actions**: CI/CD automation with multi-environment support
- **AWS Organizations**: Account management and consolidated billing (recommended)
- **CloudWatch**: Monitoring, logging, and alerting across all environments
- **IAM**: Fine-grained permissions and role-based access control

## 📚 Additional Resources & References

### 🎓 Learning Resources
- [AWS Multi-Account Strategy Best Practices](https://aws.amazon.com/organizations/getting-started/best-practices/)
- [Terraform Best Practices Guide](https://www.terraform.io/docs/cloud/guides/best-practices.html)
- [React + Vite + TypeScript Documentation](https://vitejs.dev/guide/)
- [AWS Well-Architected Framework](https://aws.amazon.com/architecture/well-architected/)

### 🏗️ Architecture Patterns
- [AWS Serverless Application Lens](https://docs.aws.amazon.com/wellarchitected/latest/serverless-applications-lens/)
- [Multi-Account Environment Strategy](https://aws.amazon.com/blogs/mt/best-practices-for-organizational-units-with-aws-organizations/)
- [Infrastructure as Code Patterns](https://docs.aws.amazon.com/prescriptive-guidance/latest/patterns/infrastructure-as-code.html)

## 🆘 Troubleshooting Guide

### 🔧 Common Issues & Solutions

1. **🔒 Terraform State Lock Issues**
   ```bash
   # Release stuck state lock
   terraform force-unlock <lock-id> -force

   # Check lock status
   terraform state list
   ```

2. **🧹 Manual Environment Cleanup**
   ```bash
   # Manually trigger cleanup workflow
   gh workflow run cleanup-ephemeral.yml

   # Check running workflows
   gh run list --workflow=cleanup-ephemeral.yml
   ```

3. **🔑 AWS Credentials & Permissions**
   ```bash
   # Verify account access
   aws sts get-caller-identity --profile dev-account

   # Check IAM permissions
   aws iam get-role --role-name GitHubActionsRole --profile dev-account
   ```

4. **🏗️ Infrastructure Deployment Issues**
   ```bash
   # Validate Terraform configuration
   terraform validate

   # Check resource dependencies
   terraform graph | dot -Tpng > dependency-graph.png
   ```

### 📞 Support & Community

- **GitHub Issues**: Report bugs and request features
- **CloudWatch Logs**: Review application and infrastructure logs
- **AWS Support**: Verify account limits and service quotas
- **Community Forums**: AWS, Terraform, and React communities

---

## 🎯 Project Status & Roadmap

**Current Status**: ✅ **Production Ready Template**
- Complete multi-account infrastructure template
- Automated CI/CD pipelines implemented
- Security best practices integrated
- Cost optimization features enabled

**What's Included**:
- ✅ Multi-account AWS architecture
- ✅ Ephemeral branch environments
- ✅ Automated CI/CD with GitHub Actions
- ✅ Frontend with environment-aware configuration
- ✅ Infrastructure as Code with Terraform
- ✅ Security and compliance features
- ✅ Cost optimization and monitoring

This template provides a **robust, scalable foundation** for enterprise development teams while maintaining **security, cost efficiency, and development velocity**. Perfect for organizations requiring **professional-grade AWS architecture** with **complete environment isolation** and **automated workflows**.

---

**🚀 Ready to deploy? Start with the [Quick Start](#-quick-start) guide above!**