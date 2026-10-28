export const toggle = <T,>(list: T[], v: T) => (list.includes(v) ? list.filter(x => x !== v) : [...list, v]);
export const digits = (v: string) => Number(v.replace(/\D/g, '')) || 0;
export const grouped = (n: number) => (n ? n.toLocaleString('en-US') : '');
export const focusFirst = (ids: string[]) => {
    for (const id of ids) {
        const el = document.getElementById(id);
        if (!el)
            continue;
        (el.matches('fieldset') ? el.querySelector<HTMLElement>('input') : el)?.focus();
        return;
    }
};
