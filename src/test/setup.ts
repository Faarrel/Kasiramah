import 'fake-indexeddb/auto';
import '@testing-library/jest-dom/vitest';

// jsdom gaps used by Radix and our media hook.
globalThis.ResizeObserver ??= class { observe() {} unobserve() {} disconnect() {} } as never;
window.matchMedia ??= ((q: string) => ({ matches: true, media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, onchange: null, dispatchEvent: () => false })) as never;
Element.prototype.scrollIntoView ??= () => {};
Element.prototype.hasPointerCapture ??= () => false;

import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';
afterEach(cleanup);
