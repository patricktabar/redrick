import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { Tabs } from '../src/components/tabs/tabs.tsx';

const renderTabs = () =>
  render(
    <Tabs.Root defaultSelectedKey='overview'>
      <Tabs.List aria-label='Project sections'>
        <Tabs.Tab id='overview'>Overview</Tabs.Tab>
        <Tabs.Tab id='activity'>Activity</Tabs.Tab>
        <Tabs.Tab
          id='settings'
          isDisabled
        >
          Settings
        </Tabs.Tab>
      </Tabs.List>
      <Tabs.Panel id='overview'>Overview panel</Tabs.Panel>
      <Tabs.Panel id='activity'>Activity panel</Tabs.Panel>
      <Tabs.Panel id='settings'>Settings panel</Tabs.Panel>
    </Tabs.Root>,
  );

describe('Tabs', () => {
  it('renders a tablist with tabs', () => {
    renderTabs();
    expect(screen.getByRole('tablist', { name: 'Project sections' })).toBeInTheDocument();
    expect(screen.getAllByRole('tab')).toHaveLength(3);
  });

  it('shows the selected panel only', () => {
    renderTabs();
    expect(screen.getByRole('tab', { name: 'Overview' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByText('Overview panel')).toBeInTheDocument();
    expect(screen.queryByText('Activity panel')).not.toBeInTheDocument();
  });

  it('switches panels on click', async () => {
    renderTabs();
    await userEvent.click(screen.getByRole('tab', { name: 'Activity' }));
    expect(screen.getByText('Activity panel')).toBeInTheDocument();
    expect(screen.queryByText('Overview panel')).not.toBeInTheDocument();
  });

  it('moves selection with arrow keys and skips disabled tabs', async () => {
    renderTabs();
    await userEvent.tab();
    await userEvent.keyboard('{ArrowRight}');
    expect(screen.getByRole('tab', { name: 'Activity' })).toHaveAttribute('aria-selected', 'true');
    await userEvent.keyboard('{ArrowRight}');
    expect(screen.getByRole('tab', { name: 'Settings' })).toHaveAttribute('aria-selected', 'false');
  });

  it('renders the underline indicator on line and soft, not on enclosed', () => {
    const renderVariant = (variant: 'line' | 'soft' | 'enclosed') => (
      <Tabs.Root
        variant={variant}
        defaultSelectedKey='overview'
      >
        <Tabs.List aria-label='Sections'>
          <Tabs.Tab id='overview'>Overview</Tabs.Tab>
          <Tabs.Tab id='activity'>Activity</Tabs.Tab>
        </Tabs.List>
        <Tabs.Panel id='overview'>Overview panel</Tabs.Panel>
        <Tabs.Panel id='activity'>Activity panel</Tabs.Panel>
      </Tabs.Root>
    );
    const { container, rerender } = render(renderVariant('line'));
    expect(container.querySelectorAll('.rdk-tabs__indicator')).toHaveLength(1);

    rerender(renderVariant('soft'));
    expect(container.querySelectorAll('.rdk-tabs__indicator')).toHaveLength(1);

    rerender(renderVariant('enclosed'));
    expect(container.querySelectorAll('.rdk-tabs__indicator')).toHaveLength(0);

    rerender(renderVariant('line'));
    expect(container.querySelectorAll('.rdk-tabs__indicator')).toHaveLength(1);
  });
});
