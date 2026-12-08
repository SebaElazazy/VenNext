import { useEffect, useState } from 'react';

export interface ApiState<T> {
    data: T | undefined;
    error: Error | undefined;
    loading: boolean;
}

export function useApiState<T>(load: () => Promise<T>, deps: unknown[]): ApiState<T> {
    const [state, setState] = useState<{
        deps: unknown[];
        data?: T;
        error?: Error;
    }>();
    useEffect(() => {
        let live = true;
        load().then(
            data => { if (live) setState({ deps, data }); },
            error => { if (live) setState({ deps, error: error instanceof Error ? error : new Error(String(error)) }); },
        );
        return () => { live = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the caller lists the deps
    }, deps);
    const current = state && state.deps.length === deps.length && state.deps.every((d, i) => Object.is(d, deps[i]));
    return {
        data: current ? state?.data : undefined,
        error: current ? state?.error : undefined,
        loading: !current,
    };
}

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
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the caller lists the deps
    }, deps);
    return state && state.deps.length === deps.length && state.deps.every((d, i) => Object.is(d, deps[i])) ? state.value : undefined;
}
