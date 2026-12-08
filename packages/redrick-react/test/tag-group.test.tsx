import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { TagGroup } from '../src/components/tag-group/tag-group.tsx';

/**
 * RAC 1.22 renders the tag collection as `role="grid"` with one `row` per tag and a
 * `gridcell` inside it. The group's name comes from `aria-labelledby` pointing at both the
 * list and the visible label, so match it loosely.
 */
const renderTags = (props: { onRemove?: (keys: Set<unknown>) => void } = {}) =>
  render(
    <TagGroup.Root
      aria-label='Labels'
      {...props}
    >
      <TagGroup.Label>Labels</TagGroup.Label>
      <TagGroup.List>
        <TagGroup.Tag id='design'>design</TagGroup.Tag>
        <TagGroup.Tag id='a11y'>a11y</TagGroup.Tag>
      </TagGroup.List>
    </TagGroup.Root>,
  );

describe('TagGroup', () => {
  it('renders a labelled collection of tags', () => {
    renderTags();
    expect(screen.getByRole('grid', { name: /Labels/ })).toBeInTheDocument();
    expect(screen.getAllByRole('row')).toHaveLength(2);
    expect(screen.getByText('design')).toBeInTheDocument();
  });

  it('renders a remove button per tag and reports the removal', async () => {
    const onRemove = vi.fn();
    const { container } = renderTags({ onRemove });
    const removeButtons = container.querySelectorAll('.rdk-tag__remove');
    expect(removeButtons).toHaveLength(2);
    await userEvent.click(removeButtons[0] as HTMLElement);
    expect(onRemove).toHaveBeenCalled();
  });

  it('selects tags in multiple mode', async () => {
    render(
      <TagGroup.Root
        aria-label='Status'
        selectionMode='multiple'
      >
        <TagGroup.List>
          <TagGroup.Tag id='open'>Open</TagGroup.Tag>
          <TagGroup.Tag id='closed'>Closed</TagGroup.Tag>
        </TagGroup.List>
      </TagGroup.Root>,
    );
    const open = screen.getByText('Open').closest('[role="row"]') as HTMLElement;
    await userEvent.click(open);
    expect(open).toHaveAttribute('aria-selected', 'true');
  });

  it('publishes tone as an attribute', () => {
    render(
      <TagGroup.Root aria-label='Status'>
        <TagGroup.List>
          <TagGroup.Tag
            id='paid'
            tone='success'
          >
            Paid
          </TagGroup.Tag>
        </TagGroup.List>
      </TagGroup.Root>,
    );
    expect(screen.getByText('Paid').closest('.rdk-tag')).toHaveAttribute('data-tone', 'success');
  });

  it('flags an avatar on the tag so the CSS does not need :has()', () => {
    render(
      <TagGroup.Root aria-label='People'>
        <TagGroup.List>
          <TagGroup.Tag
            id='ada'
            avatar={<span aria-hidden='true'>AL</span>}
          >
            Ada
          </TagGroup.Tag>
        </TagGroup.List>
      </TagGroup.Root>,
    );
    expect(document.querySelector('.rdk-tag')).toHaveAttribute('data-has-avatar', 'true');
  });
});
