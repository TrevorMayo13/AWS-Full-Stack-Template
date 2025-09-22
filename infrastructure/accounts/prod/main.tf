terraform {
  required_version = ">= 1.0"
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
  }

  backend "s3" {
    # Backend configuration loaded from shared/backend-configs/prod.conf
  }
}

provider "aws" {
  region = var.aws_region

  default_tags {
    tags = {
      Project       = "fullstack-aws-app"
      Environment   = "production"
      ManagedBy     = "terraform"
      Account       = "production"
      CostCenter    = "engineering"
      Criticality   = "high"
    }
  }
}

# Data sources
data "aws_caller_identity" "current" {}
data "aws_region" "current" {}

# Local values
locals {
  app_name = "fullstack-aws-app"
  environment = "production"
  common_tags = {
    Project       = local.app_name
    Environment   = local.environment
    ManagedBy     = "terraform"
    Account       = "production"
    CostCenter    = "engineering"
    Criticality   = "high"
  }
}

# Call the main application module
module "fullstack_app" {
  source = "../../shared/modules/application"

  # Environment configuration
  app_name    = local.app_name
  environment = local.environment
  aws_region  = var.aws_region

  # Production-specific sizing
  availability_zones = var.availability_zones
  db_instance_class  = "db.r5.large"  # Production-grade database

  # Database configuration
  db_name     = var.db_name
  db_username = var.db_username
  db_password = var.db_password

  # Frontend configuration
  frontend_domains = var.frontend_domains
  domain_name      = var.domain_name
  use_cognito      = var.use_cognito

  # Production flags
  enable_deletion_protection = true   # Critical: protect production resources
  backup_retention_period   = 30      # Extended backup retention
  enable_monitoring         = true    # Full monitoring and alerting

  tags = local.common_tags
}