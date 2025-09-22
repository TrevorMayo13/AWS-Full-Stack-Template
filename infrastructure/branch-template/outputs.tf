output "branch_environment_url" {
  description = "URL for this branch environment"
  value       = "https://${replace(replace(lower(var.branch_name), "/[^a-z0-9-]/", "-"), "/-+/", "-")}.dev.fullstack-app.com"
}

output "api_gateway_url" {
  description = "API Gateway URL for this branch"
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

# Environment metadata
output "environment_name" {
  description = "Environment name for this branch"
  value       = "dev-${replace(replace(lower(var.branch_name), "/[^a-z0-9-]/", "-"), "/-+/", "-")}"
}

output "branch_name" {
  description = "Git branch name"
  value       = var.branch_name
}

output "created_at" {
  description = "Timestamp when environment was created"
  value       = timestamp()
}

output "cleanup_after" {
  description = "Timestamp when environment should be cleaned up"
  value       = timeadd(timestamp(), "${var.ttl_hours}h")
}