#!/bin/bash

# Full-Stack AWS App Deployment Script
set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Default values
ENVIRONMENT=${1:-dev}
SKIP_BUILD=${2:-false}

echo -e "${GREEN}🚀 Starting deployment for ${ENVIRONMENT} environment${NC}"

# Validate environment
if [[ ! "$ENVIRONMENT" =~ ^(dev|staging|prod)$ ]]; then
    echo -e "${RED}❌ Invalid environment: $ENVIRONMENT${NC}"
    echo "Usage: $0 [dev|staging|prod] [skip-build]"
    exit 1
fi

# Check required tools
echo -e "${YELLOW}🔍 Checking required tools...${NC}"
command -v terraform >/dev/null 2>&1 || { echo -e "${RED}❌ Terraform is required but not installed.${NC}" >&2; exit 1; }
command -v aws >/dev/null 2>&1 || { echo -e "${RED}❌ AWS CLI is required but not installed.${NC}" >&2; exit 1; }
command -v npm >/dev/null 2>&1 || { echo -e "${RED}❌ npm is required but not installed.${NC}" >&2; exit 1; }

# Check AWS credentials
echo -e "${YELLOW}🔐 Checking AWS credentials...${NC}"
aws sts get-caller-identity >/dev/null 2>&1 || { echo -e "${RED}❌ AWS credentials not configured.${NC}" >&2; exit 1; }

# Build frontend if not skipping
if [[ "$SKIP_BUILD" != "skip-build" ]]; then
    echo -e "${YELLOW}🏗️  Building frontend...${NC}"
    cd frontend
    npm ci
    npm run build
    cd ..
else
    echo -e "${YELLOW}⏭️  Skipping frontend build${NC}"
fi

# Build Lambda functions
echo -e "${YELLOW}🔧 Building Lambda functions...${NC}"
cd lambda
npm ci
npm run build:prod
cd ..

# Initialize Terraform if needed
echo -e "${YELLOW}🏗️  Initializing Terraform...${NC}"
cd infrastructure
if [ ! -d ".terraform" ]; then
    terraform init
fi

# Select or create workspace
echo -e "${YELLOW}🌍 Setting up Terraform workspace: ${ENVIRONMENT}${NC}"
terraform workspace select $ENVIRONMENT 2>/dev/null || terraform workspace new $ENVIRONMENT

# Plan deployment
echo -e "${YELLOW}📋 Planning deployment...${NC}"
terraform plan -var-file="environments/${ENVIRONMENT}.tfvars" -out="${ENVIRONMENT}.tfplan"

# Ask for confirmation
echo -e "${YELLOW}❓ Do you want to apply this deployment? (y/N)${NC}"
read -r CONFIRM
if [[ ! "$CONFIRM" =~ ^[Yy]$ ]]; then
    echo -e "${RED}❌ Deployment cancelled${NC}"
    exit 0
fi

# Apply deployment
echo -e "${YELLOW}🚀 Applying deployment...${NC}"
terraform apply "${ENVIRONMENT}.tfplan"

# Get outputs
echo -e "${GREEN}📋 Deployment outputs:${NC}"
terraform output

# Generate frontend environment config
echo -e "${YELLOW}⚙️  Generating frontend environment configuration...${NC}"
terraform output -json frontend_env_config > "../frontend/.env.${ENVIRONMENT}.json"

# If this is production, sync frontend to S3
if [[ "$ENVIRONMENT" == "prod" ]] || [[ "$ENVIRONMENT" == "staging" ]]; then
    BUCKET_NAME=$(terraform output -raw frontend_bucket_name)
    DISTRIBUTION_ID=$(terraform output -raw cloudfront_distribution_id)

    echo -e "${YELLOW}📤 Uploading frontend to S3...${NC}"
    aws s3 sync ../frontend/dist/ s3://$BUCKET_NAME --delete

    echo -e "${YELLOW}🔄 Invalidating CloudFront cache...${NC}"
    aws cloudfront create-invalidation --distribution-id $DISTRIBUTION_ID --paths "/*" >/dev/null
fi

cd ..

echo -e "${GREEN}✅ Deployment completed successfully!${NC}"
echo -e "${GREEN}🌐 Your application is now available:${NC}"

if [[ "$ENVIRONMENT" == "dev" ]]; then
    echo -e "   API: $(cd infrastructure && terraform output -raw api_gateway_url)"
    echo -e "   Frontend: Run 'npm run frontend:dev' for local development"
else
    echo -e "   Website: https://$(cd infrastructure && terraform output -raw cloudfront_domain_name)"
    echo -e "   API: $(cd infrastructure && terraform output -raw api_gateway_url)"
fi