// GSAP carregado via <script> (cdnjs) na pré-visualização; sem ele, as animações viram no-op.
const noopTween = { scrollTrigger: null as null | { kill(): void }, kill() {} };
const stub = {
  registerPlugin() {},
  context(_fn: () => void) {
    return { revert() {} };
  },
  utils: { toArray: () => [] as unknown[] },
  from: () => noopTween,
  to: () => noopTween,
  fromTo: () => noopTween,
  killTweensOf() {},
  timeline: () => ({ to() { return this; }, kill() {} }),
};
const g = (window as unknown as { gsap?: unknown }).gsap ?? stub;
export default g as any;
export const gsap = g as any;
