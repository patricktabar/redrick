import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { Button } from '../src/components/button/button.tsx';
import { Tooltip } from '../src/components/tooltip/tooltip.tsx';

/**
 * The trigger must be a React Aria button: TooltipTrigger injects hover/focus handlers through
 * its child's props, and a raw <button> silently receives none of them.
 */
const renderTooltip = () =>
  render(
    <Tooltip.Trigger
      delay={0}
      closeDelay={0}
    >
      <Button>Copy link</Button>
      <Tooltip.Root>Copies the share link to the clipboard</Tooltip.Root>
    </Tooltip.Trigger>,
  );

describe('Tooltip', () => {
  it('is not in the DOM before interaction', () => {
    renderTooltip();
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
  });

  it('opens on keyboard focus and describes its trigger', async () => {
    renderTooltip();
    await userEvent.tab();
    const tip = await screen.findByRole('tooltip', undefined, { timeout: 3000 });
    expect(tip).toHaveTextContent('Copies the share link to the clipboard');
    expect(screen.getByRole('button', { name: 'Copy link' }).getAttribute('aria-describedby')).toContain(tip.id);
  });

  it('closes when focus leaves', async () => {
    renderTooltip();
    await userEvent.tab();
    await screen.findByRole('tooltip');
    await userEvent.tab();
    await waitFor(() => expect(screen.queryByRole('tooltip')).not.toBeInTheDocument());
  });
});
