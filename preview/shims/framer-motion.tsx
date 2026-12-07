import { createElement, forwardRef } from 'react';

/** Shim mínimo de framer-motion para a pré-visualização: entrada via CSS. */
type Props = Record<string, unknown> & { className?: string; style?: Record<string, unknown>; transition?: { delay?: number; duration?: number } };
const cache = new Map<string, unknown>();
export const motion = new Proxy({} as Record<string, unknown>, {
  get(_, tag: string) {
    if (!cache.has(tag)) {
      const C = forwardRef<unknown, Props>(({ initial: _i, animate: _a, transition, className, style, ...rest }, ref) =>
        createElement(tag, {
          ...rest,
          ref,
          className: `${className ?? ''} fm-in`,
          style: { ...(style ?? {}), animationDelay: `${transition?.delay ?? 0}s`, animationDuration: `${transition?.duration ?? 1}s` },
        }),
      );
      cache.set(tag, C);
    }
    return cache.get(tag);
  },
});
