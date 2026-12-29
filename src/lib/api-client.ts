export interface BackendErrorPayload {
  code?: string
  message?: string
  detail?: string
  fields?: Record<string, string | string[]>
}

export class ApiError extends Error {
  status: number
  code: string
  fields?: Record<string, string>

  constructor(
    status: number,
    code: string,
    message: string,
    fields?: Record<string, string>
  ) {
    super(message)
    this.name = "ApiError"
    this.status = status
    this.code = code
    this.fields = fields
  }
}

const proxyTarget = import.meta.env.DEV
  ? import.meta.env.VITE_API_PROXY_TARGET?.trim()
  : ""

export const API_BASE_URL = proxyTarget
  ? ""
  : (import.meta.env.VITE_API_BASE_URL || "http://localhost:8000").replace(/\/+$/, "")

const DISPLAY_BACKEND_URL = proxyTarget || API_BASE_URL

function normalizeFields(
  raw?: Record<string, string | string[]>
): Record<string, string> | undefined {
  if (!raw || typeof raw !== "object") return undefined
  const out: Record<string, string> = {}
  for (const [k, v] of Object.entries(raw)) {
    if (Array.isArray(v)) {
      if (v[0]) out[k] = String(v[0])
    } else if (typeof v === "string" && v.trim()) {
      out[k] = v
    }
  }
  return Object.keys(out).length > 0 ? out : undefined
}

function defaultMessageForStatus(status: number): string {
  switch (status) {
    case 400:
      return "Проверьте корректность введённых данных."
    case 401:
      return "Требуется вход в аккаунт."
    case 403:
      return "Недостаточно прав для выполнения этого действия."
    case 404:
      return "Запрашиваемый ресурс не найден."
    case 409:
      return "Конфликт данных. Возможно, запись уже существует."
    default:
      return status >= 500
        ? "Внутренняя ошибка сервера. Попробуйте позже."
        : "Не удалось выполнить запрос."
  }
}

export interface ApiRequestOptions extends Omit<RequestInit, "body"> {
  body?: unknown
  query?: Record<string, string | number | boolean | undefined | null>
}

export function buildQueryString(
  query?: Record<string, string | number | boolean | undefined | null>
): string {
  if (!query) return ""
  const params = new URLSearchParams()
  for (const [key, val] of Object.entries(query)) {
    if (val === undefined || val === null || val === "") continue
    params.set(key, String(val))
  }
  const str = params.toString()
  return str ? `?${str}` : ""
}

export async function apiRequest<T>(
  path: string,
  options: ApiRequestOptions = {}
): Promise<T> {
  const { body, query, headers: customHeaders, ...rest } = options
  const normalizedPath = path.startsWith("/") ? path : `/${path}`
  const url = `${API_BASE_URL}${normalizedPath}${buildQueryString(query)}`

  const headers = new Headers(customHeaders)
  headers.set("Accept", "application/json")
  let serializedBody: BodyInit | undefined
  if (body !== undefined) {
    headers.set("Content-Type", "application/json")
    serializedBody = JSON.stringify(body)
  }

  let response: Response
  try {
    response = await fetch(url, {
      ...rest,
      headers,
      body: serializedBody,
      credentials: "include",
    })
  } catch {
    throw new ApiError(
      0,
      "NETWORK_ERROR",
      "Сервер недоступен. Убедитесь, что backend запущен на " + DISPLAY_BACKEND_URL
    )
  }

  if (response.status === 204) {
    return undefined as T
  }

  const contentType = response.headers.get("content-type") ?? ""
  const isJson = contentType.includes("application/json")
  const data = isJson ? ((await response.json().catch(() => null)) as unknown) : null

  if (!response.ok) {
    const payload = (data && typeof data === "object" ? data : {}) as BackendErrorPayload
    const message =
      payload.message || payload.detail || defaultMessageForStatus(response.status)
    const code = payload.code || `HTTP_${response.status}`
    throw new ApiError(response.status, code, message, normalizeFields(payload.fields))
  }

  return data as T
}

export function getErrorMessage(err: unknown, fallback = "Произошла ошибка"): string {
  if (err instanceof ApiError) {
    if (err.fields && Object.keys(err.fields).length > 0) {
      const details = Object.entries(err.fields)
        .map(([field, msg]) => `${field}: ${msg}`)
        .join("; ")
      return `${err.message} (${details})`
    }
    return err.message
  }
  if (err instanceof Error && err.message) return err.message
  return fallback
}
