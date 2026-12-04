import { http } from './http'
import type { AuthResponse, RequestOtpPayload, RequestOtpResponse, VerifyOtpPayload } from './types'

export async function requestOtp(payload: RequestOtpPayload): Promise<RequestOtpResponse> {
  const { data } = await http.post<RequestOtpResponse>('/v2/auth/request-otp', payload, {
    skipAuth: true,
  })
  return data
}

/**
 * withCredentials нужен, чтобы браузер принял cookie refresh_token из ответа.
 */
export async function verifyOtp(payload: VerifyOtpPayload): Promise<AuthResponse> {
  const { data } = await http.post<AuthResponse>('/v2/auth/verify-otp', payload, {
    skipAuth: true,
    withCredentials: true,
  })
  return data
}

/**
 * Refresh берётся сервером только из cookie refresh_token, тело запроса пустое.
 */
export async function refresh(): Promise<AuthResponse> {
  const { data } = await http.post<AuthResponse>('/refresh', undefined, {
    skipAuth: true,
    withCredentials: true,
  })
  return data
}
