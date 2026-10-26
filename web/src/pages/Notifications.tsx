import { useState } from 'react'
import { Link } from 'react-router'
import { Button } from '../components/Button'
import { Segmented } from '../components/ui'
import { ADMIN_NOW, reviewQueue } from '../data/admin'
import { notifications as dealNotifications } from '../data/deal'
import { founderNotifications } from '../data/founderDashboard'
import { DEAL_ID } from '../layouts/AppLayout'
import { useSession } from '../session'
import type { Role } from '../types'
import { Page } from './dashboard/parts'

interface Item {
  text: string
  when: string
  unread: boolean
  to?: string
}

const deal = `/deals/${DEAL_ID}`
// Fixture copy plus where each notification leads, in fixture order.
const founderLinks = ['/founder#offers', deal, `${deal}?tab=meetings`, '/startups/qafla', '/startups/qafla', '/startups/qafla']
const investorLinks = [`${deal}?tab=messages`, `${deal}?tab=meetings`, deal, '/startups/tahseel', '/investor#offers']

const ago = (d: Date) => {
  const h = Math.round((ADMIN_NOW.getTime() - d.getTime()) / 3600000)
  return h < 24 ? `${h}h ago` : d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
}

const byRole: Record<Role, Item[]> = {
  founder: founderNotifications.map((n, i) => ({ text: n.t, when: n.when, unread: n.unread, to: founderLinks[i] })),
  investor: dealNotifications.map((n, i) => ({ ...n, to: investorLinks[i] })),
  // Admin has no notification fixture; the review queue is the closest real source.
  admin: reviewQueue.toReversed().map((q, i) => ({
    text: `${q.name} (${q.code}) submitted for review`,
    when: ago(q.submitted),
    unread: i < 2,
    to: '/admin#queue',
  })),
}

type Filter = 'all' | 'unread'

export default function Notifications() {
  const { user } = useSession()
  const role: Role = user?.role ?? 'investor'
  const [items, setItems] = useState(byRole[role])
  const [filter, setFilter] = useState<Filter>('all')
  const unread = items.filter(n => n.unread).length
  const shown = filter === 'unread' ? items.filter(n => n.unread) : items

  return (
    <Page>
      <header className="flex flex-wrap items-end justify-between gap-6 border-b border-white/20 pb-7">
        <div>
          <div aria-live="polite" className="text-[13px] text-white/64">{unread ? `${unread} unread` : 'All caught up'}</div>
          <h1 className="mt-3 text-5xl leading-[1.05] font-light tracking-[-.025em]">Notifications</h1>
        </div>
        <div className="flex items-center gap-3">
          <Segmented
            label="Show"
            value={filter}
            onChange={setFilter}
            options={[{ value: 'all', label: 'All' }, { value: 'unread', label: 'Unread' }]}
          />
          <Button variant="secondary" size="sm" disabled={!unread} onClick={() => setItems(i => i.map(n => ({ ...n, unread: false })))}>
            Mark all read
          </Button>
        </div>
      </header>

      {shown.length ? (
        <ul className="max-w-220">
          {shown.map(n => {
            const body = (
              <>
                <span aria-hidden className={`mt-1.75 size-1.5 rounded-full ${n.unread ? 'bg-blue-300' : 'bg-white/28'}`} />
                <span className={n.unread ? 'text-white' : 'text-white/80'}>
                  {n.unread && <span className="sr-only">Unread: </span>}
                  {n.text}
                </span>
                <span className="font-mono text-xs text-white/64">{n.when}</span>
              </>
            )
            const cls = 'grid grid-cols-[10px_1fr_auto] gap-3 py-4 text-[15px] leading-[1.45]'
            return (
              <li key={n.text} className="border-b border-white/8">
                {n.to ? (
                  <Link
                    to={n.to}
                    onClick={() => setItems(i => i.map(x => (x === n ? { ...x, unread: false } : x)))}
                    className={`${cls} -mx-3 rounded-ui px-3 transition-colors duration-200 ease-ui hover:bg-white/4`}
                  >
                    {body}
                  </Link>
                ) : (
                  <div className={cls}>{body}</div>
                )}
              </li>
            )
          })}
        </ul>
      ) : (
        <p className="py-10 text-[15px] text-white/64">No unread notifications.</p>
      )}
    </Page>
  )
}
