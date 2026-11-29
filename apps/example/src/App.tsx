import { useEffect, useMemo, useState } from 'react';
import { Activity, Globe, Home, Rocket, Settings as SettingsIcon } from 'lucide-react';
import { Button } from '@patricktabar/redrick-react/button';
import { Meter } from '@patricktabar/redrick-react/meter';
import { SearchField } from '@patricktabar/redrick-react/search-field';
import { Select } from '@patricktabar/redrick-react/select';
import { Toast } from '@patricktabar/redrick-react/toast';
import { Text } from '@patricktabar/redrick-react/typography';
import presets from '@patricktabar/redrick-tokens/presets.json';
import { NewDeploymentDialog, type DeploymentRequest } from './NewDeploymentDialog.tsx';
import { Gallery } from './Gallery.tsx';
import { ActivityPage } from './pages/ActivityPage.tsx';
import { DeploymentsPage } from './pages/DeploymentsPage.tsx';
import { DomainsPage } from './pages/DomainsPage.tsx';
import { OverviewPage } from './pages/OverviewPage.tsx';
import { SettingsPage } from './pages/SettingsPage.tsx';
import { queue } from './queue.ts';

const NAV = [
  { id: 'overview', label: 'Overview', icon: Home },
  { id: 'deployments', label: 'Deployments', icon: Rocket },
  { id: 'activity', label: 'Activity', icon: Activity },
  { id: 'domains', label: 'Domains', icon: Globe },
  { id: 'settings', label: 'Settings', icon: SettingsIcon },
] as const;

type Page = (typeof NAV)[number]['id'] | 'components';

interface PresetManifest {
  families: { id: string; name: string; defaults: Record<string, string> }[];
  variants: { id: string; family: string; scheme: string }[];
}

const manifest = presets as PresetManifest;
const familyName = (id: string) => manifest.families.find((family) => family.id === id)?.name ?? id;

/**
 * A theme handed over by the studio arrives as base64 CSS in the hash. Injecting it is a dev-tool
 * affordance for a same-machine app, not a production path.
 */
function importedTheme(): { id: string; css: string } | null {
  const encoded = new URLSearchParams(location.hash.slice(1)).get('theme');
  if (!encoded) return null;
  try {
    const binary = atob(encoded);
    const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
    return { id: 'studio', css: new TextDecoder().decode(bytes) };
  } catch {
    return null;
  }
}

export function App() {
  const [imported] = useState(importedTheme);
  const [themeId, setThemeId] = useState(imported ? 'studio' : 'redrick-light');
  const [density, setDensity] = useState<'compact' | 'comfortable' | 'spacious'>('comfortable');
  const [page, setPage] = useState<Page>('overview');

  const variants = useMemo(
    () =>
      imported ? [{ id: 'studio', family: 'imported', scheme: 'light' }, ...manifest.variants] : manifest.variants,
    [imported],
  );

  useEffect(() => {
    if (imported) {
      const style = document.createElement('style');
      style.id = 'rdk-imported-theme';
      style.textContent = imported.css;
      document.head.appendChild(style);
    }
  }, [imported]);

  useEffect(() => {
    document.documentElement.dataset.rdkDensity = density;
  }, [density]);

  useEffect(() => {
    document.documentElement.dataset.rdkTheme = themeId;
    document.documentElement.dataset.rdkScheme = variants.find((variant) => variant.id === themeId)?.scheme ?? 'light';
  }, [themeId, variants]);

  const handleDeploy = (request: DeploymentRequest) =>
    queue.add({
      title: `Deployment queued · ${request.environment}`,
      description: `${request.branch} → ${request.region}`,
      tone: 'success',
    });

  return (
    <div className='example-shell'>
      <aside className='example-rail'>
        <div className='example-brand'>
          <span
            className='example-brand-mark'
            aria-hidden='true'
          >
            R
          </span>
          <div>
            <Text
              size='label-lg'
              as='strong'
            >
              Redrick Console
            </Text>
            <Text
              size='body-sm'
              tone='muted'
            >
              Personal workspace
            </Text>
          </div>
        </div>
        <nav aria-label='Console'>
          <ul className='example-nav'>
            {NAV.map((item) => (
              <li key={item.id}>
                <a
                  href={`#${item.id}`}
                  className='example-nav-item'
                  aria-current={page === item.id ? 'page' : undefined}
                  onClick={(event) => {
                    event.preventDefault();
                    setPage(item.id);
                  }}
                >
                  <item.icon className='rdk-icon' />
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className='example-rail-section'>
          <Text
            size='label-sm'
            tone='muted'
          >
            Design system
          </Text>
          <ul className='example-nav'>
            <li>
              <a
                href='#components'
                className='example-nav-item'
                aria-current={page === 'components' ? 'page' : undefined}
                onClick={(event) => {
                  event.preventDefault();
                  setPage('components');
                }}
              >
                Component gallery
              </a>
            </li>
          </ul>
        </div>
        <div className='example-rail-footer'>
          <Meter
            label='Storage'
            value={62}
            showValue
            size='sm'
          />
          <Select.Root
            selectedKey={themeId}
            onSelectionChange={(key) => setThemeId(String(key))}
          >
            <Select.Label>Theme</Select.Label>
            <Select.Trigger>
              <Select.Value />
            </Select.Trigger>
            <Select.Popover>
              <Select.List>
                {variants.map((variant) => (
                  <Select.Item
                    key={variant.id}
                    id={variant.id}
                  >
                    {variant.family === 'imported'
                      ? 'Imported from the studio'
                      : `${familyName(variant.family)} · ${variant.scheme}`}
                  </Select.Item>
                ))}
              </Select.List>
            </Select.Popover>
          </Select.Root>
          <Select.Root
            selectedKey={density}
            onSelectionChange={(key) => setDensity(key as 'compact' | 'comfortable' | 'spacious')}
          >
            <Select.Label>Density</Select.Label>
            <Select.Trigger>
              <Select.Value />
            </Select.Trigger>
            <Select.Popover>
              <Select.List>
                {(['compact', 'comfortable', 'spacious'] as const).map((option) => (
                  <Select.Item
                    key={option}
                    id={option}
                  >
                    {option}
                  </Select.Item>
                ))}
              </Select.List>
            </Select.Popover>
          </Select.Root>
        </div>
      </aside>

      <div className='example-main'>
        <header className='example-topbar'>
          <SearchField
            aria-label='Search the console'
            placeholder='Search projects, deployments, domains'
            size='sm'
          />
          <div className='example-inline'>
            <Button
              emphasis='ghost'
              size='sm'
              onPress={() => queue.add({ title: 'Documentation opens in the docs app' })}
            >
              Docs
            </Button>
            <NewDeploymentDialog onDeploy={handleDeploy} />
          </div>
        </header>

        <main className='example-content'>
          {page === 'overview' ? <OverviewPage /> : null}
          {page === 'deployments' ? <DeploymentsPage /> : null}
          {page === 'activity' ? <ActivityPage /> : null}
          {page === 'domains' ? <DomainsPage /> : null}
          {page === 'settings' ? <SettingsPage /> : null}
          {page === 'components' ? <Gallery queue={queue} /> : null}
        </main>
      </div>
      <Toast queue={queue} />
    </div>
  );
}
