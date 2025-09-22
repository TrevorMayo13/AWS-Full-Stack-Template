# Main application module that orchestrates all infrastructure components
# This module is called by each environment-specific configuration

# VPC and Networking
module "vpc" {
  source = "../vpc"

  app_name           = var.app_name
  environment        = var.environment
  availability_zones = var.availability_zones

  tags = var.tags
}

# RDS Database
module "database" {
  source = "../database"

  app_name           = var.app_name
  environment        = var.environment
  vpc_id             = module.vpc.vpc_id
  private_subnet_ids = module.vpc.private_subnet_ids

  db_instance_class          = var.db_instance_class
  db_name                    = var.db_name
  db_username                = var.db_username
  db_password                = var.db_password
  enable_deletion_protection = var.enable_deletion_protection
  backup_retention_period    = var.backup_retention_period

  tags = var.tags
}

# Cognito User Pool
module "cognito" {
  source = "../cognito"

  app_name         = var.app_name
  environment      = var.environment
  frontend_domains = var.frontend_domains

  tags = var.tags
}

# S3 Buckets for storage
module "storage" {
  source = "../storage"

  app_name    = var.app_name
  environment = var.environment

  tags = var.tags
}

# Lambda Functions
module "lambda" {
  source = "../lambda"

  app_name           = var.app_name
  environment        = var.environment
  vpc_id             = module.vpc.vpc_id
  private_subnet_ids = module.vpc.private_subnet_ids

  # Database configuration
  db_endpoint = module.database.db_endpoint
  db_name     = var.db_name
  db_username = var.db_username
  db_password = var.db_password

  # Cognito configuration
  user_pool_id        = module.cognito.user_pool_id
  user_pool_client_id = module.cognito.user_pool_client_id

  # S3 configuration
  uploads_bucket_name = module.storage.uploads_bucket_name

  # Authentication configuration
  use_cognito = var.use_cognito

  tags = var.tags
}

# API Gateway
module "api_gateway" {
  source = "../api_gateway"

  app_name         = var.app_name
  environment      = var.environment
  lambda_functions = module.lambda.lambda_functions
  user_pool_arn    = module.cognito.user_pool_arn
  frontend_domains = var.frontend_domains

  tags = var.tags
}

# CloudFront Distribution for Frontend
module "cloudfront" {
  source = "../cloudfront"

  app_name                    = var.app_name
  environment                 = var.environment
  frontend_bucket_id          = module.storage.frontend_bucket_id
  frontend_bucket_domain_name = module.storage.frontend_bucket_domain_name
  api_gateway_domain          = module.api_gateway.api_gateway_domain
  cloudfront_oai_id           = module.storage.cloudfront_oai_id
  domain_name                 = var.domain_name

  tags = var.tags
}