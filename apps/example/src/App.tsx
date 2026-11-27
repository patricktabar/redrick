import { useEffect, useState } from 'react';
import { Activity, Globe, Home, Rocket, Settings as SettingsIcon } from 'lucide-react';
import { Button } from '@patricktabar/redrick-react/button';
import { Meter } from '@patricktabar/redrick-react/meter';
import { SearchField } from '@patricktabar/redrick-react/search-field';
import { Switch } from '@patricktabar/redrick-react/switch';
import { Toast } from '@patricktabar/redrick-react/toast';
import { Text } from '@patricktabar/redrick-react/typography';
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

export function App() {
  const [scheme, setScheme] = useState('light');
  const [page, setPage] = useState<Page>('overview');

  useEffect(() => {
    if (scheme === 'dark') document.documentElement.dataset.rdkTheme = 'redrick-dark';
    else delete document.documentElement.dataset.rdkTheme;
    document.documentElement.dataset.rdkScheme = scheme;
  }, [scheme]);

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
          <Switch
            isSelected={scheme === 'dark'}
            onChange={(selected) => setScheme(selected ? 'dark' : 'light')}
            size='sm'
          >
            Dark scheme
          </Switch>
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
