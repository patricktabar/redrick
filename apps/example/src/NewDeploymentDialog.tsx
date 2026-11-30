import { parseDate } from '@internationalized/date';
import { Button } from '@patricktabar/redrick-react/button';
import { ComboBox } from '@patricktabar/redrick-react/combo-box';
import { DateField } from '@patricktabar/redrick-react/date-field';
import { Dialog } from '@patricktabar/redrick-react/dialog';
import { Form } from '@patricktabar/redrick-react/form';
import { Select } from '@patricktabar/redrick-react/select';
import { Switch } from '@patricktabar/redrick-react/switch';
import { TextField } from '@patricktabar/redrick-react/text-field';
import { regions } from './data.ts';

export interface DeploymentRequest {
  branch: string;
  environment: string;
  region: string;
}

/** The deploy form lives in a modal: it is short, interrupts the table, and needs validation. */
export function NewDeploymentDialog({ onDeploy }: { onDeploy: (request: DeploymentRequest) => void }) {
  return (
    <Dialog.Trigger>
      <Button>New deployment</Button>
      <Dialog.Overlay isDismissable>
        <Dialog.Panel dividers>
          {({ close }) => (
            <Form.Root
              onSubmit={(event) => {
                event.preventDefault();
                const data = new FormData(event.currentTarget);
                onDeploy({
                  branch: String(data.get('branch') ?? 'main'),
                  environment: String(data.get('environment') ?? 'production'),
                  region: String(data.get('region') ?? regions[0]),
                });
                close();
              }}
            >
              <Dialog.Header>
                <Dialog.Title>New deployment</Dialog.Title>
                <Dialog.Description>
                Builds from a branch and publishes to the selected environment. Preview deploys never touch production
                traffic.
                </Dialog.Description>
              </Dialog.Header>
              <div className='example-form-grid'>
                <TextField.Root
                  name='branch'
                  defaultValue='main'
                  isRequired
                >
                  <TextField.Label>Branch</TextField.Label>
                  <TextField.Control placeholder='main' />
                  <TextField.Description>Tracked branch on the connected repository.</TextField.Description>
                </TextField.Root>
                <Select.Root
                  name='environment'
                  defaultSelectedKey='production'
                >
                  <Select.Label>Environment</Select.Label>
                  <Select.Trigger>
                    <Select.Value />
                  </Select.Trigger>
                  <Select.Popover>
                    <Select.List>
                      <Select.Item id='production'>Production</Select.Item>
                      <Select.Item id='preview'>Preview</Select.Item>
                    </Select.List>
                  </Select.Popover>
                </Select.Root>
                <ComboBox.Root
                  name='region'
                  defaultSelectedKey={regions[0]}
                >
                  <ComboBox.Label>Region</ComboBox.Label>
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
                  name='schedule'
                  defaultValue={parseDate('2026-11-27')}
                >
                  <DateField.Label>Schedule for</DateField.Label>
                  <DateField.Input>{(segment) => <DateField.Segment segment={segment} />}</DateField.Input>
                  <DateField.Description>Local time. Deploys immediately if left as today.</DateField.Description>
                </DateField.Root>
              </div>
              <Switch
                name='checks'
                defaultSelected
              >
                Run build checks before publishing
              </Switch>
              <Dialog.Footer>
                <Button
                  emphasis='ghost'
                  onPress={close}
                >
                  Cancel
                </Button>
                <Button type='submit'>Deploy</Button>
              </Dialog.Footer>
            </Form.Root>
          )}
        </Dialog.Panel>
      </Dialog.Overlay>
    </Dialog.Trigger>
  );
}
