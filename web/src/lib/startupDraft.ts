import { thisMonth } from './date';
import { canvasFields, finFields, planFields, signedFin, type StartupDraft } from '../data/startupDraft';
export const steps = [
    { id: 'company', label: 'Company information' },
    { id: 'problem', label: 'Problem & solution' },
    { id: 'team', label: 'Team' },
    { id: 'canvas', label: 'Business model canvas' },
    { id: 'plan', label: 'Business plan' },
    { id: 'financials', label: 'Financial projection' },
    { id: 'terms', label: 'Investment requirements & terms' },
    { id: 'submit', label: 'Review and submit' },
] as const;
export type StepId = (typeof steps)[number]['id'];
export const formSteps = steps.filter(s => s.id !== 'submit');
export const DESCRIPTION_MAX = 600;
export const parseAmount = (v: string) => (/^-?\d[\d,]*(\.\d+)?$/.test(v.trim()) ? Number(v.trim().replace(/,/g, '')) : NaN);
const isUrl = (v: string) => /^(https?:\/\/)?[\w-]+(\.[\w-]+)+(\/\S*)?$/i.test(v.trim());
const needs = (v: string) => !v.trim();
export function validateStep(step: StepId, d: StartupDraft, now = new Date()): Record<string, string> {
    const er: Record<string, string> = {};
    switch (step) {
        case 'company':
            if (needs(d.name))
                er.name = 'Enter the startup name.';
            if (!d.industry)
                er.industry = 'Choose an industry.';
            if (!d.founded)
                er.founded = 'Enter the month the company was founded.';
            else if (d.founded > thisMonth(now))
                er.founded = 'The founding date can’t be in the future.';
            if (needs(d.city))
                er.city = 'Enter the city.';
            if (!d.country)
                er.country = 'Choose a country.';
            if (d.website.trim() && !isUrl(d.website))
                er.website = 'Enter a web address like qafla.sa.';
            if (needs(d.description))
                er.description = 'Describe what the company does.';
            else if (d.description.length > DESCRIPTION_MAX)
                er.description = `Keep it under ${DESCRIPTION_MAX} characters.`;
            if (!d.stage)
                er.stage = 'Choose a business stage.';
            if (!/^\d+$/.test(d.employees) || Number(d.employees) < 1)
                er.employees = 'Enter the number of employees.';
            if (!d.current)
                er.current = 'Choose the current status.';
            break;
        case 'problem':
            if (needs(d.problem))
                er.problem = 'Describe the problem you solve.';
            if (needs(d.solution))
                er.solution = 'Describe your solution.';
            if (needs(d.market))
                er.market = 'Describe your target market.';
            if (needs(d.model))
                er.model = 'Describe how you make money.';
            if (d.users.trim() && !/^\d+$/.test(d.users.replace(/,/g, '')))
                er.users = 'Enter a whole number.';
            if (d.growth.trim() && Number.isNaN(parseAmount(d.growth)))
                er.growth = 'Enter a percentage, like 40.';
            break;
        case 'team':
            d.team.forEach((m, i) => {
                if (needs(m.name))
                    er[`team-${i}-name`] = 'Enter a name.';
                if (needs(m.role))
                    er[`team-${i}-role`] = 'Enter a role.';
            });
            if (!d.team.length)
                er['add-member'] = 'Add at least one team member.';
            break;
        case 'canvas':
            for (const [k, label] of canvasFields)
                if (needs(d.canvas[k]))
                    er[`canvas-${k}`] = `Fill in ${label.toLowerCase()}.`;
            break;
        case 'plan':
            for (const [k, label] of planFields)
                if (needs(d.plan[k]))
                    er[`plan-${k}`] = `Fill in ${label.toLowerCase()}.`;
            break;
        case 'financials':
            for (const [k] of finFields) {
                const n = parseAmount(d.fin[k]);
                if (Number.isNaN(n))
                    er[`fin-${k}`] = 'Enter a number. Use 0 if it doesn’t apply.';
                else if (n < 0 && !signedFin.includes(k))
                    er[`fin-${k}`] = 'This can’t be negative.';
            }
            break;
        case 'terms':
            if (!d.required)
                er.required = 'Enter the amount you are raising.';
            if (!d.minTicket)
                er.minTicket = 'Enter the smallest ticket you accept.';
            else if (d.required && d.minTicket > d.required)
                er.minTicket = 'The smallest ticket can’t be more than the amount you are raising.';
            if (!d.maxTicket)
                er.maxTicket = 'Enter the largest ticket you accept.';
            else if (d.minTicket && d.maxTicket < d.minTicket)
                er.maxTicket = 'The largest ticket must be at least the smallest.';
            if (needs(d.purpose))
                er.purpose = 'Say what the funding is for.';
            if (!d.investorType)
                er.investorType = 'Choose a preferred investor type.';
            if (!d.partnership)
                er.partnership = 'Choose a partnership type.';
            else if (d.partnership === 'Equity') {
                const p = parseAmount(d.equity);
                if (!(p > 0 && p <= 100))
                    er.equity = 'Enter a percentage between 0 and 100.';
            }
            else if (d.partnership === 'Revenue share' || d.partnership === 'Temporary partnership') {
                const m = Number(d.duration);
                if (!(Number.isInteger(m) && m >= 1 && m <= 120))
                    er.duration = 'Enter a duration between 1 and 120 months.';
            }
            break;
    }
    return er;
}
export const isStepComplete = (step: StepId, d: StartupDraft) => !Object.keys(validateStep(step, d)).length;
