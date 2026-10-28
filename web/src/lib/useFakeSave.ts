import { useEffect, useRef, useState } from 'react';
export function useFakeSave() {
    const [saving, setSaving] = useState(false);
    const [done, setDone] = useState('');
    const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
    useEffect(() => () => clearTimeout(timer.current), []);
    const save = (msg: string, after?: () => void) => {
        setSaving(true);
        setDone('');
        clearTimeout(timer.current);
        timer.current = setTimeout(() => {
            setSaving(false);
            setDone(msg);
            after?.();
        }, 700);
    };
    return { saving, done, save, reset: () => setDone('') };
}
