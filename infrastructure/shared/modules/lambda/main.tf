# Define Lambda functions
locals {
  lambda_functions = {
    "health" = {
      handler = "handler.main"
      timeout = 10
    },
    "users-update-profile" = {
      handler = "handler.main"
      timeout = 20
    },
    "users-delete-profile" = {
      handler = "handler.main"
      timeout = 20
    },
    "uploads" = {
      handler = "handler.main"
      timeout = 60
    }
  }
}

# Create individual Lambda functions
resource "aws_lambda_function" "functions" {
  for_each = local.lambda_functions

  filename         = data.archive_file.lambda_zip[each.key].output_path
  function_name    = "${local.name_prefix}-${each.key}"
  role            = aws_iam_role.lambda_role.arn
  handler         = each.value.handler
  runtime         = "nodejs18.x"
  timeout         = each.value.timeout
  memory_size     = 512

  source_code_hash = data.archive_file.lambda_zip[each.key].output_base64sha256

  vpc_config {
    subnet_ids         = var.private_subnet_ids
    security_group_ids = [aws_security_group.lambda.id]
  }

  environment {
    variables = {
      NODE_ENV        = var.environment
      DB_HOST         = var.db_endpoint
      DB_NAME         = var.db_name
      DB_USER         = var.db_username
      DB_PASSWORD     = var.db_password
      JWT_SECRET      = random_password.jwt_secret.result
      JWT_EXPIRES_IN  = "24h"
      USER_POOL_ID    = var.user_pool_id
      USER_POOL_CLIENT_ID = var.user_pool_client_id
      UPLOADS_BUCKET  = var.uploads_bucket_name
      USE_COGNITO     = tostring(var.use_cognito)
      FRONTEND_URL    = var.frontend_url
    }
  }

  depends_on = [
    aws_iam_role_policy_attachment.lambda_basic_execution,
    aws_iam_role_policy_attachment.lambda_vpc_execution,
    aws_cloudwatch_log_group.lambda_logs,
  ]

  tags = var.tags
}

# Create zip files for individual Lambda functions
data "archive_file" "lambda_zip" {
  for_each = local.lambda_functions

  type        = "zip"
  source_dir  = "${path.root}/../lambda/${each.key}"
  output_path = "${path.root}/../lambda/${each.key}.zip"
}

# CloudWatch Log Groups for Lambda functions
resource "aws_cloudwatch_log_group" "lambda_logs" {
  for_each = local.lambda_functions

  name              = "/aws/lambda/${local.name_prefix}-${each.key}"
  retention_in_days = 7
  tags = var.tags
}

# Security Group for Lambda
resource "aws_security_group" "lambda" {
  name_prefix = "${local.name_prefix}-lambda-"
  vpc_id      = var.vpc_id

  egress {
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }

  tags = merge(var.tags, {
    Name = "${local.name_prefix}-lambda-sg"
  })
}

# Random password for JWT secret
resource "random_password" "jwt_secret" {
  length  = 32
  special = true
}

locals {
  name_prefix = "${var.app_name}-${var.environment}"
}

# Data sources
data "aws_caller_identity" "current" {}
data "aws_region" "current" {}

# IAM Role for Lambda functions
resource "aws_iam_role" "lambda_role" {
  name = "${local.name_prefix}-lambda-role"

  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Action = "sts:AssumeRole"
        Effect = "Allow"
        Principal = {
          Service = "lambda.amazonaws.com"
        }
      }
    ]
  })

  tags = var.tags
}

# Basic Lambda execution policy
resource "aws_iam_role_policy_attachment" "lambda_basic_execution" {
  policy_arn = "arn:aws:iam::aws:policy/service-role/AWSLambdaBasicExecutionRole"
  role       = aws_iam_role.lambda_role.name
}

# VPC execution policy for Lambda
resource "aws_iam_role_policy_attachment" "lambda_vpc_execution" {
  policy_arn = "arn:aws:iam::aws:policy/service-role/AWSLambdaVPCAccessExecutionRole"
  role       = aws_iam_role.lambda_role.name
}

# Duplicate security group removed - using the one defined earlier

# Outputs are defined in outputs.tf

terraform {
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
    archive = {
      source  = "hashicorp/archive"
      version = "~> 2.0"
    }
    random = {
      source  = "hashicorp/random"
      version = "~> 3.0"
    }
  }
}