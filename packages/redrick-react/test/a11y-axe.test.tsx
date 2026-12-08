import { render } from '@testing-library/react';
import type { ReactElement } from 'react';
import axe from 'axe-core';
import { describe, expect, it } from 'vitest';
import { Avatar } from '../src/components/avatar/avatar.tsx';
import { Banner } from '../src/components/banner/banner.tsx';
import { Breadcrumbs } from '../src/components/breadcrumbs/breadcrumbs.tsx';
import { Button } from '../src/components/button/button.tsx';
import { Checkbox } from '../src/components/checkbox/checkbox.tsx';
import { Dialog } from '../src/components/dialog/dialog.tsx';
import { ProgressBar } from '../src/components/progress-bar/progress-bar.tsx';
import { Slider } from '../src/components/slider/slider.tsx';
import { Switch } from '../src/components/switch/switch.tsx';
import { Table } from '../src/components/table/table.tsx';
import { Tabs } from '../src/components/tabs/tabs.tsx';
import { TagGroup } from '../src/components/tag-group/tag-group.tsx';
import { TextField } from '../src/components/text-field/text-field.tsx';

/**
 * axe on the families people put on every page. jsdom cannot answer questions about layout, so the
 * rules that need painted pixels are off — colour contrast is measured by the theme audit and by the
 * studio, not here. What is left is the half that fails silently in production: a part without a role,
 * a label that is not associated, two elements with the same id, an aria attribute on the wrong element.
 *
 * The document-level rules (`region`, `html-has-lang`, `page-has-heading-one`) are about a whole page
 * and are not the component's business.
 */
const OFF = ['color-contrast', 'region', 'html-has-lang', 'document-title', 'page-has-heading-one', 'landmark-one-main'];

const audit = async (node: HTMLElement) => {
  const results = await axe.run(node, {
    rules: Object.fromEntries(OFF.map((rule) => [rule, { enabled: false }])),
    resultTypes: ['violations'],
  });
  return results.violations.map((violation) => `${violation.id}: ${violation.nodes.map((n) => n.html).join(' | ')}`);
};

const fixtures: Array<[string, () => ReactElement]> = [
  ['Button', () => <Button>Deploy</Button>],
  [
    'TextField with an error',
    () => (
      <TextField.Root isInvalid>
        <TextField.Label>Email</TextField.Label>
        <TextField.Group>
          <TextField.Control />
        </TextField.Group>
        <TextField.Error>That address is not valid.</TextField.Error>
      </TextField.Root>
    ),
  ],
  [
    'Dialog',
    () => (
      <Dialog.Trigger>
        <Button>Delete project</Button>
        <Dialog.Overlay isDismissable>
          <Dialog.Panel>
            <Dialog.Title>Delete project?</Dialog.Title>
            <Dialog.Description>This cannot be undone.</Dialog.Description>
          </Dialog.Panel>
        </Dialog.Overlay>
      </Dialog.Trigger>
    ),
  ],
  [
    'Tabs',
    () => (
      <Tabs.Root defaultSelectedKey='overview'>
        <Tabs.List aria-label='Sections'>
          <Tabs.Tab id='overview'>Overview</Tabs.Tab>
          <Tabs.Tab id='activity'>Activity</Tabs.Tab>
        </Tabs.List>
        <Tabs.Panel id='overview'>Overview panel</Tabs.Panel>
        <Tabs.Panel id='activity'>Activity panel</Tabs.Panel>
      </Tabs.Root>
    ),
  ],
  [
    'Checkbox, Switch and Slider',
    () => (
      <div>
        <Checkbox defaultSelected>Subscribe</Checkbox>
        <Switch defaultSelected>Auto-deploy</Switch>
        <Slider.Root defaultValue={40}>
          <Slider.Label>Concurrency</Slider.Label>
          <Slider.Track>
            <Slider.Thumb />
          </Slider.Track>
        </Slider.Root>
      </div>
    ),
  ],
  ['ProgressBar', () => <ProgressBar aria-label='Storage' value={62} />],
  [
    'Table',
    () => (
      <Table.Root aria-label='Services'>
        <Table.Header>
          <Table.Column isRowHeader>Service</Table.Column>
          <Table.Column>Commits</Table.Column>
        </Table.Header>
        <Table.Body>
          <Table.Row>
            <Table.Cell>api</Table.Cell>
            <Table.Cell>12480</Table.Cell>
          </Table.Row>
        </Table.Body>
      </Table.Root>
    ),
  ],
  [
    'Breadcrumbs',
    () => (
      <Breadcrumbs.Root>
        <Breadcrumbs.Item><Breadcrumbs.Link href='/'>Home</Breadcrumbs.Link></Breadcrumbs.Item>
        <Breadcrumbs.Item><Breadcrumbs.Link href='/projects'>Projects</Breadcrumbs.Link></Breadcrumbs.Item>
        <Breadcrumbs.Item><Breadcrumbs.Link>Redrick</Breadcrumbs.Link></Breadcrumbs.Item>
      </Breadcrumbs.Root>
    ),
  ],
  [
    'TagGroup',
    () => (
      <TagGroup.Root aria-label='Labels'>
        <TagGroup.List>
          <TagGroup.Tag>design</TagGroup.Tag>
          <TagGroup.Tag>a11y</TagGroup.Tag>
        </TagGroup.List>
      </TagGroup.Root>
    ),
  ],
  ['Banner', () => <Banner tone='info'>Events are kept for 90 days.</Banner>],
  ['Avatar', () => <Avatar.Root presence='online'><Avatar.Fallback>AL</Avatar.Fallback></Avatar.Root>],
];

describe('axe finds nothing in the everyday families', () => {
  it.each(fixtures)('%s', async (_name, Fixture) => {
    const { container } = render(<Fixture />);
    expect(await audit(container)).toEqual([]);
  });
});
