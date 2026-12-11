import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { Toast, ToastQueue, type ToastContent } from '../src/components/toast/toast.tsx';

describe('Toast', () => {
  it('renders queued toasts in a labelled region', async () => {
    const queue = new ToastQueue<ToastContent>({ maxVisibleToasts: 3 });
    render(<Toast queue={queue} />);
    queue.add({ title: 'Invoice sent', description: 'INV-1042', tone: 'success' });
    expect(await screen.findByText('Invoice sent')).toBeInTheDocument();
    expect(screen.getByText('INV-1042')).toBeInTheDocument();
    expect(screen.getByText('Invoice sent').closest('.rdk-toast')).toHaveAttribute('data-tone', 'success');
  });

  it('dismisses from its close button', async () => {
    const queue = new ToastQueue<ToastContent>({ maxVisibleToasts: 3 });
    render(<Toast queue={queue} />);
    queue.add({ title: 'Saved' });
    await screen.findByText('Saved');
    await userEvent.click(screen.getByRole('button', { name: 'Dismiss' }));
    expect(screen.queryByText('Saved')).not.toBeInTheDocument();
  });
});

describe('Toast region', () => {
  it('renders the region inside the stack, where the fixed geometry lives', async () => {
    const queue = new ToastQueue<ToastContent>({ maxVisibleToasts: 3 });
    const { container } = render(<Toast queue={queue} />);
    queue.add({ title: 'Region in the stack' });
    await screen.findByText('Region in the stack');

    const stack = container.querySelector('.rdk-toast__stack');
    const region = container.querySelector('.rdk-toast__region');
    expect(stack).not.toBeNull();
    expect(region).not.toBeNull();
    // RAC's default is a portal to <body>; the stack's fixed geometry only applies when the region is inside it.
    expect(region?.closest('.rdk-toast__stack')).toBe(stack);
  });
});
