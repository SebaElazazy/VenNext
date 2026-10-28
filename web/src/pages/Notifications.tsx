import { useState } from 'react';
import { getNotifications, type AppNotification } from '../api/notifications';
import { Button } from '../components/Button';
import { Segmented } from '../components/ui';
import { useApi } from '../lib/useApi';
import { useSession } from '../session';
import type { Role } from '../types';
import { Page } from './dashboard/parts';
type Filter = 'all' | 'unread';
export default function Notifications() {
    const { viewRole } = useSession();
    return <RoleNotifications key={viewRole} role={viewRole}/>;
}
function RoleNotifications({ role }: {
    role: Role;
}) {
    const loaded = useApi(() => getNotifications(role), [role]);
    const [read, setRead] = useState<Set<AppNotification>>(() => new Set());
    const [filter, setFilter] = useState<Filter>('all');
    const items = (loaded ?? []).map(n => ({ ...n, unread: n.unread && !read.has(n) }));
    const unread = items.filter(n => n.unread).length;
    const shown = filter === 'unread' ? items.filter(n => n.unread) : items;
    return (<Page>
      <header className="flex flex-wrap items-end justify-between gap-6 border-b border-white/20 pb-7">
        <div>
          <div aria-live="polite" className="text-[13px] text-white/64">{unread ? `${unread} unread` : 'All caught up'}</div>
          <h1 className="mt-3 text-5xl leading-[1.05] font-light tracking-[-.025em]">Notifications</h1>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Segmented label="Show" value={filter} onChange={setFilter} options={[{ value: 'all', label: 'All' }, { value: 'unread', label: 'Unread' }]}/>
          <Button variant="secondary" size="sm" disabled={!unread} onClick={() => setRead(new Set(loaded))}>
            Mark all read
          </Button>
        </div>
      </header>

      {shown.length ? (<ul>
          {shown.map(n => (<li key={n.text} className="grid grid-cols-[10px_1fr_auto] gap-3 border-b border-white/8 py-4 text-[15px] leading-[1.45]">
              <span aria-hidden className={`mt-1.75 size-1.5 rounded-full ${n.unread ? 'bg-blue-300' : 'bg-white/28'}`}/>
              <span className={n.unread ? 'text-white' : 'text-white/80'}>
                {n.unread && <span className="sr-only">Unread: </span>}
                {n.text}
              </span>
              <span className="font-mono text-xs text-white/64">{n.when}</span>
            </li>))}
        </ul>) : (<p className="py-10 text-[15px] text-white/64">{items.length ? 'No unread notifications.' : loaded ? 'No notifications yet.' : 'Loading…'}</p>)}
    </Page>);
}
