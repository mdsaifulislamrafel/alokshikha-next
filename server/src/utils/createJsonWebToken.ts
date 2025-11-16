import jwt, { Secret, SignOptions } from "jsonwebtoken"

type TimeString = `${number}${"s" | "m" | "h" | "d" | "w" | "y"}`

export const createJSONWebToken = (
  payload: object,
  jwtSecretKey: Secret,
  expiresIn: TimeString
): string => {
  if (typeof payload !== "object" || !payload) {
    throw new Error("Payload must be a non-empty object")
  }

  if (typeof jwtSecretKey !== "string" || jwtSecretKey === "") {
    throw new Error("Secret key must be a non-empty string")
  }

  try {
    const token = jwt.sign(payload, jwtSecretKey, { expiresIn })
    return token
  } catch (error) {
    console.error("Failed to sign the JWT", error)
    throw error
  }
}
