import { AudioPlayer } from '@patricktabar/redrick-react/audio-player';
import type { Meta, StoryObj } from '@storybook/react';

/** A three-second silent clip, so the story has a real track without shipping a file. */
function silentWav(seconds = 3, rate = 8000): string {
  const samples = seconds * rate;
  const buffer = new ArrayBuffer(44 + samples * 2);
  const view = new DataView(buffer);
  const write = (offset: number, text: string) => {
    for (let index = 0; index < text.length; index += 1) view.setUint8(offset + index, text.charCodeAt(index));
  };
  write(0, 'RIFF');
  view.setUint32(4, 36 + samples * 2, true);
  write(8, 'WAVEfmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, rate, true);
  view.setUint32(28, rate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  write(36, 'data');
  view.setUint32(40, samples * 2, true);
  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return `data:audio/wav;base64,${btoa(binary)}`;
}

const CLIP = silentWav(3);

const meta = {
  title: 'Components/AudioPlayer',
  component: AudioPlayer,
  parameters: { layout: 'centered' },
  args: { src: CLIP, title: 'Reply · retention policy', description: 'assistant · 0:03' },
} satisfies Meta<typeof AudioPlayer>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: (args) => (
    <div style={{ inlineSize: 420 }}>
      <AudioPlayer {...args} />
    </div>
  ),
};

/** Voice-message shape: a pill, play, seek, remaining time. */
export const Compact: Story = {
  args: { compact: true, title: undefined, description: undefined },
  render: (args) => (
    <div style={{ inlineSize: 320 }}>
      <AudioPlayer {...args} />
    </div>
  ),
};

export const WithVolume: Story = {
  args: { showVolume: true },
  render: (args) => (
    <div style={{ inlineSize: 420 }}>
      <AudioPlayer {...args} />
    </div>
  ),
};
