import type { AdminConsoleData } from '../data/admin';
import type { FounderDashboardData } from '../data/founderDashboard';
import type { InvestorDashboardData } from '../data/investorDashboard';
export async function getFounderDashboard(): Promise<FounderDashboardData> {
    return { startup: null, views: [], offers: [], readiness: [], checks: ['n', 'n', 'n'] };
}
export async function getInvestorDashboard(): Promise<InvestorDashboardData> {
    return { thesis: '', matches: [], sentOffers: [], favorites: [], history: [], committed: 0 };
}
export async function getAdminConsole(): Promise<AdminConsoleData> {
    return { queue: [], stats: { users: 0, startups: 0, investors: 0, offers: 0, accepted: 0 }, industries: [], offerMonitoring: [], reports: [] };
}
