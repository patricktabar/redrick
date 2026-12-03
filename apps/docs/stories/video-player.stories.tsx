import { VideoPlayer } from '@patricktabar/redrick-react/video-player';
import type { Meta, StoryObj } from '@storybook/react';

const meta = { title: 'Components/VideoPlayer', component: VideoPlayer } satisfies Meta<typeof VideoPlayer>;
export default meta;
type Story = StoryObj<typeof meta>;

const SRC = 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4';

export const Playground: Story = { args: { src: SRC } };

export const Square: Story = { args: { src: SRC, ratio: '1/1' } };

export const Portrait: Story = { args: { src: SRC, ratio: '9/16' } };
