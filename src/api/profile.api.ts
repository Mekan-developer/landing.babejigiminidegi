import { http } from './http'
import type { AppUser, ProfileResponse } from './types'

export async function fetchProfile(): Promise<AppUser> {
  const { data } = await http.get<ProfileResponse>('/profile')
  return data.data
}
