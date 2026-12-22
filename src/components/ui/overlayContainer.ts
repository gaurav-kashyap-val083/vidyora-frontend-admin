import { createContext } from 'react';

// Undefined keeps Radix's default body portal outside a dialog or sheet.
export const OverlayContainer = createContext<HTMLElement | undefined>(undefined);
