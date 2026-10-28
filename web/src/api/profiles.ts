import { emptyInvestorProfile, type InvestorProfile } from '../data/investorProfile';
import type { StartupDraft } from '../data/startupDraft';
export async function getInvestorProfile(): Promise<InvestorProfile> {
    return emptyInvestorProfile;
}
export async function getStartupDraft(): Promise<StartupDraft | undefined> {
    return undefined;
}
