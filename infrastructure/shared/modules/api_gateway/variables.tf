variable "app_name" {
  description = "Name of the application"
  type        = string
}

variable "environment" {
  description = "Environment name"
  type        = string
}

variable "lambda_functions" {
  description = "Map of Lambda function information"
  type = map(object({
    function_name = string
    invoke_arn    = string
  }))
}

variable "user_pool_arn" {
  description = "Cognito User Pool ARN"
  type        = string
}

variable "frontend_domains" {
  description = "List of frontend domains for CORS"
  type        = list(string)
}

variable "tags" {
  description = "A map of tags to assign to the resource"
  type        = map(string)
  default     = {}
}