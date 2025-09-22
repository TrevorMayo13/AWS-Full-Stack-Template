#!/bin/bash

# Frontend deployment script for multi-environment strategy
# Usage: ./scripts/deploy-frontend.sh <environment> [terraform_dir]

set -e

ENVIRONMENT=${1:-dev}
TERRAFORM_DIR=${2:-"infrastructure/accounts/$ENVIRONMENT"}

# Validate environment
case $ENVIRONMENT in
  dev|staging|prod)
    echo "Deploying frontend for $ENVIRONMENT environment..."
    ;;
  *)
    echo "Error: Invalid environment '$ENVIRONMENT'. Use: dev, staging, or prod"
    exit 1
    ;;
esac

# Check if terraform directory exists
if [ ! -d "$TERRAFORM_DIR" ]; then
  echo "Error: Terraform directory '$TERRAFORM_DIR' not found"
  exit 1
fi

# Get infrastructure outputs
echo "Getting infrastructure outputs from Terraform..."
cd "$TERRAFORM_DIR"

API_URL=$(terraform output -raw api_gateway_url 2>/dev/null || echo "")
USER_POOL_ID=$(terraform output -raw user_pool_id 2>/dev/null || echo "")
USER_POOL_CLIENT_ID=$(terraform output -raw user_pool_client_id 2>/dev/null || echo "")
FRONTEND_BUCKET=$(terraform output -raw frontend_bucket_name 2>/dev/null || echo "")
CLOUDFRONT_ID=$(terraform output -raw cloudfront_distribution_id 2>/dev/null || echo "")

cd - > /dev/null

# Validate required outputs
if [ -z "$API_URL" ] || [ -z "$FRONTEND_BUCKET" ]; then
  echo "Error: Could not retrieve required infrastructure outputs"
  echo "Make sure Terraform has been applied for environment: $ENVIRONMENT"
  exit 1
fi

# Build frontend with environment-specific configuration
echo "Building frontend for $ENVIRONMENT..."
cd frontend

# Set environment variables for build
export VITE_ENVIRONMENT=$ENVIRONMENT
export VITE_API_URL=$API_URL
export VITE_COGNITO_USER_POOL_ID=$USER_POOL_ID
export VITE_COGNITO_USER_POOL_CLIENT_ID=$USER_POOL_CLIENT_ID
export VITE_COGNITO_REGION=us-east-1

# Install dependencies and build
npm ci
npm run build

# Deploy to S3
echo "Deploying to S3 bucket: $FRONTEND_BUCKET"
aws s3 sync dist/ s3://$FRONTEND_BUCKET --delete --cache-control max-age=31536000,public

# Invalidate CloudFront cache if distribution exists
if [ -n "$CLOUDFRONT_ID" ]; then
  echo "Invalidating CloudFront distribution: $CLOUDFRONT_ID"
  aws cloudfront create-invalidation --distribution-id $CLOUDFRONT_ID --paths "/*" > /dev/null
fi

cd - > /dev/null

echo "✅ Frontend deployment completed successfully!"
echo "Environment: $ENVIRONMENT"
echo "API URL: $API_URL"
echo "S3 Bucket: $FRONTEND_BUCKET"
[ -n "$CLOUDFRONT_ID" ] && echo "CloudFront ID: $CLOUDFRONT_ID"