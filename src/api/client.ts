export const API_URL = 'https://hiring-dev.internal.kloudspot.com'
export const SOCKET_URL = API_URL

export type Zone = {
  zoneId: string
  name: string
  securityLevel: 'low' | 'medium' | 'high'
}

export type Site = {
  siteId: string
  name: string
  city: string
  country: string
  timezone: string
  zones: Zone[]
}

export type OccupancyBucket = {
  utc: number
  local: string
  avg: number
}

export type DemographicsBucket = {
  utc: number
  local: string
  male: number
  female: number
}

export type EntryExitRecord = {
  personId: string
  personName: string
  gender: string | null
  zoneId: string
  zoneName: string
  severity: string
  entryUtc: number
  entryLocal: string
  exitUtc: number | null
  exitLocal: string | null
  dwellMinutes: number | null
}

export type EntryExitPage = {
  totalRecords: number
  totalPages: number
  pageNumber: number
  pageSize: number
  records: EntryExitRecord[]
}

export type Range = {
  siteId: string
  fromUtc: number
  toUtc: number
}

export class ApiError extends Error {
  status: number

  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

type RequestInit_ = {
  method?: 'GET' | 'POST'
  body?: unknown
  token?: string
}

async function request<T>(path: string, { method = 'GET', body, token }: RequestInit_ = {}): Promise<T> {
  const res = await fetch(API_URL + path, {
    method,
    headers: {
      ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
      ...(token ? { Authorization: 'Bearer ' + token } : {}),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  })

  if (!res.ok) {
    // the API answers with either message or errorMessage, and not always JSON
    const payload = await res.json().catch(() => null)
    const message = payload?.message ?? payload?.errorMessage ?? 'Request failed (' + res.status + ')'
    throw new ApiError(res.status, message)
  }

  return res.json() as Promise<T>
}

export function login(email: string, password: string) {
  return request<{ token: string }>('/api/auth/login', {
    method: 'POST',
    body: { email, password },
  })
}

export function fetchSites(token: string) {
  return request<Site[]>('/api/sites', { token })
}

export function fetchFootfall(token: string, range: Range) {
  return request<{ footfall: number }>('/api/analytics/footfall', { method: 'POST', body: range, token })
}

export function fetchDwell(token: string, range: Range) {
  return request<{ avgDwellMinutes: number; dwellRecords: number }>('/api/analytics/dwell', {
    method: 'POST',
    body: range,
    token,
  })
}

export function fetchOccupancy(token: string, range: Range) {
  return request<{ timezone: string; buckets: OccupancyBucket[] }>('/api/analytics/occupancy', {
    method: 'POST',
    body: range,
    token,
  })
}

export function fetchDemographics(token: string, range: Range) {
  return request<{ timezone: string; buckets: DemographicsBucket[] }>('/api/analytics/demographics', {
    method: 'POST',
    body: range,
    token,
  })
}

export function fetchEntries(token: string, range: Range, pageNumber: number, pageSize: number) {
  return request<EntryExitPage>('/api/analytics/entry-exit', {
    method: 'POST',
    body: { ...range, pageNumber, pageSize },
    token,
  })
}
