import type { TError, TGenericErrorResponse } from "../interface/error"



const handleDuplicateError = (err: any): TGenericErrorResponse => {
  const match = err.message.match(/"([^"]*)"/)
  const extractedMessage = match && match[1]

  const errorSources: TError = [
    {
      path: "",
      message: `${extractedMessage} already exists`,
    },
  ]

  const statusCode = 400

  return {
    statusCode,
    message: "Duplicate Entry Error",
    errorSources,
  }
}

export default handleDuplicateError
