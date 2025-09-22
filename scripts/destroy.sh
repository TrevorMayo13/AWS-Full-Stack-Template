#!/bin/bash

# Infrastructure Destruction Script
set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Default values
ENVIRONMENT=${1:-dev}

echo -e "${YELLOW}⚠️  WARNING: This will destroy all infrastructure for ${ENVIRONMENT} environment!${NC}"

# Validate environment
if [[ ! "$ENVIRONMENT" =~ ^(dev|staging|prod)$ ]]; then
    echo -e "${RED}❌ Invalid environment: $ENVIRONMENT${NC}"
    echo "Usage: $0 [dev|staging|prod]"
    exit 1
fi

# Extra confirmation for production
if [[ "$ENVIRONMENT" == "prod" ]]; then
    echo -e "${RED}🚨 YOU ARE ABOUT TO DESTROY PRODUCTION INFRASTRUCTURE!${NC}"
    echo -e "${RED}This action cannot be undone and will result in data loss!${NC}"
    echo ""
    echo -e "${YELLOW}Type 'DESTROY PRODUCTION' to confirm:${NC}"
    read -r CONFIRM
    if [[ "$CONFIRM" != "DESTROY PRODUCTION" ]]; then
        echo -e "${GREEN}❌ Operation cancelled${NC}"
        exit 0
    fi
else
    echo -e "${YELLOW}Type 'destroy' to confirm:${NC}"
    read -r CONFIRM
    if [[ "$CONFIRM" != "destroy" ]]; then
        echo -e "${GREEN}❌ Operation cancelled${NC}"
        exit 0
    fi
fi

# Check required tools
echo -e "${YELLOW}🔍 Checking required tools...${NC}"
command -v terraform >/dev/null 2>&1 || { echo -e "${RED}❌ Terraform is required but not installed.${NC}" >&2; exit 1; }
command -v aws >/dev/null 2>&1 || { echo -e "${RED}❌ AWS CLI is required but not installed.${NC}" >&2; exit 1; }

# Check AWS credentials
echo -e "${YELLOW}🔐 Checking AWS credentials...${NC}"
aws sts get-caller-identity >/dev/null 2>&1 || { echo -e "${RED}❌ AWS credentials not configured.${NC}" >&2; exit 1; }

cd infrastructure

# Select workspace
echo -e "${YELLOW}🌍 Selecting Terraform workspace: ${ENVIRONMENT}${NC}"
terraform workspace select $ENVIRONMENT 2>/dev/null || {
    echo -e "${RED}❌ Workspace ${ENVIRONMENT} does not exist${NC}"
    exit 1
}

# Empty S3 buckets first (if they exist)
echo -e "${YELLOW}🗑️  Emptying S3 buckets...${NC}"
FRONTEND_BUCKET=$(terraform output -raw frontend_bucket_name 2>/dev/null || echo "")
UPLOADS_BUCKET=$(terraform output -raw uploads_bucket_name 2>/dev/null || echo "")

if [ ! -z "$FRONTEND_BUCKET" ]; then
    echo "Emptying frontend bucket: $FRONTEND_BUCKET"
    aws s3 rm s3://$FRONTEND_BUCKET --recursive --quiet || true
fi

if [ ! -z "$UPLOADS_BUCKET" ]; then
    echo "Emptying uploads bucket: $UPLOADS_BUCKET"
    aws s3 rm s3://$UPLOADS_BUCKET --recursive --quiet || true
fi

# Plan destruction
echo -e "${YELLOW}📋 Planning destruction...${NC}"
terraform plan -destroy -var-file="environments/${ENVIRONMENT}.tfvars" -out="${ENVIRONMENT}.destroy.tfplan"

# Apply destruction
echo -e "${YELLOW}💥 Destroying infrastructure...${NC}"
terraform apply "${ENVIRONMENT}.destroy.tfplan"

# Clean up plan files
rm -f "${ENVIRONMENT}.destroy.tfplan"
rm -f "${ENVIRONMENT}.tfplan"

cd ..

echo -e "${GREEN}✅ Infrastructure destroyed successfully!${NC}"

if [[ "$ENVIRONMENT" != "prod" ]]; then
    echo -e "${YELLOW}💡 You can recreate this environment anytime with:${NC}"
    echo -e "   ./scripts/deploy.sh $ENVIRONMENT"
fi