import { apiJson, apiRequest } from '../lib/apiClient';
import { getSessionToken } from '../lib/sessionToken';
import { supabase } from '../lib/supabase';
import { money } from '../lib/format';
import type { Deal } from '../data/deal';

const dealStatuses = ['Open', 'Under negotiation', 'Agreed', 'Closed'];
const eventKinds = [
    'Offer sent',
    'Offer countered',
    'Changes requested',
    'Offer accepted',
    'Offer rejected',
    'Offer withdrawn',
    'Offer expired',
    'Meeting requested',
    'Meeting confirmed',
    'File shared',
    'Note',
];

export async function getDeal(id: string): Promise<Deal> {
    const [dto, session] = await Promise.all([
        apiJson<any>(`/api/v1/deals/${id}`, { token: getSessionToken() }),
        supabase.auth.getSession(),
    ]);
    const userId = session.data.session?.user.id;
    if (!userId)
        throw new Error('Sign in to open this deal room.');
    if (dto.id !== id)
        throw new Error('The server returned a different deal room.');
    return mapDeal(dto, userId);
}

export async function getDeals(): Promise<Deal[]> {
    const [records, session] = await Promise.all([
        apiJson<any[]>('/api/v1/deals', { token: getSessionToken() }),
        supabase.auth.getSession(),
    ]);
    const userId = session.data.session?.user.id;
    if (!userId)
        throw new Error('Sign in to view your deal rooms.');
    return records.map(record => mapDeal(record, userId));
}

export async function addDealMessage(dealId: string, text: string): Promise<void> {
    await apiJson(`/api/v1/deals/${dealId}/messages`, {
        method: 'POST',
        body: { text },
        token: getSessionToken(),
    });
}

export async function addDealFile(dealId: string, fileId: string): Promise<void> {
    const result = await apiJson<{ id: string; fileId: string }>(`/api/v1/deals/${dealId}/files`, {
        method: 'POST',
        body: { fileId },
        token: getSessionToken(),
    });
    if (!result || typeof result.id !== 'string' || result.fileId !== fileId)
        throw new Error('The server did not confirm the file association.');
}

export async function getDealFileDownloadUrl(dealId: string, fileId: string): Promise<string> {
    const result = await apiJson<{ url: string }>(
        `/api/v1/deals/${dealId}/files/${fileId}/signed-url`,
        { token: getSessionToken() },
    );
    if (!result || typeof result.url !== 'string')
        throw new Error('The server did not return a download URL.');
    const url = new URL(result.url);
    if (url.protocol !== 'https:' && url.protocol !== 'http:')
        throw new Error('The server returned an invalid download URL.');
    return url.toString();
}

export async function createDealMeeting(dealId: string, body: {
    title: string;
    agenda: string;
    durationMinutes: number;
    proposedSlots: string[];
}): Promise<void> {
    await apiJson(`/api/v1/deals/${dealId}/meetings`, {
        method: 'POST',
        body,
        token: getSessionToken(),
    });
}

export async function confirmDealMeeting(meetingId: string, slotId: string): Promise<void> {
    const response = await apiRequest(
        `/api/v1/deals/meetings/${meetingId}/confirm?slotId=${encodeURIComponent(slotId)}`,
        { method: 'POST', token: getSessionToken() },
    );
    if (!response.ok)
        throw new Error(await readError(response));
}

function mapDeal(dto: any, userId: string): Deal {
    const isInvestor = dto.investorId === userId;
    const counterpartName = isInvestor ? dto.startupOwnerName ?? dto.startupName : dto.investorName;
    const statusIndex = typeof dto.status === 'number'
        ? dto.status
        : dealStatuses.findIndex(value => value.toLowerCase() === String(dto.status).replace(/([a-z])([A-Z])/g, '$1 $2').toLowerCase());
    const status = dealStatuses[statusIndex];
    if (!status)
        throw new Error('The server returned an unsupported deal status.');
    const meetings = (dto.meetings ?? []).map((meeting: any) => ({
        ...meeting,
        statusIndex: typeof meeting.status === 'number'
            ? meeting.status
            : ['Requested', 'SlotsProposed', 'Confirmed', 'Cancelled', 'Completed'].indexOf(meeting.status),
    }));
    const confirmed = meetings.find((meeting: any) => meeting.statusIndex === 2);
    const proposedSlots = suggestTimes();
    const currentOffer = dto.currentOffer;
    const versions = [...(currentOffer?.versions ?? [])].sort((a: any, b: any) => a.versionNumber - b.versionNumber);
    const latestVersion = versions.at(-1);
    const waitingOn = currentOffer?.awaitingParty === 'Investor' || currentOffer?.awaitingParty === 1
        ? 'Investor'
        : currentOffer?.awaitingParty === 'Founder' || currentOffer?.awaitingParty === 0
            ? 'Founder'
            : 'No response pending';

    return {
        id: dto.id,
        opened: formatDate(dto.createdAt),
        status,
        startup: {
            id: dto.startupId,
            name: dto.startupName ?? '',
            verified: false,
        },
        investor: {
            name: dto.investorName ?? '',
            idVerified: false,
        },
        counterpart: {
            name: counterpartName,
            first: counterpartName.split(/\s+/)[0] ?? '',
            zone: 'your local time',
            zoneNote: '',
        },
        pipeline: dealStatuses.map((label, index) => ({
            label,
            state: index < statusIndex ? 'done' : index === statusIndex ? 'current' : 'todo',
        })),
        timeline: (dto.events ?? []).map((event: any) => {
            const kindIndex = typeof event.kind === 'number' ? event.kind : eventKinds.indexOf(event.kind);
            return {
                when: formatDateTime(event.createdAt),
                kind: eventKinds[kindIndex] ?? String(event.kind),
                title: event.title ?? '',
                body: event.body ?? '',
                marker: kindIndex <= 5 ? 'square' : 'circle',
                terms: kindIndex <= 5,
            };
        }),
        messages: (dto.messages ?? []).map((message: any) => ({
            initials: initials(message.senderName ?? ''),
            who: message.senderName ?? '',
            org: '',
            when: formatDateTime(message.createdAt),
            text: message.text ?? '',
            mine: message.senderId === userId,
        })),
        files: (dto.files ?? []).map((file: any) => ({
            id: file.id,
            fileId: file.fileId,
            ext: extension(file.fileName),
            name: file.fileName ?? '',
            size: formatBytes(file.sizeBytes),
            by: file.uploadedByName ?? '',
            access: file.visibility === 1 || file.visibility === 'UploaderOnly' ? 'Uploader only' : 'Both parties',
            date: formatDate(file.createdAt),
        })),
        nextMeeting: confirmed?.confirmedStartsAt ? {
            date: formatDate(confirmed.confirmedStartsAt),
            time: formatTime(confirmed.confirmedStartsAt),
            agenda: confirmed.agenda ?? '',
        } : undefined,
        pastMeetings: meetings
            .filter((meeting: any) => meeting.statusIndex === 4)
            .map((meeting: any) => ({ title: meeting.title ?? '', date: formatDate(meeting.confirmedStartsAt ?? meeting.createdAt) })),
        pendingMeetings: meetings
            .filter((meeting: any) => meeting.statusIndex === 0 || meeting.statusIndex === 1)
            .map((meeting: any) => ({
                id: meeting.id,
                title: meeting.title ?? '',
                agenda: meeting.agenda ?? '',
                slots: (meeting.slots ?? []).map((slot: any) => ({
                    id: slot.id,
                    startsAt: slot.startsAt,
                })),
            })),
        slotDays: proposedSlots.days,
        slotTimes: proposedSlots.times,
        slotStartsAt: proposedSlots.timestamps,
        initialSlots: [],
        terms: {
            version: latestVersion ? `v${latestVersion.versionNumber}` : '—',
            amount: latestVersion ? money(Number(latestVersion.amount)) : '—',
            proposedBy: latestVersion?.proposedBy === 1 || latestVersion?.proposedBy === 'Investor' ? 'Investor' : 'Founder',
            awaiting: waitingOn,
            rows: latestVersion ? [
                { label: 'Structure', value: latestVersion.partnershipType ?? '—' },
                { label: 'Percentage', value: latestVersion.percentage != null ? `${latestVersion.percentage}%` : '—' },
                { label: 'Duration', value: latestVersion.durationMonths != null ? `${latestVersion.durationMonths} months` : '—' },
            ] : [],
        },
        keyDates: currentOffer?.expiresOn ? [{ label: 'Offer expires', date: currentOffer.expiresOn }] : [],
        participants: [
            { initials: initials(dto.startupOwnerName ?? ''), name: dto.startupOwnerName ?? '', org: '', mine: !isInvestor },
            { initials: initials(dto.investorName ?? ''), name: dto.investorName ?? '', org: '', mine: isInvestor },
        ],
    };
}

function suggestTimes() {
    const days: string[] = [];
    const timestamps: string[] = [];
    const times = ['10:00', '13:00', '15:00'];
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    while (days.length < 5) {
        date.setDate(date.getDate() + 1);
        if (date.getDay() === 0 || date.getDay() === 6) continue;
        days.push(date.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }));
        for (const time of times) {
            const [hour, minute] = time.split(':').map(Number);
            const slot = new Date(date);
            slot.setHours(hour, minute, 0, 0);
            timestamps.push(slot.toISOString());
        }
    }
    return { days, times, timestamps };
}

function initials(name: string) {
    return name.split(/\s+/).filter(Boolean).slice(0, 2).map(part => part[0]).join('').toUpperCase();
}

function extension(fileName = '') {
    return fileName.split('.').at(-1)?.toUpperCase() ?? '';
}

function formatBytes(bytes = 0) {
    return bytes >= 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : `${Math.round(bytes / 1024)} KB`;
}

function formatDate(value: string) {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? '' : date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

function formatDateTime(value: string) {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? '' : date.toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
}

function formatTime(value: string) {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? '' : date.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
}

async function readError(response: Response): Promise<string> {
    const text = await response.text();
    if (text) {
        try {
            const payload = JSON.parse(text);
            if (typeof payload.message === 'string') return payload.message;
            if (typeof payload.title === 'string') return payload.title;
        } catch {
            return text;
        }
    }
    return `Request failed (${response.status}).`;
}
