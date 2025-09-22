locals {
  name_prefix = "${var.app_name}-${var.environment}"

  # Load API configuration from shared file
  api_config = jsondecode(file("${path.root}/../api-config.json"))

  # Create endpoint map for easier iteration
  endpoints = local.api_config.endpoints
}

# API Gateway REST API
resource "aws_api_gateway_rest_api" "main" {
  name = "${local.name_prefix}-api"

  endpoint_configuration {
    types = ["REGIONAL"]
  }

  tags = merge(var.tags, {
    Name = "${local.name_prefix}-api"
  })
}

# Create resources for each unique path
resource "aws_api_gateway_resource" "endpoints" {
  for_each = toset([for k, v in local.endpoints : v.path])

  rest_api_id = aws_api_gateway_rest_api.main.id
  parent_id   = aws_api_gateway_rest_api.main.root_resource_id
  path_part   = split("/", each.value)[length(split("/", each.value)) - 1]
}

# Create parent resources for nested paths (like /api/auth/*)
resource "aws_api_gateway_resource" "api" {
  rest_api_id = aws_api_gateway_rest_api.main.id
  parent_id   = aws_api_gateway_rest_api.main.root_resource_id
  path_part   = "api"
}

resource "aws_api_gateway_resource" "auth" {
  rest_api_id = aws_api_gateway_rest_api.main.id
  parent_id   = aws_api_gateway_resource.api.id
  path_part   = "auth"
}

resource "aws_api_gateway_resource" "users" {
  rest_api_id = aws_api_gateway_rest_api.main.id
  parent_id   = aws_api_gateway_resource.api.id
  path_part   = "users"
}

# Specific resources
resource "aws_api_gateway_resource" "health" {
  rest_api_id = aws_api_gateway_rest_api.main.id
  parent_id   = aws_api_gateway_resource.api.id
  path_part   = "health"
}

resource "aws_api_gateway_resource" "register" {
  rest_api_id = aws_api_gateway_rest_api.main.id
  parent_id   = aws_api_gateway_resource.auth.id
  path_part   = "register"
}

resource "aws_api_gateway_resource" "login" {
  rest_api_id = aws_api_gateway_rest_api.main.id
  parent_id   = aws_api_gateway_resource.auth.id
  path_part   = "login"
}

resource "aws_api_gateway_resource" "profile" {
  rest_api_id = aws_api_gateway_rest_api.main.id
  parent_id   = aws_api_gateway_resource.auth.id
  path_part   = "profile"
}

resource "aws_api_gateway_resource" "refresh" {
  rest_api_id = aws_api_gateway_rest_api.main.id
  parent_id   = aws_api_gateway_resource.auth.id
  path_part   = "refresh"
}

resource "aws_api_gateway_resource" "users_profile" {
  rest_api_id = aws_api_gateway_rest_api.main.id
  parent_id   = aws_api_gateway_resource.users.id
  path_part   = "profile"
}

resource "aws_api_gateway_resource" "uploads" {
  rest_api_id = aws_api_gateway_rest_api.main.id
  parent_id   = aws_api_gateway_resource.api.id
  path_part   = "uploads"
}

# Map endpoints to their resources
locals {
  endpoint_resources = {
    "health"                = aws_api_gateway_resource.health.id
    "auth-register"         = aws_api_gateway_resource.register.id
    "auth-login"            = aws_api_gateway_resource.login.id
    "auth-profile"          = aws_api_gateway_resource.profile.id
    "auth-refresh"          = aws_api_gateway_resource.refresh.id
    "users-update-profile"  = aws_api_gateway_resource.users_profile.id
    "users-delete-profile"  = aws_api_gateway_resource.users_profile.id
    "uploads"               = aws_api_gateway_resource.uploads.id
  }
}

# Create methods for each endpoint
resource "aws_api_gateway_method" "endpoint_methods" {
  for_each = local.endpoints

  rest_api_id   = aws_api_gateway_rest_api.main.id
  resource_id   = local.endpoint_resources[each.key]
  http_method   = each.value.method
  authorization = "NONE"
}

# Create OPTIONS methods for CORS
resource "aws_api_gateway_method" "options_methods" {
  for_each = local.endpoints

  rest_api_id   = aws_api_gateway_rest_api.main.id
  resource_id   = local.endpoint_resources[each.key]
  http_method   = "OPTIONS"
  authorization = "NONE"
}

# Create Lambda integrations for each endpoint
resource "aws_api_gateway_integration" "lambda_integrations" {
  for_each = local.endpoints

  rest_api_id = aws_api_gateway_rest_api.main.id
  resource_id = local.endpoint_resources[each.key]
  http_method = aws_api_gateway_method.endpoint_methods[each.key].http_method

  integration_http_method = "POST"
  type                   = "AWS_PROXY"
  uri                    = var.lambda_functions[each.key].invoke_arn
}

# Create CORS OPTIONS integrations
resource "aws_api_gateway_integration" "options_integrations" {
  for_each = local.endpoints

  rest_api_id = aws_api_gateway_rest_api.main.id
  resource_id = local.endpoint_resources[each.key]
  http_method = aws_api_gateway_method.options_methods[each.key].http_method

  type = "MOCK"
  request_templates = {
    "application/json" = "{\"statusCode\": 200}"
  }
}

# CORS method responses
resource "aws_api_gateway_method_response" "options_responses" {
  for_each = local.endpoints

  rest_api_id = aws_api_gateway_rest_api.main.id
  resource_id = local.endpoint_resources[each.key]
  http_method = aws_api_gateway_method.options_methods[each.key].http_method
  status_code = "200"

  response_parameters = {
    "method.response.header.Access-Control-Allow-Headers" = true
    "method.response.header.Access-Control-Allow-Methods" = true
    "method.response.header.Access-Control-Allow-Origin"  = true
    "method.response.header.Access-Control-Allow-Credentials" = true
  }
}

# CORS integration responses
resource "aws_api_gateway_integration_response" "options_integration_responses" {
  for_each = local.endpoints

  rest_api_id = aws_api_gateway_rest_api.main.id
  resource_id = local.endpoint_resources[each.key]
  http_method = aws_api_gateway_method.options_methods[each.key].http_method
  status_code = aws_api_gateway_method_response.options_responses[each.key].status_code

  response_parameters = {
    "method.response.header.Access-Control-Allow-Headers" = "'Content-Type,X-Amz-Date,Authorization,X-Api-Key,X-Amz-Security-Token'"
    "method.response.header.Access-Control-Allow-Methods" = "'GET,OPTIONS,POST,PUT,DELETE'"
    "method.response.header.Access-Control-Allow-Origin"  = "'http://localhost:5173'"
    "method.response.header.Access-Control-Allow-Credentials" = "'true'"
  }
}

# Lambda permissions for each function
resource "aws_lambda_permission" "api_gateway_permissions" {
  for_each = local.endpoints

  statement_id  = "AllowExecutionFromAPIGateway-${each.key}"
  action        = "lambda:InvokeFunction"
  function_name = var.lambda_functions[each.key].function_name
  principal     = "apigateway.amazonaws.com"
  source_arn    = "${aws_api_gateway_rest_api.main.execution_arn}/*/*"
}

# API Gateway Deployment
resource "aws_api_gateway_deployment" "main" {
  rest_api_id = aws_api_gateway_rest_api.main.id
  stage_name  = var.environment

  depends_on = [
    aws_api_gateway_integration.lambda_integrations,
    aws_api_gateway_integration.options_integrations
  ]

  lifecycle {
    create_before_destroy = true
  }

  # Force redeployment when configuration changes
  triggers = {
    redeployment = sha1(jsonencode([
      local.endpoints,
      var.lambda_functions
    ]))
  }
}

# API Gateway Stage
resource "aws_api_gateway_stage" "main" {
  deployment_id = aws_api_gateway_deployment.main.id
  rest_api_id   = aws_api_gateway_rest_api.main.id
  stage_name    = var.environment

  tags = var.tags
}

data "aws_caller_identity" "current" {}
data "aws_region" "current" {}