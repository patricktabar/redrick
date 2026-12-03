import { Comment } from '@patricktabar/redrick-react/comment';
import { Button } from '@patricktabar/redrick-react/button';
import type { Meta, StoryObj } from '@storybook/react';

const meta = {
  title: 'Components/Comment',
  component: Comment,
  args: { author: { name: 'Ada Lovelace' }, children: 'Body' },
} satisfies Meta<typeof Comment>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  args: {
    author: { name: 'Ada Lovelace', role: 'Owner' },
    time: '2 hours ago',
    children: 'The rollback is available for 24 hours, so we can revert without a redeploy if the queue keeps backing up.',
    actions: (
      <>
        <Button emphasis='ghost' size='sm'>Reply</Button>
        <Button emphasis='ghost' size='sm'>Edit</Button>
      </>
    ),
  },
};

/** Replies indent once, behind a rail — a thread that indents forever is a staircase on a phone. */
export const Thread: Story = {
  render: () => (
    <Comment
      author={{ name: 'Ada Lovelace', role: 'Owner' }}
      time='2 hours ago'
      actions={<Button emphasis='ghost' size='sm'>Reply</Button>}
      replies={
        <>
          <Comment
            author={{ name: 'Grace Hopper' }}
            time='90 minutes ago'
          >
            Agreed — I have pinned the last green build to the release page.
          </Comment>
          <Comment
            author={{ name: 'Alan Turing' }}
            time='40 minutes ago'
          >
            Queue drained at 14:26, so the rollback window is still open.
          </Comment>
        </>
      }
    >
      The rollback is available for 24 hours, so we can revert without a redeploy if the queue keeps backing up.
    </Comment>
  ),
};

/** Deletion is a state, not the absence of a node. */
export const Deleted: Story = {
  args: { isDeleted: true },
};

export const Own: Story = {
  args: {
    author: { name: 'You' },
    isOwn: true,
    time: 'just now',
    children: 'Taking this one.',
  },
};
