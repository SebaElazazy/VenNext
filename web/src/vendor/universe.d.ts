import type { DetailedHTMLProps, HTMLAttributes } from 'react';
declare module 'react' {
    namespace JSX {
        interface IntrinsicElements {
            'vn-universe': DetailedHTMLProps<HTMLAttributes<HTMLElement>, HTMLElement> & {
                variant?: 'globe' | 'atlas';
                calm?: 'true' | 'false';
                track?: string;
                mode?: 'focus';
                progress?: string;
                intro?: '';
            };
        }
    }
}
