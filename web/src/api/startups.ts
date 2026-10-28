import type { Startup } from '../types';
export async function getStartups(): Promise<Startup[]> {
    return [];
}
export async function getStartup(_id: string): Promise<Startup | undefined> {
    return undefined;
}
