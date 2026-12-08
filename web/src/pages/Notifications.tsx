import { useState } from 'react';
import { Link } from 'react-router';
import { getNotifications, markAllNotificationsRead, markNotificationRead } from '../api/notificationsLive';
import { Button } from '../components/Button';
import { Segmented } from '../components/ui';
import { useApiState } from '../lib/useApi';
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
    const { data: loaded, error: loadError } = useApiState(() => getNotifications(), [role]);
    const [read, setRead] = useState<Set<string>>(() => new Set());
    const [actionError, setActionError] = useState('');
    const [savingIds, setSavingIds] = useState<Set<string>>(() => new Set());
    const [filter, setFilter] = useState<Filter>('all');
    const items = (loaded ?? []).map(n => ({ ...n, unread: n.unread && !read.has(n.id) }));
    const unread = items.filter(n => n.unread).length;
    const shown = filter === 'unread' ? items.filter(n => n.unread) : items;
    const markRead = async (id: string) => {
        setActionError('');
        setSavingIds(ids => new Set(ids).add(id));
        try {
            await markNotificationRead(id);
            setRead(ids => new Set(ids).add(id));
        } catch (error) {
            setActionError(error instanceof Error ? error.message : 'Unable to mark the notification as read.');
        } finally {
            setSavingIds(ids => {
                const next = new Set(ids);
                next.delete(id);
                return next;
            });
        }
    };
    return (<Page>
      <header className="flex flex-wrap items-end justify-between gap-6 border-b border-white/20 pb-7">
        <div>
          <div aria-live="polite" className="text-[13px] text-white/64">{unread ? `${unread} unread` : 'All caught up'}</div>
          <h1 className="mt-3 text-5xl leading-[1.05] font-light tracking-[-.025em]">Notifications</h1>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Segmented label="Show" value={filter} onChange={setFilter} options={[{ value: 'all', label: 'All' }, { value: 'unread', label: 'Unread' }]}/>
          <Button variant="secondary" size="sm" disabled={!unread} onClick={async () => {
              setActionError('');
              try {
                  await markAllNotificationsRead();
                  setRead(new Set((loaded ?? []).map(n => n.id)));
              } catch (error) {
                  setActionError(error instanceof Error ? error.message : 'Unable to mark notifications read.');
              }
          }}>
            Mark all read
          </Button>
        </div>
      </header>

      {(loadError || actionError) && <p role="alert" className="mt-5 text-sm text-danger">{actionError || `Unable to load notifications: ${loadError?.message}`}</p>}
      {shown.length ? (<ul>
          {shown.map(n => (<li key={n.id} className="grid grid-cols-[10px_1fr_auto] gap-3 border-b border-white/8 py-4 text-[15px] leading-[1.45]">
              <span aria-hidden className={`mt-1.75 size-1.5 rounded-full ${n.unread ? 'bg-blue-300' : 'bg-white/28'}`}/>
              {n.linkPath
                ? <Link to={n.linkPath} onClick={() => { if (n.unread) void markRead(n.id); }} className={n.unread ? 'text-white' : 'text-white/80'}>
                    {n.unread && <span className="sr-only">Unread: </span>}{n.text}
                  </Link>
                : <button type="button" disabled={!n.unread || savingIds.has(n.id)} onClick={() => void markRead(n.id)} className={`text-left disabled:cursor-default ${n.unread ? 'text-white' : 'text-white/80'}`} aria-label={n.unread ? `Mark as read: ${n.text}` : n.text}>
                    {n.unread && <span className="sr-only">Unread: </span>}{n.text}
                  </button>}
              <span className="font-mono text-xs text-white/64">{n.when}</span>
            </li>))}
        </ul>) : (<p className="py-10 text-[15px] text-white/64">{items.length ? 'No unread notifications.' : loaded ? 'No notifications yet.' : 'Loading…'}</p>)}
    </Page>);
}
