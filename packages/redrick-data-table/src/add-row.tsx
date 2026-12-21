import { useCallback, useEffect, useRef, useState, type FormEvent, type KeyboardEvent, type ReactNode } from 'react';

/** The creation slot's contract: one label, the caller's editor, one confirm. */
export interface DataTableAddRowProps {
  /** The trigger's own words, e.g. "New deployment". The package ships none of its own. */
  label: string;
  /**
   * The editor. It renders inside a `<form>`, so its confirm is `type="submit"` and Enter submits;
   * every other button in it has to be `type="button"`. `pending` is true while `onConfirm` runs —
   * pass it to the confirm's `isDisabled` so the row cannot be submitted twice.
   */
  renderEditor: (api: { cancel(): void; pending: boolean }) => ReactNode;
  /**
   * Commit the draft. Return `false` (or reject) to keep the editor open: the slot then shows
   * `error` and keeps the focus where the user left it.
   */
  onConfirm: () => boolean | void | Promise<boolean | void>;
  /** Shown inside the slot after a confirm refused. */
  error?: ReactNode;
}

/**
 * The first thing a keyboard user can type into. The form's submit button is deliberately not a
 * candidate: opening the slot has to land on a field, not on the action that is not ready yet.
 */
const FIRST_FIELD =
  'input:not([type="hidden"]):not([type="submit"]):not([type="button"]), select, textarea, [contenteditable="true"], [role="textbox"]';

/**
 * A row that is created in place: at rest a full-width button under the rows, while editing the
 * caller's editor in the same band.
 *
 * It renders after the table rather than as a row inside it. `virtualized` fixes React Aria's
 * `TableLayout` at `rowHeight: 40`, so an editor taller than a row cannot live in the virtualizer's
 * coordinate space; the slot sits below the scroll area, inside the table's frame, and is styled to
 * meet the frame's bottom corners either way.
 */
export function AddRow({ label, renderEditor, onConfirm, error }: DataTableAddRowProps) {
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const slotRef = useRef<HTMLDivElement>(null);
  const wasEditing = useRef(false);

  const cancel = useCallback(() => {
    // A request already in flight owns the slot until it settles; dismissing it would leave a row
    // that arrives after the user walked away.
    if (pending) return;
    setFailed(false);
    setOpen(false);
  }, [pending]);

  // Focus moves to the first field on open and comes back to the trigger on close. The trigger is
  // the only element that survives both states, so it is what focus returns to.
  useEffect(() => {
    if (open) {
      wasEditing.current = true;
      slotRef.current?.querySelector<HTMLElement>(FIRST_FIELD)?.focus();
      return;
    }
    if (wasEditing.current) {
      wasEditing.current = false;
      triggerRef.current?.focus();
    }
  }, [open]);

  // A refused confirm can re-render the editor (the error appears); if that cost the active element,
  // put focus back on the first field. Normally it never moved.
  useEffect(() => {
    if (!open || !failed) return;
    const slot = slotRef.current;
    if (slot && !slot.contains(document.activeElement)) {
      slot.querySelector<HTMLElement>(FIRST_FIELD)?.focus();
    }
  }, [open, failed]);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (pending) return;
    setPending(true);
    setFailed(false);
    try {
      const result = await onConfirm();
      if (result === false) {
        setFailed(true);
        return;
      }
      setOpen(false);
    } catch {
      setFailed(true);
    } finally {
      setPending(false);
    }
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'Escape' || !open) return;
    // The editor is the innermost surface: Escape closes it before anything that contains the table.
    event.preventDefault();
    event.stopPropagation();
    cancel();
  };

  return (
    <div
      ref={slotRef}
      className='rdk-data-table__add-row'
      data-state={open ? 'editing' : 'rest'}
      aria-busy={pending || undefined}
      onKeyDown={onKeyDown}
    >
      {open ? (
        <form
          className='rdk-data-table__add-row-form'
          aria-label={label}
          onSubmit={submit}
        >
          {renderEditor({ cancel, pending })}
          {failed && error ? (
            <div
              className='rdk-data-table__add-row-error'
              role='alert'
            >
              {error}
            </div>
          ) : null}
        </form>
      ) : (
        <button
          ref={triggerRef}
          type='button'
          className='rdk-data-table__add-row-trigger'
          onClick={() => setOpen(true)}
        >
          {/* Decorative: the label already names the action, so the glyph is not part of it. */}
          <span
            className='rdk-data-table__add-row-plus'
            aria-hidden='true'
          >
            +
          </span>
          {label}
        </button>
      )}
    </div>
  );
}
