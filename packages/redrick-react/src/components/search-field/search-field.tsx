import {
  Button as RACButton,
  Input as RACInput,
  Label as RACLabel,
  SearchField as RACSearchField,
  type InputProps,
  type LabelProps,
  type SearchFieldProps as RACSearchFieldProps,
} from 'react-aria-components';
import { Children, Fragment, createContext, forwardRef, isValidElement, useContext, type ReactNode } from 'react';
import { cx } from '../../lib/cx.ts';
import { markedName, part } from '../../lib/part.ts';
import type { ControlSize, FieldShape, FieldSurface } from '../../lib/types.ts';
import { fieldGlassAttr } from '../../lib/field-axes.tsx';
import './search-field.css';
import { IconSearch, IconX } from '../../lib/icons.tsx';

export interface SearchFieldProps extends Omit<
  RACSearchFieldProps,
  'children' | 'className' | 'label' | 'placeholder'
> {
  /** Accessible name when no visible `SearchField.Label` is rendered. Defaults to `Search`. */
  label?: string;
  placeholder?: string;
  /** What the clear button announces. English by default. */
  labels?: { clear?: string };
  size?: ControlSize;
  /** `rounded` is the control corner; `pill` is the fully round capsule. */
  shape?: FieldShape;
  /** `solid` is the field fill; `glass` frosts a field that floats over content. */
  surface?: FieldSurface;
  /** Optional parts: `SearchField.Label` above the field and `SearchField.Control` for the input. */
  children?: ReactNode;
}

type SearchFieldContextValue = {
  placeholder?: string;
};

const SearchFieldContext = createContext<SearchFieldContextValue | null>(null);

/**
 * The visible label above the field. RAC wires `htmlFor` and the input's `id` from the search
 * field's `LabelContext`, so the label is associated with the searchbox rather than merely drawn
 * next to it.
 */
const Label = forwardRef<HTMLLabelElement, LabelProps>(function SearchFieldLabel({ className, ...props }, ref) {
  return (
    <RACLabel
      ref={ref}
      data-rdk-part={markedName('rdk-search__label')}
      className={cx('rdk-search__label', 'rdk-label--md', className)}
      {...props}
    />
  );
});

/** The searchbox input. It is the control inside the field's bordered group. */
const Control = forwardRef<HTMLInputElement, InputProps>(function SearchFieldControl(
  { className, placeholder, ...props },
  ref,
) {
  const context = useContext(SearchFieldContext);
  return (
    <RACInput
      ref={ref}
      data-rdk-part={markedName('rdk-search__input')}
      className={(renderProps) =>
        cx('rdk-search__input', typeof className === 'function' ? className(renderProps) : className)
      }
      placeholder={placeholder ?? context?.placeholder}
      {...props}
    />
  );
});

function isLabelElement(node: ReactNode): boolean {
  return isValidElement(node) && node.type === Label;
}

function containsLabel(children: ReactNode): boolean {
  return Children.toArray(children).some((child) => {
    if (!isValidElement(child)) return false;
    if (child.type === Label) return true;
    if (child.type === Fragment) return containsLabel((child.props as { children?: ReactNode }).children);
    return false;
  });
}

/**
 * Search input with a built-in clear affordance. RAC exposes `state` and `isEmpty` through the
 * render props, so the clear button stays a real button rather than an icon with a click handler.
 *
 * The `label` prop is the accessible-name path for dense toolbars. When a `SearchField.Label`
 * child is rendered, it is the visible label and therefore the accessible name: the prop is not
 * passed to RAC as `aria-label`, so the visible label wins instead of being shadowed by it.
 */
const Root = forwardRef<HTMLDivElement, SearchFieldProps>(function SearchFieldRoot(
  { label, placeholder, size = 'md', shape = 'rounded', surface = 'solid', labels, children, ...props },
  ref,
) {
  const visibleLabel = containsLabel(children);
  const { 'aria-label': ariaLabelProp, ...rest } = props;
  const accessibleName = visibleLabel ? undefined : (ariaLabelProp ?? label ?? 'Search');
  const kids = Children.toArray(children);
  const labelParts = visibleLabel ? kids.filter(isLabelElement) : [];
  const controlParts = kids.filter((kid) => !isLabelElement(kid));

  return (
    <RACSearchField
      ref={ref}
      aria-label={accessibleName}
      data-size={size}
      data-shape={shape}
      data-surface={surface}
      data-rdk-part={markedName('rdk-search')}
      className={({ isEmpty }) => cx('rdk-search', isEmpty && 'rdk-search--empty')}
      {...rest}
    >
      {({ state, isEmpty }) => (
        <SearchFieldContext.Provider value={{ placeholder }}>
          {labelParts}
          <div
            {...part('rdk-search__group')}
            data-rdk-sheen='true'
            {...fieldGlassAttr(surface)}
          >
            <span
              {...part('rdk-search__icon')}
              aria-hidden='true'
            >
              <IconSearch />
            </span>
            {controlParts.length > 0 ? controlParts : <Control />}
            {!isEmpty ? (
              <RACButton
                {...part('rdk-search__clear')}
                aria-label={labels?.clear ?? 'Clear search'}
                onPress={() => state.setValue('')}
              >
                <IconX />
              </RACButton>
            ) : null}
          </div>
        </SearchFieldContext.Provider>
      )}
    </RACSearchField>
  );
});

export const SearchField = Object.assign(Root, { Label, Control }) as typeof Root & {
  Root: typeof Root;
  Label: typeof Label;
  Control: typeof Control;
};

/*
 * `SearchField.Root` is the same function as `SearchField`. As an enumerable property it makes the object
 * point at itself, and Storybook's public-name walk (apps/docs/.storybook/public-names.ts) recurses over
 * every uppercase key until the stack overflows and the whole iframe fails to render. A non-enumerable alias
 * keeps the compound API — `SearchField.Root`, `SearchField.Label`, `SearchField.Control` — and the walk
 * finite.
 */
Object.defineProperty(SearchField, 'Root', { value: Root, enumerable: false });
