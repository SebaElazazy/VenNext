import { useEffect, useState } from 'react';
export function useApi<T>(load: () => Promise<T>, deps: unknown[]): T | undefined {
    const [state, setState] = useState<{
        deps: unknown[];
        value: T;
    } | undefined>();
    useEffect(() => {
        let live = true;
        load().then(value => { if (live)
            setState({ deps, value }); });
        return () => { live = false; };
    }, deps);
    return state && state.deps.length === deps.length && state.deps.every((d, i) => Object.is(d, deps[i])) ? state.value : undefined;
}
