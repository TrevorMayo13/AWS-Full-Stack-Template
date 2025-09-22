# Ephemeral Branch Environment Template
# This configuration creates isolated environments for feature branches
# Usage: Called by CI/CD pipeline with branch-specific variables

terraform {
  required_version = ">= 1.0"
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
  }

  backend "s3" {
    # Backend configuration loaded dynamically from CI/CD
    # bucket = "fullstack-terraform-state-dev"
    # key = "branches/${branch_name}/terraform.tfstate"
    # workspace_key_prefix = "branches"
  }
}

provider "aws" {
  region = var.aws_region

  default_tags {
    tags = {
      Project     = "fullstack-aws-app"
      Environment = "dev"
      Branch      = var.branch_name
      ManagedBy   = "terraform"
      Account     = "dev"
      Ephemeral   = "true"
      CreatedBy   = var.created_by
    }
  }
}

# Data sources
data "aws_caller_identity" "current" {}
data "aws_region" "current" {}

# Local values
locals {
  app_name = "fullstack-aws-app"
  # Create unique environment name from branch
  branch_slug = replace(replace(lower(var.branch_name), "/[^a-z0-9-]/", "-"), "/-+/", "-")
  environment = "dev-${local.branch_slug}"

  common_tags = {
    Project     = local.app_name
    Environment = local.environment
    Branch      = var.branch_name
    ManagedBy   = "terraform"
    Account     = "dev"
    Ephemeral   = "true"
    CreatedBy   = var.created_by
  }
}

# Call the main application module with branch-specific configuration
module "fullstack_app" {
  source = "../shared/modules/application"

  # Environment configuration
  app_name    = local.app_name
  environment = local.environment
  aws_region  = var.aws_region

  # Branch-specific sizing (minimal for cost efficiency)
  availability_zones = ["us-east-1a", "us-east-1b"]  # Only 2 AZs for cost
  db_instance_class  = "db.t3.micro"                 # Smallest instance

  # Database configuration
  db_name     = "fullstack_${local.branch_slug}"
  db_username = var.db_username
  db_password = var.db_password

  # Frontend configuration
  frontend_domains = [
    "http://localhost:5173",
    "https://${local.branch_slug}.dev.fullstack-app.com"
  ]
  domain_name = "${local.branch_slug}.dev.fullstack-app.com"
  use_cognito = var.use_cognito

  # Ephemeral environment flags
  enable_deletion_protection = false  # Allow easy cleanup
  backup_retention_period   = 1       # Minimal backup retention
  enable_monitoring         = false   # No monitoring for branches

  tags = local.common_tags
}