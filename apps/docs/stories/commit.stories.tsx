import { Commit } from '@patricktabar/redrick-react/commit';
import type { Meta, StoryObj } from '@storybook/react';

const HOUR = 60 * 60 * 1000;
const now = Date.now();

const meta = {
  title: 'Components/Commit',
  component: Commit,
  args: {
    message: 'Add user authentication flow',
    hash: 'a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0',
    author: { name: 'John Doe', initials: 'JD' },
    date: new Date(now - 2 * HOUR),
  },
} satisfies Meta<typeof Commit>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  args: {
    files: [
      { path: 'src/auth/login.tsx', status: 'added', additions: 45 },
      { path: 'src/app.tsx', status: 'modified', additions: 12, deletions: 3 },
    ],
  },
};

/** All four statuses, with the counts that go with them. */
export const FileStatuses: Story = {
  args: {
    message: 'Replace the throttle with a rate limiter',
    files: [
      { path: 'src/lib/rate-limit.ts', status: 'added', additions: 38 },
      { path: 'src/app/api/chat/route.ts', status: 'modified', additions: 9, deletions: 4 },
      { path: 'src/lib/throttle.ts', status: 'deleted', deletions: 52 },
      { path: 'src/lib/redis-client.ts', status: 'renamed' },
    ],
  },
};

/** A run of commits, newest first: what a task left behind. */
export const History: Story = {
  render: () => (
    <div style={{ display: 'grid', gap: 'var(--rdk-space-250)', inlineSize: 520 }}>
      <Commit
        message='Test the retry on a declined card'
        hash='c81f0e2d3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d'
        author={{ name: 'Coding agent', initials: 'AI' }}
        date={new Date(now - 3 * 60 * 1000)}
        files={[{ path: 'src/checkout/retry.test.ts', status: 'added', additions: 64 }]}
      />
      <Commit
        message='Retry a declined card once before failing'
        hash='47ad93b1c2d3e4f5a6b7c8d9e0f1a2b3c4d5e6f7'
        author={{ name: 'Coding agent', initials: 'AI' }}
        date={new Date(now - 9 * 60 * 1000)}
        files={[
          { path: 'src/checkout/payment.ts', status: 'modified', additions: 21, deletions: 6 },
          { path: 'src/checkout/errors.ts', status: 'modified', additions: 3, deletions: 1 },
        ]}
      />
      <Commit
        message='Drop the legacy charge path'
        hash='0b6e5c4a3b2c1d0e9f8a7b6c5d4e3f2a1b0c9d8e'
        author={{ name: 'John Doe', initials: 'JD' }}
        date={new Date(now - 14 * 60 * 1000)}
        files={[{ path: 'src/checkout/legacy-charge.ts', status: 'deleted', deletions: 18 }]}
      />
    </div>
  ),
};
