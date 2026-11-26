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
