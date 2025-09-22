output "lambda_functions" {
  description = "Map of Lambda function information"
  value = {
    for name, function in aws_lambda_function.functions : name => {
      function_name = function.function_name
      invoke_arn    = function.invoke_arn
      arn          = function.arn
    }
  }
}

output "function_names" {
  description = "Names of all Lambda functions"
  value = {
    for name, function in aws_lambda_function.functions : name => function.function_name
  }
}

output "function_arns" {
  description = "ARNs of all Lambda functions"
  value = {
    for name, function in aws_lambda_function.functions : name => function.arn
  }
}

output "function_invoke_arns" {
  description = "Invoke ARNs of all Lambda functions"
  value = {
    for name, function in aws_lambda_function.functions : name => function.invoke_arn
  }
}

