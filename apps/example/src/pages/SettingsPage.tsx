import { parseDate } from '@internationalized/date';
import { Banner } from '@patricktabar/redrick-react/banner';
import { Button } from '@patricktabar/redrick-react/button';
import { ComboBox } from '@patricktabar/redrick-react/combo-box';
import { DateField } from '@patricktabar/redrick-react/date-field';
import { Dialog } from '@patricktabar/redrick-react/dialog';
import { Form } from '@patricktabar/redrick-react/form';
import { Select } from '@patricktabar/redrick-react/select';
import { Switch } from '@patricktabar/redrick-react/switch';
import { TextField } from '@patricktabar/redrick-react/text-field';
import { PageHead } from '../PageHead.tsx';
import { queue } from '../queue.ts';
import { regions } from '../data.ts';

export function SettingsPage() {
  return (
    <>
      <PageHead
        section='Settings'
        title='Settings'
      />
      <SettingsPanel />
    </>
  );
}

function SettingsPanel() {
  return (
    <Form.Root
      className='example-settings'
      onSubmit={(event) => {
        event.preventDefault();
        queue.add({ title: 'Project settings saved', tone: 'success' }, { timeout: 4000 });
      }}
    >
      <div className='example-form-grid'>
        <TextField.Root
          name='name'
          defaultValue='Apollo'
          isRequired
        >
          <TextField.Label>Project name</TextField.Label>
          <TextField.Control />
          <TextField.Description>Shown in the console and in deployment URLs.</TextField.Description>
        </TextField.Root>
        <Select.Root
          name='visibility'
          defaultSelectedKey='private'
        >
          <Select.Label>Visibility</Select.Label>
          <Select.Trigger>
            <Select.Value />
          </Select.Trigger>
          <Select.Popover>
            <Select.List>
              <Select.Item id='private'>Private</Select.Item>
              <Select.Item id='team'>Team only</Select.Item>
              <Select.Item id='public'>Public</Select.Item>
            </Select.List>
          </Select.Popover>
        </Select.Root>
        <ComboBox.Root
          name='region'
          defaultSelectedKey={regions[0]}
        >
          <ComboBox.Label>Default region</ComboBox.Label>
          <ComboBox.Group>
            <ComboBox.Input />
            <ComboBox.Toggle />
          </ComboBox.Group>
          <ComboBox.Popover>
            <ComboBox.List>
              {regions.map((region) => (
                <ComboBox.Item
                  key={region}
                  id={region}
                >
                  {region}
                </ComboBox.Item>
              ))}
            </ComboBox.List>
          </ComboBox.Popover>
        </ComboBox.Root>
        <DateField.Root
          name='freeze'
          defaultValue={parseDate('2026-12-20')}
        >
          <DateField.Label>Deploy freeze starts</DateField.Label>
          <DateField.Input>{(segment) => <DateField.Segment segment={segment} />}</DateField.Input>
        </DateField.Root>
      </div>
      <div className='example-switches'>
        <Switch defaultSelected>Auto-deploy on push to main</Switch>
        <Switch defaultSelected>Comment on pull requests with the preview URL</Switch>
        <Switch>Require approval before production deploys</Switch>
      </div>
      <Banner
        tone='danger'
        title='Danger zone'
        emphasis='outline'
      >
        Deleting Apollo removes every deployment, domain and environment variable. This cannot be undone.
      </Banner>
      <div className='example-inline'>
        <Dialog.Trigger>
          <Button
            emphasis='outline'
            tone='danger'
          >
            Delete project
          </Button>
          <Dialog.Overlay isDismissable>
            <Dialog.Panel role='alertdialog'>
              {({ close }) => (
                <>
                  <Dialog.Title>Delete Apollo?</Dialog.Title>
                  <Dialog.Description>8 deployments and 2 domains will be removed permanently.</Dialog.Description>
                  <Dialog.Footer>
                    <Button
                      emphasis='ghost'
                      onPress={close}
                    >
                      Keep it
                    </Button>
                    <Button
                      tone='danger'
                      onPress={close}
                    >
                      Delete
                    </Button>
                  </Dialog.Footer>
                </>
              )}
            </Dialog.Panel>
          </Dialog.Overlay>
        </Dialog.Trigger>
      </div>
      <Form.Actions>
        <Button type='submit'>Save changes</Button>
        <Button
          type='reset'
          emphasis='ghost'
        >
          Reset
        </Button>
      </Form.Actions>
    </Form.Root>
  );
}
