import * as TooltipPrimitive from '@radix-ui/react-tooltip';
import { useContext, type ReactElement } from 'react';

import { OverlayContainer } from './overlayContainer';

export function Tooltip({
  children,
  label,
  side = 'top',
}: {
  children: ReactElement;
  label: string;
  side?: 'top' | 'bottom' | 'left' | 'right';
}) {
  const container = useContext(OverlayContainer);
  return (
    <TooltipPrimitive.Provider delayDuration={300}>
      <TooltipPrimitive.Root>
        <TooltipPrimitive.Trigger asChild>{children}</TooltipPrimitive.Trigger>
        <TooltipPrimitive.Portal container={container}>
          <TooltipPrimitive.Content
            side={side}
            sideOffset={6}
            collisionPadding={8}
            className="z-dropdown max-w-xs animate-fade-in break-words rounded-lg border border-line bg-surface px-2.5 py-1.5 text-xs text-fg shadow-pop"
          >
            {label}
          </TooltipPrimitive.Content>
        </TooltipPrimitive.Portal>
      </TooltipPrimitive.Root>
    </TooltipPrimitive.Provider>
  );
}
