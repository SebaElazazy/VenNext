export type Check = 'v' | 'p' | 'c' | 'r' | 'n';
export const checkStatus: Record<Check, string> = { v: 'Verified', p: 'Pending', c: 'Requires changes', r: 'Rejected', n: 'Not submitted' };
export interface QueueItem {
    id: string;
    code: string;
    name: string;
    meta: string;
    rep: string;
    submitted: Date | null;
    checks: [
        Check,
        Check,
        Check
    ];
}
export const checkLabels = ['Identity', 'Business', 'Documents'];
export const checkDescriptions = ['Representative ID and authority letter', 'Commercial registration and ownership', 'Financial statements, pitch deck'];
export interface AdminConsoleData {
    queue: QueueItem[];
    stats: {
        users: number;
        startups: number;
        investors: number;
        offers: number;
        accepted: number;
    };
    industries: [
        string,
        number,
        number
    ][];
    offerMonitoring: {
        id: string;
        pair: string;
        amt: string;
        status: 'Under negotiation' | 'Pending' | 'Changes requested' | 'Accepted' | 'Rejected' | 'Withdrawn' | 'Expired';
    }[];
    reports: {
        id: string;
        open: boolean;
        status: 'Open' | 'Resolved' | 'Dismissed';
        when: string;
        t: string;
    }[];
}
