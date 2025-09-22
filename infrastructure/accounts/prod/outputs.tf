output "api_gateway_url" {
  description = "API Gateway URL"
  value       = module.fullstack_app.api_gateway_url
}

output "cloudfront_domain_name" {
  description = "CloudFront distribution domain name"
  value       = module.fullstack_app.cloudfront_domain_name
}

output "user_pool_id" {
  description = "Cognito User Pool ID"
  value       = module.fullstack_app.user_pool_id
}

output "user_pool_client_id" {
  description = "Cognito User Pool Client ID"
  value       = module.fullstack_app.user_pool_client_id
}

output "frontend_bucket_name" {
  description = "Frontend S3 bucket name"
  value       = module.fullstack_app.frontend_bucket_name
}

output "uploads_bucket_name" {
  description = "Uploads S3 bucket name"
  value       = module.fullstack_app.uploads_bucket_name
}

output "db_endpoint" {
  description = "RDS database endpoint"
  value       = module.fullstack_app.db_endpoint
  sensitive   = true
}

# Production-specific outputs
output "environment" {
  description = "Environment name"
  value       = "production"
}

output "account_id" {
  description = "AWS Account ID"
  value       = data.aws_caller_identity.current.account_id
}