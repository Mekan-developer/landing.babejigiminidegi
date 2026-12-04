/**
 * Типы запросов и ответов. Составлены по реальным ответам Laravel API
 * (server-side/app/Http/Controllers, Resources, bruno/ene-mahri-app).
 */

export type Lang = 'tk' | 'ru'

export interface ApiErrorBody {
  success?: false
  message?: string
  /** Laravel-валидация: поле → список сообщений */
  errors?: Record<string, string[]>
}

/* ---------- Auth ---------- */

export interface RequestOtpPayload {
  phone: string
}

export type OtpDelivery = 'sms' | 'manual'

export interface RequestOtpResponse {
  success: boolean
  message: string
  delivery: OtpDelivery
  delivery_message: string | null
}

export interface VerifyOtpPayload {
  phone: string
  code: string
}

/** Эффективный статус подписки (UserSubscriptionStatusResolver). */
export type SubscriptionStatus = 'active' | 'expired' | 'deactivated'

/** Пользователь (Resources/User/IndexResource). */
export interface AppUser {
  id: number
  full_name: string | null
  phone: string
  email: string | null
  status: string | null
  subscription_status: SubscriptionStatus
  /** «Y-m-d H:i:s», без часового пояса */
  subscription_starts_at: string | null
  /** «Y-m-d H:i:s», без часового пояса */
  subscription_ends_at: string | null
  subscription_activated_by: string | null
  created_at?: string | null
  updated_at?: string | null
}

export interface AuthData {
  user: AppUser
  token: string
  token_type: string
  expires_in: number
  refresh_token?: string
  refresh_expires_in?: number
  /** Есть только в verify-otp */
  is_new?: boolean
}

export interface AuthResponse {
  success: boolean
  data: AuthData
}

/* ---------- Plans ---------- */

export interface SubscriptionPlan {
  id: number
  name_tm: string
  name_ru: string
  days: number
  /** decimal:2 — приходит строкой, например "49.00" */
  price: string | number
  currency: string
}

export interface PlansResponse {
  success: boolean
  data: SubscriptionPlan[]
}

/* ---------- Payment ---------- */

export type PaymentGateway = 'mpi' | 'rysgal' | 'senagat'

export interface InitiatePaymentPayload {
  plan_id: number
  gateway?: PaymentGateway
}

export interface InitiatePaymentResponse {
  success: boolean
  payment_url: string
  payment_id: number
}

/** Значения Payment::STATUS_* на сервере. */
export type PaymentStatus = 'pending' | 'success' | 'failed' | 'expired'

/**
 * Модель платежа в ответе статуса. Только для уже обработанных платежей:
 * сервер отдаёт «сырую» модель Payment, поэтому поле называется payment_status.
 */
export interface PaymentRecord {
  id: number
  payment_status: PaymentStatus
  amount?: string | number
  currency?: string
  paid_at?: string | null
  plan_id?: number | null
}

export interface PaymentStatusResponse {
  success: boolean
  /** Источник истины для UI */
  status: PaymentStatus
  /** Есть, только если платёж был обработан до запроса */
  payment?: PaymentRecord
  /** Есть, только если сервер сам опрашивал банк в этом запросе */
  result?: Record<string, unknown>
  /** Только при status = success */
  message?: string | null
}

/* ---------- Promo ---------- */

export interface PromoValidatePayload {
  code: string
  plan_id?: number
}

export interface PromoValidateData {
  valid: boolean
  message: string | null
  subscription_grant_unit: string | null
  subscription_grant_value: number | null
  grant_calendar_days: number | null
}

export interface PromoValidateResponse {
  success: boolean
  data: PromoValidateData
  message?: string | null
}

export interface PromoSubscription {
  id: number
  start_date: string | null
  end_date: string | null
  status: string
  activated_by: string | null
}

export interface PromoRedeemResponse {
  success: boolean
  message: string
  data: {
    user: AppUser
    subscription: PromoSubscription
    payment: Record<string, unknown>
  }
}

/* ---------- Profile ---------- */

/** GET /profile: плоский пользователь (IndexResource), без вложенного subscription. */
export interface ProfileResponse {
  success: boolean
  data: AppUser
}
