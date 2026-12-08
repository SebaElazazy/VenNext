import { money } from './format';
import { stageOptions } from '../data/investorProfile';
import { industries } from '../data/startups';
import type { Industry, Stage } from '../types';

export function investorThesisLine(ind: Industry[], stages: Stage[], min: number, max: number, geographies: string[]) {
    if (!ind.length || !stages.length || !min || !max || !geographies.length)
        return null;

    const list = (values: string[]) => values.length < 3
        ? values.join(' and ')
        : `${values.slice(0, -1).join(', ')} and ${values.at(-1)}`;
    const orderedStages = stageOptions.filter(stage => stages.includes(stage));
    const stageLabel = orderedStages.length > 1
        ? `${orderedStages[0]} to ${orderedStages.at(-1)}`
        : orderedStages[0];
    const geographyLabel = geographies.length === 1 ? geographies[0] : `${geographies.length} markets`;
    const industryNames = industries
        .filter(industry => ind.includes(industry))
        .map((industry, index) => index ? industry.toLowerCase() : industry);
    if (!industryNames.length || !stageLabel)
        return null;

    return `${list(industryNames)}, ${stageLabel}, ${money(min)}–${money(max)} tickets across ${geographyLabel}.`;
}
