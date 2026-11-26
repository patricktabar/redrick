import { Slot as RadixSlot } from '@radix-ui/react-slot';
import { forwardRef, type ComponentPropsWithoutRef } from 'react';

/** `asChild`: renders the child element with merged props/className/refs. */
export const Slot = forwardRef<HTMLElement, ComponentPropsWithoutRef<typeof RadixSlot>>(function Slot(props, ref) {
  return (
    <RadixSlot
      ref={ref}
      {...props}
    />
  );
}) as typeof RadixSlot;
