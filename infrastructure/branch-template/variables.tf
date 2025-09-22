variable "aws_region" {
  description = "AWS region for resources"
  type        = string
  default     = "us-east-1"
}

variable "branch_name" {
  description = "Git branch name for this ephemeral environment"
  type        = string
  validation {
    condition     = can(regex("^[a-zA-Z0-9_/-]+$", var.branch_name))
    error_message = "Branch name must contain only alphanumeric characters, underscores, hyphens, and forward slashes."
  }
}

variable "created_by" {
  description = "Username or system that created this environment"
  type        = string
  default     = "ci-cd"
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

variable "use_cognito" {
  description = "Whether to use Cognito for authentication"
  type        = bool
  default     = true
}

# Cleanup configuration
variable "ttl_hours" {
  description = "Time to live for this environment in hours (for automatic cleanup)"
  type        = number
  default     = 168  # 7 days
}

variable "auto_cleanup" {
  description = "Enable automatic cleanup after TTL expires"
  type        = bool
  default     = true
}