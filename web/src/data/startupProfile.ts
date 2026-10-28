export interface CanvasCell {
    label: string;
    body: string;
    span?: 'row' | 'col2' | 'col3';
    highlight?: boolean;
}
export interface Doc {
    ext: string;
    name: string;
    size: string;
    access: 'Download' | 'After first contact' | 'In Deal Room only';
}
export interface StartupProfile {
    logo: string;
    tagline: string;
    location: string;
    founded: string;
    web: string;
    overview: string;
    pillars: {
        title: string;
        body: string;
    }[];
    modelHeadline: string;
    canvas: CanvasCell[];
    planSections: string;
    metrics: {
        value: string;
        label: string;
    }[];
    revenue: {
        actual: number[];
        projected: number[];
        max: number;
        labels: [
            string,
            string,
            string
        ];
    };
    finance: [
        string,
        string
    ][];
    team: {
        name: string;
        initials: string;
        role: string;
        bio: string;
    }[];
    funds: {
        label: string;
        pct: number;
        color: string;
    }[];
    terms: [
        string,
        string
    ][];
    docs: Doc[];
    verification: {
        title: string;
        detail: string;
    }[];
    maxTicket: number;
    offersReceived: number;
    committedPct: number;
    rep: {
        name: string;
        first: string;
        initials: string;
        role: string;
    };
    dealId?: string;
}
