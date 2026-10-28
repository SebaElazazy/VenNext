import type { ReactNode } from 'react';
import { H2 } from '../pages/dashboard/parts';
import { Button } from './Button';
import { Fade } from './ui';
export function Section({ id, title, note, children }: {
    id: string;
    title: string;
    note: string;
    children: ReactNode;
}) {
    return (<section id={id} aria-labelledby={`${id}-h`} className="grid scroll-mt-6 grid-cols-[minmax(0,320px)_minmax(0,560px)] gap-x-12 gap-y-5 border-b border-white/12 py-10 max-[900px]:grid-cols-1">
      <div>
        <H2 id={`${id}-h`} className="text-[28px]">{title}</H2>
        <p className="mt-2 text-sm leading-normal text-white/64">{note}</p>
      </div>
      {children}
    </section>);
}
export function SaveRow({ label, saving, done }: {
    label: string;
    saving: boolean;
    done: string;
}) {
    return (<div className="flex flex-wrap items-center gap-4">
      <Button type="submit" size="md" loading={saving} loadingLabel="Saving…">{label}</Button>

      <p role="status" className="text-sm text-white/80"><Fade key={done}>{done}</Fade></p>
    </div>);
}
