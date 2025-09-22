terraform {
  required_version = ">= 1.0"
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
  }

  backend "s3" {
    # Backend configuration loaded from shared/backend-configs/dev.conf
  }
}

provider "aws" {
  region = var.aws_region

  default_tags {
    tags = {
      Project       = "fullstack-aws-app"
      Environment   = "dev"
      ManagedBy     = "terraform"
      Account       = "dev"
      CostCenter    = "engineering"
    }
  }
}

# Data sources
data "aws_caller_identity" "current" {}
data "aws_region" "current" {}

# Local values
locals {
  app_name = "fullstack-aws-app"
  environment = "dev"
  common_tags = {
    Project       = local.app_name
    Environment   = local.environment
    ManagedBy     = "terraform"
    Account       = "dev"
    CostCenter    = "engineering"
  }
}

# Call the main application module
module "fullstack_app" {
  source = "../../shared/modules/application"

  # Environment configuration
  app_name    = local.app_name
  environment = local.environment
  aws_region  = var.aws_region

  # Development-specific sizing
  availability_zones = var.availability_zones
  db_instance_class  = "db.t3.micro"  # Smaller for dev

  # Database configuration
  db_name     = var.db_name
  db_username = var.db_username
  db_password = var.db_password

  # Frontend configuration
  frontend_domains = var.frontend_domains
  domain_name      = var.domain_name
  use_cognito      = var.use_cognito

  # Development flags
  enable_deletion_protection = false  # Allow resource deletion in dev
  backup_retention_period   = 7       # Shorter backup retention for dev
  enable_monitoring         = false   # Minimal monitoring for cost savings

  tags = local.common_tags
}