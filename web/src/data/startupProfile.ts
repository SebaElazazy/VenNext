export interface CanvasCell {
    label: string;
    body: string;
    span?: 'row' | 'col2' | 'col3';
    highlight?: boolean;
}
export interface Doc {
    fileId: string;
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
        max: number;
        labels: string[];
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
    maxTicket: number | null;
    offersReceived: number | null;
    committedPct: number | null;
    rep: {
        name: string;
        first: string;
        initials: string;
        role: string;
    };
    dealId?: string;
}
