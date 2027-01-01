/** One open multi-value popover at a time, across Select and ComboBox. */
export interface ExclusivePopoverEntry {
  close: () => void;
}

let active: ExclusivePopoverEntry | null = null;

/**
 * Claims the single open slot for a popover. Any other open popover is closed first; the returned release
 * clears the slot only if this entry still owns it.
 */
export function claimExclusivePopover(entry: ExclusivePopoverEntry): () => void {
  if (active && active !== entry) active.close();
  active = entry;
  return () => {
    if (active === entry) active = null;
  };
}
