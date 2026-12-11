import { useRef, useState } from 'react';
import { Button } from '@patricktabar/redrick-react/button';
import { Checkbox } from '@patricktabar/redrick-react/checkbox';
import { ComboBox } from '@patricktabar/redrick-react/combo-box';
import { Form } from '@patricktabar/redrick-react/form';
import { Page } from '@patricktabar/redrick-react/page';
import { Select } from '@patricktabar/redrick-react/select';
import { Skeleton } from '@patricktabar/redrick-react/skeleton';
import { Slider } from '@patricktabar/redrick-react/slider';
import { Switch } from '@patricktabar/redrick-react/switch';
import { TextArea } from '@patricktabar/redrick-react/text-area';
import { TextField } from '@patricktabar/redrick-react/text-field';
import { Text } from '@patricktabar/redrick-react/typography';
import { studioToasts } from '../toasts.ts';

const channels = ['Slack', 'Email', 'Webhook'];

/** A slug, not a display name: lowercase, digits, single hyphens between them. */
const validateSlug = (value: string) =>
  /^[a-z0-9]+(-[a-z0-9]+)*$/.test(value) ? null : 'Solo minuscole, numeri e trattini singoli.';

const validateName = (value: string) => (value.trim().length >= 2 ? null : 'Almeno due caratteri.');

const validateWebhook = (value: string) => {
  if (value.trim().length === 0) return null;
  try {
    return new URL(value).protocol === 'https:' ? null : 'L’indirizzo deve iniziare con https://';
  } catch {
    return 'Non è un URL valido: serve qualcosa come https://hooks.example.com/redrick';
  }
};

/** Three sections with the field shapes, so the form does not redraw itself when the data lands. */
function SettingsSkeleton() {
  return (
    <div className='settings'>
      {[0, 1, 2].map((section) => (
        <section
          key={section}
          className='settings__section'
        >
          <div className='settings__head'>
            <Skeleton width='24%' height='14px' />
            <Skeleton width='56%' height='12px' />
          </div>
          <div className='settings__grid'>
            <Skeleton lines={2} />
            <Skeleton lines={2} />
          </div>
        </section>
      ))}
    </div>
  );
}

/**
 * The settings screen exists in the studio to show the part of a form a gallery cannot: the field that
 * refuses a value, and the bar that appears because the screen no longer matches what the server has.
 */
export function SettingsPage({ loading = false }: { loading?: boolean }) {
  const form = useRef<HTMLFormElement>(null);
  const [dirty, setDirty] = useState(false);
  const [attempted, setAttempted] = useState(false);
  const mark = () => {
    setDirty(true);
    setAttempted(false);
  };

  const reset = () => {
    form.current?.reset();
    setDirty(false);
    setAttempted(false);
  };

  return (
    <div className='preview'>
      <Page.Root>
        <Page.Header
          title='Impostazioni'
          description='Progetto Apollo · solo gli amministratori possono modificare questi valori.'
          actions={<Button emphasis='ghost'>Documentazione</Button>}
        />

        <Page.Content aria-busy={loading || undefined}>
          {loading ? (
            <SettingsSkeleton />
          ) : (
          <Form.Root
            ref={form}
            validationBehavior='aria'
            onSubmit={(event) => {
              event.preventDefault();
              /*
               * RAC 1.22 marks the fields invalid on submit but does not stop the submit in `aria` mode,
               * so the consumer decides what to do with it. Saving an invalid form would report success
               * over a red field — the one thing this page exists to show.
               */
              const data = new FormData(event.currentTarget);
              const invalid =
                validateName(String(data.get('name') ?? '')) ||
                validateSlug(String(data.get('slug') ?? '')) ||
                String(data.get('branch') ?? '').trim().length === 0 ||
                validateWebhook(String(data.get('webhook') ?? ''));
              if (invalid) {
                setAttempted(true);
                return;
              }

              setDirty(false);
              setAttempted(false);
              studioToasts.add({ title: 'Impostazioni salvate', tone: 'success' }, { timeout: 4000 });
            }}
          >
            <div className='settings'>
              <section className='settings__section'>
                <header className='settings__head'>
                  <Text
                    size='title-sm'
                    as='strong'
                  >
                    Progetto
                  </Text>
                  <Text
                    size='body-sm'
                    tone='muted'
                  >
                    Come Apollo si presenta nel catalogo e negli URL.
                  </Text>
                </header>

                <div className='settings__grid'>
                  <TextField.Root
                    name='name'
                    defaultValue='Apollo'
                    isRequired
                    validate={validateName}
                    onChange={mark}
                  >
                    <TextField.Label>Nome</TextField.Label>
                    <TextField.Control />
                    <TextField.Error />
                  </TextField.Root>

                  <TextField.Root
                    name='slug'
                    defaultValue='apollo'
                    isRequired
                    validate={validateSlug}
                    onChange={mark}
                  >
                    <TextField.Label>Slug</TextField.Label>
                    <TextField.Control />
                    <TextField.Description>Compare negli URL delle preview: apollo-8f3c2.redrick.dev</TextField.Description>
                    <TextField.Error />
                  </TextField.Root>
                </div>

                <TextArea.Root
                  name='description'
                  defaultValue='Console di deploy per Redrick. Segue ogni branch dal primo build di preview alla produzione.'
                  onChange={mark}
                >
                  <TextArea.Label>Descrizione</TextArea.Label>
                  <TextArea.Control rows={3} />
                  <TextArea.Description>Una frase: la leggono i colleghi che non conoscono il progetto.</TextArea.Description>
                </TextArea.Root>
              </section>

              <section className='settings__section'>
                <header className='settings__head'>
                  <Text
                    size='title-sm'
                    as='strong'
                  >
                    Deploy
                  </Text>
                  <Text
                    size='body-sm'
                    tone='muted'
                  >
                    Dove atterra il codice e quanto se ne promuove in una volta.
                  </Text>
                </header>

                <div className='settings__grid'>
                  <Select.Root
                    name='environment'
                    defaultSelectedKey='preview'
                    onSelectionChange={mark}
                  >
                    <Select.Label>Ambiente predefinito</Select.Label>
                    <Select.Trigger>
                      <Select.Value />
                    </Select.Trigger>
                    <Select.Popover>
                      <Select.List>
                        <Select.Item id='production'>Produzione</Select.Item>
                        <Select.Item id='preview'>Preview</Select.Item>
                        <Select.Item id='staging'>Staging</Select.Item>
                      </Select.List>
                    </Select.Popover>
                  </Select.Root>

                  <TextField.Root
                    name='branch'
                    defaultValue='main'
                    isRequired
                    onChange={mark}
                  >
                    <TextField.Label>Branch di produzione</TextField.Label>
                    <TextField.Control />
                    <TextField.Error />
                  </TextField.Root>
                </div>

                <Slider.Root
                  defaultValue={0.7}
                  minValue={0}
                  maxValue={1}
                  step={0.05}
                  formatOptions={{ style: 'percent' }}
                  onChange={mark}
                  aria-label='Percentuale di rilascio'
                >
                  <Slider.Label>Rilascio graduale</Slider.Label>
                  <Slider.Output />
                  <Slider.Track>
                    <Slider.Fill />
                    <Slider.Thumb />
                  </Slider.Track>
                </Slider.Root>

                <div className='settings__switches'>
                  <Switch
                    name='auto-deploy'
                    defaultSelected
                    onChange={mark}
                  >
                    Deploy automatico a ogni push su main
                  </Switch>
                  <Switch
                    name='approval'
                    onChange={mark}
                  >
                    Richiedi approvazione prima della produzione
                  </Switch>
                  <Checkbox
                    name='comment'
                    defaultSelected
                    onChange={mark}
                  >
                    Commenta la preview sulla pull request
                  </Checkbox>
                </div>
              </section>

              <section className='settings__section'>
                <header className='settings__head'>
                  <Text
                    size='title-sm'
                    as='strong'
                  >
                    Notifiche
                  </Text>
                  <Text
                    size='body-sm'
                    tone='muted'
                  >
                    Chi viene avvisato, e dove, quando un deploy non arriva in fondo.
                  </Text>
                </header>

                <div className='settings__grid'>
                  <ComboBox.Root
                    name='channel'
                    defaultSelectedKey={channels[0]}
                    onSelectionChange={mark}
                  >
                    <ComboBox.Label>Canale</ComboBox.Label>
                    <ComboBox.Group>
                      <ComboBox.Input />
                      <ComboBox.Toggle />
                    </ComboBox.Group>
                    <ComboBox.Popover>
                      <ComboBox.List>
                        {channels.map((channel) => (
                          <ComboBox.Item
                            key={channel}
                            id={channel}
                          >
                            {channel}
                          </ComboBox.Item>
                        ))}
                      </ComboBox.List>
                    </ComboBox.Popover>
                  </ComboBox.Root>

                  <TextField.Root
                    name='webhook'
                    defaultValue='https://hooks.example.com/redrick'
                    validate={validateWebhook}
                    onChange={mark}
                  >
                    <TextField.Label>Webhook</TextField.Label>
                    <TextField.Control />
                    <TextField.Description>Usato solo quando il canale è Webhook.</TextField.Description>
                    <TextField.Error />
                  </TextField.Root>
                </div>

                <div className='settings__switches'>
                  <Switch
                    name='notify-failure'
                    defaultSelected
                    onChange={mark}
                  >
                    Avvisa a ogni deploy fallito
                  </Switch>
                </div>
              </section>
            </div>

            {dirty ? (
              <div
                className='settings__bar'
                role='status'
              >
                <Text size='body-sm'>
                  {attempted ? 'Correggi i campi evidenziati prima di salvare' : 'Modifiche non salvate'}
                </Text>
                <div className='settings__bar-actions'>
                  <Button
                    emphasis='ghost'
                    size='sm'
                    onPress={reset}
                  >
                    Annulla
                  </Button>
                  <Button
                    size='sm'
                    type='submit'
                  >
                    Salva
                  </Button>
                </div>
              </div>
            ) : null}
          </Form.Root>
          )}

          <p className='preview-credits'>
            Composta da 9 famiglie: page, form, text field, text area, select, combo box, slider, switch,
            checkbox, button, toast.
          </p>
        </Page.Content>
      </Page.Root>
    </div>
  );
}
