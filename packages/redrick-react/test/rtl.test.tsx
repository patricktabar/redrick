import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { I18nProvider } from 'react-aria-components';
import { describe, expect, it } from 'vitest';
import { Breadcrumbs } from '../src/components/breadcrumbs/breadcrumbs.tsx';
import { Tabs } from '../src/components/tabs/tabs.tsx';
import { TextField } from '../src/components/text-field/text-field.tsx';

/**
 * Right-to-left is a behaviour, not a stylesheet: the component CSS uses logical properties, so the
 * only thing that can still be wrong is logic — an arrow key that moves the wrong way, a start/end
 * affordance rendered on the wrong side. These tests pin the logic; the CSS direction guard in
 * `css-contract.test.ts` pins the other half.
 */
const rtl = (children: React.ReactNode) => <I18nProvider locale='ar-AE'>{children}</I18nProvider>;

const renderTabs = () =>
  render(
    rtl(
      <Tabs.Root defaultSelectedKey='activity'>
        <Tabs.List aria-label='Sections'>
          <Tabs.Tab id='overview'>Overview</Tabs.Tab>
          <Tabs.Tab id='activity'>Activity</Tabs.Tab>
          <Tabs.Tab id='settings'>Settings</Tabs.Tab>
        </Tabs.List>
        <Tabs.Panel id='overview'>Overview panel</Tabs.Panel>
        <Tabs.Panel id='activity'>Activity panel</Tabs.Panel>
        <Tabs.Panel id='settings'>Settings panel</Tabs.Panel>
      </Tabs.Root>,
    ),
  );

describe('right-to-left', () => {
  it('moves to the previous tab when the right arrow is pressed', async () => {
    const user = userEvent.setup();
    renderTabs();
    await user.tab();
    expect(screen.getByRole('tab', { name: 'Activity' })).toHaveFocus();

    // In RTL the visual order runs right to left, so ArrowRight walks back through the collection.
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('tab', { name: 'Overview' })).toHaveAttribute('aria-selected', 'true');

    await user.keyboard('{ArrowLeft}');
    expect(screen.getByRole('tab', { name: 'Activity' })).toHaveAttribute('aria-selected', 'true');
  });

  it('keeps breadcrumb separators between items, not around them', () => {
    const { container } = render(
      rtl(
        <Breadcrumbs.Root>
          <Breadcrumbs.Item><Breadcrumbs.Link href='/'>Home</Breadcrumbs.Link></Breadcrumbs.Item>
          <Breadcrumbs.Item><Breadcrumbs.Link href='/projects'>Projects</Breadcrumbs.Link></Breadcrumbs.Item>
          <Breadcrumbs.Item><Breadcrumbs.Link>Redrick</Breadcrumbs.Link></Breadcrumbs.Item>
        </Breadcrumbs.Root>,
      ),
    );
    // The separator is decoration after each item: its position is CSS (logical), its presence is here.
    const separators = container.querySelectorAll('li + li');
    expect(separators.length).toBe(2);
    expect(container.querySelector('ol, nav')).not.toBeNull();
  });

  it('renders the field clear button in the group regardless of direction', async () => {
    const user = userEvent.setup();
    const { container } = render(
      rtl(
        <TextField.Root defaultValue='riyadh'>
          <TextField.Label>City</TextField.Label>
          <TextField.Group>
            <TextField.Control />
            <TextField.Clear />
          </TextField.Group>
        </TextField.Root>,
      ),
    );
    const clear = screen.getByRole('button', { name: 'Clear' });
    expect(clear.parentElement?.classList.contains('rdk-field__group')).toBe(true);
    await user.click(clear);
    expect(screen.getByLabelText('City')).toHaveValue('');
    expect(container.querySelectorAll('button').length).toBe(0);
  });

  it('leaves the document direction to the consumer', () => {
    // Nothing in the library sets `dir`: an RTL page is the page's decision, inherited by everything.
    render(rtl(<Tabs.Root defaultSelectedKey='a'><Tabs.List aria-label='x'><Tabs.Tab id='a'>A</Tabs.Tab></Tabs.List></Tabs.Root>));
    expect(document.documentElement.getAttribute('dir')).toBeNull();
  });
});
