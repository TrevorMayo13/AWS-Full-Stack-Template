variable "aws_region" {
  description = "AWS region for resources"
  type        = string
  default     = "us-east-1"
}

variable "availability_zones" {
  description = "List of availability zones"
  type        = list(string)
  default     = ["us-east-1a", "us-east-1b", "us-east-1c"]
}

variable "db_name" {
  description = "Database name"
  type        = string
  default     = "fullstack_prod"
}

variable "db_username" {
  description = "Database username"
  type        = string
  default     = "admin"
}

variable "db_password" {
  description = "Database password"
  type        = string
  sensitive   = true
}

variable "frontend_domains" {
  description = "List of frontend domains for CORS"
  type        = list(string)
  default     = ["https://fullstack-app.com", "https://www.fullstack-app.com"]
}

variable "domain_name" {
  description = "Domain name for the application"
  type        = string
  default     = "fullstack-app.com"
}

variable "use_cognito" {
  description = "Whether to use Cognito for authentication"
  type        = bool
  default     = true
}