import { fireEvent, render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Avatar, AVATAR_PATTERNS } from '../src/components/avatar/avatar.tsx';
import { generateAvatarGrid } from '../src/components/avatar/generator.ts';

const rows = (grid: boolean[][]) => grid.map((row) => row.map((live) => (live ? '1' : '0')).join(''));

describe('Conway avatar generator', () => {
  it('is deterministic and frozen for a fixed seed', () => {
    expect(rows(generateAvatarGrid('ada@redrick.dev', 'life-mirror'))).toEqual([
      '00000000000',
      '01100000110',
      '00000000000',
      '10000000001',
      '11001010011',
      '11011011011',
      '11010001011',
      '11100000111',
      '11000000011',
      '00000000000',
      '00000000000',
    ]);
  });

  it('normalises the seed before hashing', () => {
    expect(generateAvatarGrid('  Ada@Redrick.dev ', 'life-mirror')).toEqual(
      generateAvatarGrid('ada@redrick.dev', 'life-mirror'),
    );
  });

  it('gives different seeds different glyphs', () => {
    expect(generateAvatarGrid('ada@redrick.dev')).not.toEqual(generateAvatarGrid('grace@redrick.dev'));
  });

  it('every pattern is non-empty and valid', () => {
    for (const pattern of AVATAR_PATTERNS) {
      const grid = generateAvatarGrid('ada@redrick.dev', pattern);
      const live = grid.flat().filter(Boolean).length;
      expect(live).toBeGreaterThanOrEqual(12);
      expect(live).toBeLessThanOrEqual(78);
    }
  });
});

describe('Avatar.Generated', () => {
  it('renders the glyph as a fallback and hides it when the image loads', () => {
    const { container } = render(
      <Avatar.Root
        tone='accent'
        variant='solid'
        aria-label='Ada Lovelace'
      >
        <Avatar.Image
          src='/avatars/ada.jpg'
          alt='Ada Lovelace'
        />
        <Avatar.Generated seed='ada@redrick.dev' />
      </Avatar.Root>,
    );
    const generated = container.querySelector('.rdk-avatar__generated')!;
    expect(generated).toBeVisible();
    expect(generated.querySelectorAll('rect').length).toBe(36);
    fireEvent.load(container.querySelector('img')!);
    expect(container.querySelector('.rdk-avatar__generated')).not.toBeInTheDocument();
  });

  it('draws an optional initials overlay over the glyph', () => {
    const { container } = render(
      <Avatar.Root aria-label='Ada Lovelace'>
        <Avatar.Generated
          seed='ada@redrick.dev'
          initials='AL'
        />
      </Avatar.Root>,
    );
    expect(container.querySelector('.rdk-avatar__generated-initials')).toHaveTextContent('AL');
  });
});
