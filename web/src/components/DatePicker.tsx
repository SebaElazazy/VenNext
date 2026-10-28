import { Calendar, ChevronLeft, ChevronRight } from 'lucide-react';
import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { addDays, addMonths, fromISO, monthGrid, toISO, toISOMonth } from '../lib/date';
import { controlClass } from './Field';
import { IconButton } from './ui';
type Mode = 'date' | 'month';
interface Props {
    id: string;
    value: string;
    onChange: (v: string) => void;
    mode?: Mode;
    min?: string;
    max?: string;
    invalid?: boolean;
    describedBy?: string;
    labelledBy?: string;
}
const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
const fmt = (d: Date, o: Intl.DateTimeFormatOptions) => d.toLocaleDateString('en-GB', o);
type View = 'day' | 'month' | 'year';
const cellKey: Record<View, (d: Date) => string> = { day: toISO, month: toISOMonth, year: d => String(d.getFullYear()) };
const decade = (d: Date) => d.getFullYear() - (d.getFullYear() % 12);
const moves: Record<View, Record<string, (d: Date) => Date>> = {
    day: {
        ArrowLeft: d => addDays(d, -1), ArrowRight: d => addDays(d, 1), ArrowUp: d => addDays(d, -7), ArrowDown: d => addDays(d, 7),
        Home: d => addDays(d, -d.getDay()), End: d => addDays(d, 6 - d.getDay()),
        PageUp: d => addMonths(d, -1), PageDown: d => addMonths(d, 1),
    },
    month: {
        ArrowLeft: d => addMonths(d, -1), ArrowRight: d => addMonths(d, 1), ArrowUp: d => addMonths(d, -3), ArrowDown: d => addMonths(d, 3),
        PageUp: d => addMonths(d, -12), PageDown: d => addMonths(d, 12),
    },
    year: {
        ArrowLeft: d => addMonths(d, -12), ArrowRight: d => addMonths(d, 12), ArrowUp: d => addMonths(d, -36), ArrowDown: d => addMonths(d, 36),
        PageUp: d => addMonths(d, -144), PageDown: d => addMonths(d, 144),
    },
};
const pageMonths: Record<View, number> = { day: 1, month: 12, year: 144 };
const pageName: Record<View, string> = { day: 'month', month: 'year', year: 'years' };
export function DatePicker({ id, value, onChange, mode = 'date', min, max, invalid, describedBy, labelledBy }: Props) {
    const base: View = mode === 'date' ? 'day' : 'month';
    const key = cellKey[base];
    const selected = fromISO(value);
    const [today] = useState(() => new Date());
    const [open, setOpen] = useState(false);
    const [view, setView] = useState<View>(base);
    const [cursor, setCursor] = useState<Date>(() => selected ?? today);
    const box = useRef<HTMLDivElement>(null);
    const grid = useRef<HTMLDivElement>(null);
    const trigger = useRef<HTMLButtonElement>(null);
    const focusCell = useRef(false);
    const k = cellKey[view];
    const outside = (d: Date, v: View = base) => {
        const c = cellKey[v](d);
        return (!!min && c < min.slice(0, c.length)) || (!!max && c > max.slice(0, c.length));
    };
    useEffect(() => {
        if (!open || !focusCell.current)
            return;
        focusCell.current = false;
        grid.current?.querySelector<HTMLElement>(`[data-key="${k(cursor)}"]`)?.focus();
    }, [open, cursor, k]);
    const show = () => {
        const start = selected ?? today;
        setCursor(max && key(start) > max ? fromISO(max)! : min && key(start) < min ? fromISO(min)! : start);
        setView(base);
        focusCell.current = true;
        setOpen(true);
    };
    const close = () => {
        setOpen(false);
        trigger.current?.focus();
    };
    const switchTo = (v: View, d = cursor) => {
        setCursor(d);
        setView(v);
        focusCell.current = true;
    };
    const toMonthOf = (d: Date) => addMonths(cursor, (d.getFullYear() - cursor.getFullYear()) * 12 + d.getMonth() - cursor.getMonth());
    const choose = (d: Date) => {
        if (outside(d, view))
            return;
        if (view === 'year')
            return switchTo('month', addMonths(cursor, (d.getFullYear() - cursor.getFullYear()) * 12));
        if (view === 'month' && base === 'day')
            return switchTo('day', toMonthOf(d));
        onChange(key(d));
        close();
    };
    const onGridKey = (e: KeyboardEvent) => {
        const move = moves[view][e.key];
        if (!move)
            return;
        e.preventDefault();
        focusCell.current = true;
        setCursor(move);
    };
    const cells = view === 'day'
        ? monthGrid(cursor)
        : view === 'month'
            ? Array.from({ length: 12 }, (_, m) => new Date(cursor.getFullYear(), m, 1))
            : Array.from({ length: 12 }, (_, i) => new Date(decade(cursor) + i, 0, 1));
    const cellClass = (d: Date) => {
        if (outside(d, view))
            return 'cursor-not-allowed text-white/28';
        if (selected && k(d) === k(selected))
            return 'bg-blue-300 font-medium text-ink-900';
        const muted = view === 'day' && d.getMonth() !== cursor.getMonth() ? 'text-white/58' : 'text-white';
        return `${muted} hover:bg-white/8 ${k(d) === k(today) ? 'border border-white/28' : ''}`;
    };
    const titleBtn = 'rounded-ui px-2 py-1 text-sm font-medium transition-colors duration-200 ease-ui hover:bg-white/8';
    const monthName = fmt(cursor, { month: 'long' });
    const year = String(cursor.getFullYear());
    return (<div ref={box} className="relative" onBlur={e => { if (open && !box.current?.contains(e.relatedTarget as Node))
        setOpen(false); }} onKeyDown={e => { if (open && e.key === 'Escape') {
        e.stopPropagation();
        close();
    } }}>
      <button ref={trigger} id={id} type="button" aria-haspopup="dialog" aria-expanded={open} aria-labelledby={labelledBy ? `${labelledBy} ${id}-value` : undefined} aria-describedby={labelledBy ? describedBy : [`${id}-value`, describedBy].filter(Boolean).join(' ')} aria-invalid={invalid || undefined} onClick={() => (open ? setOpen(false) : show())} className={`tabular flex h-12 items-center justify-between gap-3 text-left ${controlClass(invalid)} ${open ? 'border-white/55' : ''}`}>
        <span id={`${id}-value`} className={selected ? '' : 'text-white/58'}>
          {selected ? fmt(selected, mode === 'date' ? { day: 'numeric', month: 'short', year: 'numeric' } : { month: 'long', year: 'numeric' }) : mode === 'date' ? 'Choose a date' : 'Choose a month'}
        </span>
        <Calendar size={16} strokeWidth={1.5} aria-hidden className="shrink-0 text-white/64"/>
      </button>

      {open && (<div role="dialog" aria-label={mode === 'date' ? 'Choose a date' : 'Choose a month'} className="absolute top-full left-0 z-30 mt-2 w-74 rounded-ui border border-white/28 bg-ink-800 p-3 shadow-[0_24px_48px_-24px_rgba(0,0,0,.6)] origin-top-left transition-[opacity,translate,scale] duration-150 ease-ui starting:scale-[.97] starting:opacity-0">
          <div className="mb-2 flex items-center justify-between gap-2">
            <IconButton label={`Previous ${pageName[view]}`} onClick={() => setCursor(c => addMonths(c, -pageMonths[view]))} className="size-8 border-transparent">
              <ChevronLeft size={16} strokeWidth={1.5} aria-hidden/>
            </IconButton>
            <div id={`${id}-title`} aria-live="polite" className="tabular flex items-center">
              {view === 'year' ? (<span className="px-2 py-1 text-sm font-medium">{decade(cursor)}–{decade(cursor) + 11}</span>) : (<>
                  {view === 'day' && <button type="button" aria-label={`${monthName}, choose month`} onClick={() => switchTo('month')} className={titleBtn}>{monthName}</button>}
                  <button type="button" aria-label={`${year}, choose year`} onClick={() => switchTo('year')} className={titleBtn}>{year}</button>
                </>)}
            </div>
            <IconButton label={`Next ${pageName[view]}`} onClick={() => setCursor(c => addMonths(c, pageMonths[view]))} className="size-8 border-transparent">
              <ChevronRight size={16} strokeWidth={1.5} aria-hidden/>
            </IconButton>
          </div>

          {view === 'day' && (<div aria-hidden className="grid grid-cols-7 pb-1 text-center text-[12px] text-white/58">
              {WEEKDAYS.map(w => <span key={w} className="py-1">{w}</span>)}
            </div>)}
          <div ref={grid} role="group" aria-labelledby={`${id}-title`} onKeyDown={onGridKey} className={`grid gap-1 ${view === 'day' ? 'grid-cols-7' : 'grid-cols-3'}`}>
            {cells.map(d => (<button key={k(d)} type="button" data-key={k(d)} tabIndex={k(d) === k(cursor) ? 0 : -1} aria-label={view === 'year' ? undefined : fmt(d, view === 'day' ? { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' } : { month: 'long', year: 'numeric' })} aria-pressed={!!selected && k(d) === k(selected)} aria-current={k(d) === k(today) ? 'date' : undefined} aria-disabled={outside(d, view) || undefined} onClick={() => choose(d)} className={`tabular rounded-ui text-sm transition-colors duration-200 ease-ui ${view === 'day' ? 'h-9 max-[640px]:h-10' : 'h-11'} ${cellClass(d)}`}>
                {view === 'day' ? d.getDate() : view === 'month' ? fmt(d, { month: 'long' }) : d.getFullYear()}
              </button>))}
          </div>

          {!outside(today) && (<div className="mt-2 flex justify-end border-t border-white/12 pt-2">
              <button type="button" onClick={() => { onChange(key(today)); close(); }} className="rounded-ui px-2 py-1 text-[13px] text-white/80 underline underline-offset-3 hover:text-link-hover">
                {mode === 'date' ? 'Today' : 'This month'}
              </button>
            </div>)}
        </div>)}
    </div>);
}
