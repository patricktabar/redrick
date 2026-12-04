import { useState } from 'react';
import { SpeechInput } from '@patricktabar/redrick-react/speech-input';
import type { Meta, StoryObj } from '@storybook/react';

const meta = {
  title: 'Components/SpeechInput',
  component: SpeechInput,
  parameters: { layout: 'centered' },
  args: { hint: 'Hold a thought and speak it' },
} satisfies Meta<typeof SpeechInput>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** Recording: the level meter fills with the analyser output the app supplies. */
function RecordingDemo() {
  const [recording, setRecording] = useState(true);
  const [level, setLevel] = useState(0.55);
  return (
    <div style={{ display: 'grid', gap: 'var(--rdk-space-200)' }}>
      <SpeechInput
        isRecording={recording}
        level={level}
        status='Recording 0:04'
        onStart={() => setRecording(true)}
        onStop={() => setRecording(false)}
      />
      <input type='range' min={0} max={1} step={0.05} value={level} onChange={(event) => setLevel(Number(event.target.value))} aria-label='Level' />
    </div>
  );
}

export const Recording: Story = { render: () => <RecordingDemo /> };

export const Small: Story = { args: { size: 'sm', hint: undefined } };
