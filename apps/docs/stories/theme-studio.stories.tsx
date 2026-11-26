import { ThemeStudio } from '@patricktabar/redrick-theme-studio';
import type { Meta, StoryObj } from '@storybook/react';

const meta = {
  title: 'Tools/Theme studio',
  component: ThemeStudio,
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof ThemeStudio>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * The studio authoring a theme for Redrick itself. It runs the shipped generator, so a theme that
 * looks right here is a theme the packages accept.
 */
export const Playground: Story = {};
