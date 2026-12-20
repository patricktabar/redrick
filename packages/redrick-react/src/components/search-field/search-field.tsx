import {
  Button as RACButton,
  Input as RACInput,
  SearchField as RACSearchField,
  type SearchFieldProps as RACSearchFieldProps,
} from 'react-aria-components';
import { forwardRef } from 'react';
import { cx } from '../../lib/cx.ts';
import { markedName, part } from '../../lib/part.ts';
import type { ControlSize } from '../../lib/types.ts';
import './search-field.css';
import { IconSearch, IconX } from '../../lib/icons.tsx';

export interface SearchFieldProps extends Omit<
  RACSearchFieldProps,
  'children' | 'className' | 'label' | 'placeholder'
> {
  /** Accessible name; there is no visible label by default. */
  label?: string;
  placeholder?: string;
  /** What the clear button announces. English by default. */
  labels?: { clear?: string };
  size?: ControlSize;
}

/**
 * Search input with a built-in clear affordance. RAC exposes `state` and `isEmpty` through the
 * render props, so the clear button stays a real button rather than an icon with a click handler.
 */
export const SearchField = forwardRef<HTMLDivElement, SearchFieldProps>(function SearchField(
  { label = 'Search', placeholder, size = 'md', labels, ...props },
  ref,
) {
  return (
    <RACSearchField
      ref={ref}
      aria-label={label}
      data-size={size}
      data-rdk-part={markedName('rdk-search')}
      className={({ isEmpty }) => cx('rdk-search', isEmpty && 'rdk-search--empty')}
      {...props}
    >
      {({ state, isEmpty }) => (
        <>
          <span
            {...part('rdk-search__icon')}
            aria-hidden='true'
          >
            <IconSearch />
          </span>
          <RACInput
            {...part('rdk-search__input')}
            placeholder={placeholder}
          />
          {!isEmpty ? (
            <RACButton
              {...part('rdk-search__clear')}
              aria-label={labels?.clear ?? 'Clear search'}
              onPress={() => state.setValue('')}
            >
              <IconX />
            </RACButton>
          ) : null}
        </>
      )}
    </RACSearchField>
  );
});
