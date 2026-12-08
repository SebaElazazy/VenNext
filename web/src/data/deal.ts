export type TimelineMarker = 'circle' | 'ring' | 'square' | 'outline';
export interface TimelineEvent {
    when: string;
    kind: string;
    title: string;
    body: string;
    marker: TimelineMarker;
    terms?: boolean;
}
export interface DealMessage {
    initials: string;
    who: string;
    org: string;
    when: string;
    text: string;
    mine: boolean;
}
export interface DealFile {
    id: string;
    fileId: string;
    ext: string;
    name: string;
    size: string;
    by: string;
    access: string;
    date: string;
}
export interface Deal {
    id: string;
    opened: string;
    status: string;
    startup: {
        id: string;
        name: string;
        verified: boolean;
    };
    investor: {
        name: string;
        idVerified: boolean;
    };
    counterpart: {
        name: string;
        first: string;
        zone: string;
        zoneNote: string;
    };
    pipeline: {
        label: string;
        state: 'done' | 'current' | 'todo';
    }[];
    timeline: TimelineEvent[];
    messages: DealMessage[];
    files: DealFile[];
    nextMeeting?: {
        date: string;
        time: string;
        agenda: string;
    };
    pastMeetings: {
        title: string;
        date: string;
    }[];
    pendingMeetings: {
        id: string;
        title: string;
        agenda: string;
        slots: {
            id: string;
            startsAt: string;
        }[];
    }[];
    slotDays: string[];
    slotTimes: string[];
    slotStartsAt: string[];
    initialSlots: number[];
    terms: {
        version: string;
        amount: string;
        proposedBy: string;
        awaiting: string;
        rows: {
            label: string;
            value: string;
            prev?: string;
        }[];
    };
    keyDates: {
        label: string;
        date: string;
    }[];
    participants: {
        initials: string;
        name: string;
        org: string;
        mine: boolean;
    }[];
}
