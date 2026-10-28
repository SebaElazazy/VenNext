import { useEffect, useState } from 'react';
import { isLowEnd } from '../lib/device';
export default function Globe({ track = '#narrative', intro = false }: {
    track?: string;
    intro?: boolean;
}) {
    const [mode, setMode] = useState<'none' | 'still' | 'live'>('none');
    useEffect(() => {
        let alive = true;
        const start = () => {
            if (isLowEnd(navigator) || !('WebGL2RenderingContext' in window))
                return setMode('still');
            import('../vendor/universe.js').then(() => alive && setMode('live'));
        };
        const idle = 'requestIdleCallback' in window;
        const id = idle ? requestIdleCallback(start, { timeout: 1000 }) : window.setTimeout(start, 1);
        return () => {
            alive = false;
            if (idle)
                cancelIdleCallback(id);
            else
                clearTimeout(id);
        };
    }, []);
    if (mode === 'still') {
        return <img src="/globe-still.webp" alt="" width={1440} height={900} decoding="async" className="pointer-events-none absolute top-0 left-1/2 z-0 h-screen w-auto max-w-none -translate-x-1/2 in-[.intro]:animate-hero-fade"/>;
    }
    if (mode === 'none')
        return null;
    return <vn-universe aria-hidden variant="globe" calm="true" track={track} intro={intro ? '' : undefined} style={{ position: 'fixed', inset: 0, zIndex: 0 }}/>;
}
