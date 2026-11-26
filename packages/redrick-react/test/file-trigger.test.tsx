import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Button } from '../src/components/button/button.tsx';
import { DropZone, FileTrigger } from '../src/components/file-trigger/file-trigger.tsx';

describe('FileTrigger', () => {
  it('wraps its child in the trigger span', () => {
    render(
      <FileTrigger onSelect={() => {}}>
        <Button>Choose file</Button>
      </FileTrigger>,
    );
    expect(screen.getByRole('button', { name: 'Choose file' })).toBeInTheDocument();
    expect(document.querySelector('.rdk-file-trigger')).not.toBeNull();
  });

  it('renders a drop zone with its label', () => {
    render(
      <DropZone.Root onDrop={vi.fn()}>
        <DropZone.Label>Drop files here</DropZone.Label>
      </DropZone.Root>,
    );
    expect(screen.getByText('Drop files here')).toHaveClass('rdk-dropzone__label');
    expect(document.querySelector('.rdk-dropzone')).not.toBeNull();
  });
});
