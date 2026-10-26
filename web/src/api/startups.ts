import { startups } from '../data/startups'
import type { Startup } from '../types'

// ponytail: fixtures; swap for Supabase queries in TASKS section 5
export async function getStartups(): Promise<Startup[]> {
  return startups
}

export async function getStartup(id: string): Promise<Startup | undefined> {
  return startups.find(s => s.id === id)
}
