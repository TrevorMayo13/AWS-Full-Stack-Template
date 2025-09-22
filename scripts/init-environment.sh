#!/bin/bash

# Initialize a new environment with Terraform
# Usage: ./scripts/init-environment.sh <environment>

set -e

ENVIRONMENT=${1:-dev}

# Validate environment
case $ENVIRONMENT in
  dev|staging|prod)
    echo "Initializing $ENVIRONMENT environment..."
    ;;
  *)
    echo "Error: Invalid environment '$ENVIRONMENT'. Use: dev, staging, or prod"
    exit 1
    ;;
esac

TERRAFORM_DIR="infrastructure/accounts/$ENVIRONMENT"
BACKEND_CONFIG="infrastructure/shared/backend-configs/$ENVIRONMENT.conf"

# Check if directories exist
if [ ! -d "$TERRAFORM_DIR" ]; then
  echo "Error: Terraform directory '$TERRAFORM_DIR' not found"
  exit 1
fi

if [ ! -f "$BACKEND_CONFIG" ]; then
  echo "Error: Backend configuration '$BACKEND_CONFIG' not found"
  exit 1
fi

echo "Initializing Terraform for $ENVIRONMENT environment..."
cd "$TERRAFORM_DIR"

# Initialize Terraform with environment-specific backend
terraform init -backend-config="../../shared/backend-configs/$ENVIRONMENT.conf"

echo "✅ Environment $ENVIRONMENT initialized successfully!"
echo ""
echo "Next steps:"
echo "1. Review and update terraform.tfvars as needed"
echo "2. Set the database password: export TF_VAR_db_password='your-secure-password'"
echo "3. Plan the deployment: terraform plan"
echo "4. Apply the infrastructure: terraform apply"
echo "5. Deploy the frontend: ./scripts/deploy-frontend.sh $ENVIRONMENT"