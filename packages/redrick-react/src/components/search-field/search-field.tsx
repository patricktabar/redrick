import {
  Button as RACButton,
  Input as RACInput,
  SearchField as RACSearchField,
  type SearchFieldProps as RACSearchFieldProps,
} from 'react-aria-components';
import { forwardRef } from 'react';
import { cx } from '../../lib/cx.ts';
import './search-field.css';

export interface SearchFieldProps extends Omit<
  RACSearchFieldProps,
  'children' | 'className' | 'label' | 'placeholder'
> {
  /** Accessible name; there is no visible label by default. */
  label?: string;
  placeholder?: string;
  size?: 'sm' | 'md';
}

/**
 * Search input with a built-in clear affordance. RAC exposes `state` and `isEmpty` through the
 * render props, so the clear button stays a real button rather than an icon with a click handler.
 */
export const SearchField = forwardRef<HTMLDivElement, SearchFieldProps>(function SearchField(
  { label = 'Search', placeholder, size = 'md', ...props },
  ref,
) {
  return (
    <RACSearchField
      ref={ref}
      aria-label={label}
      data-size={size}
      className={({ isEmpty }) => cx('rdk-search', isEmpty && 'rdk-search--empty')}
      {...props}
    >
      {({ state, isEmpty }) => (
        <>
          <span
            className='rdk-search__icon'
            aria-hidden='true'
          >
            <svg
              viewBox='0 0 16 16'
              width='14'
              height='14'
              fill='none'
              stroke='currentColor'
              strokeWidth='1.5'
            >
              <circle
                cx='7'
                cy='7'
                r='4.5'
              />
              <path
                d='M10.5 10.5 14 14'
                strokeLinecap='round'
              />
            </svg>
          </span>
          <RACInput
            className='rdk-search__input'
            placeholder={placeholder}
          />
          {!isEmpty ? (
            <RACButton
              className='rdk-search__clear'
              aria-label='Clear search'
              onPress={() => state.setValue('')}
            >
              <svg
                viewBox='0 0 16 16'
                width='12'
                height='12'
                fill='none'
                stroke='currentColor'
                strokeWidth='1.5'
              >
                <path
                  d='M4 4l8 8M12 4l-8 8'
                  strokeLinecap='round'
                />
              </svg>
            </RACButton>
          ) : null}
        </>
      )}
    </RACSearchField>
  );
});
