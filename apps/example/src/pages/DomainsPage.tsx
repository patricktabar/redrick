import { useMemo, useState } from 'react';
import { Banner } from '@patricktabar/redrick-react/banner';
import { Button } from '@patricktabar/redrick-react/button';
import { Menu } from '@patricktabar/redrick-react/menu';
import { SearchField } from '@patricktabar/redrick-react/search-field';
import { Table } from '@patricktabar/redrick-react/table';
import { TagGroup } from '@patricktabar/redrick-react/tag-group';
import { Text } from '@patricktabar/redrick-react/typography';
import { MoreHorizontal } from 'lucide-react';
import { PageHead } from '../PageHead.tsx';
import { queue } from '../queue.ts';

const domains = [
  {
    name: 'apollo.example.com',
    status: 'Valid',
    expires: '12 Aug 2027',
    certificate: "Let's Encrypt",
    environment: 'production',
  },
  {
    name: 'www.apollo.example.com',
    status: 'Valid',
    expires: '12 Aug 2027',
    certificate: "Let's Encrypt",
    environment: 'production',
  },
  {
    name: 'staging.apollo.example.com',
    status: 'Expiring',
    expires: '9 Dec 2026',
    certificate: "Let's Encrypt",
    environment: 'preview',
  },
  { name: 'apollo.dev', status: 'Pending', expires: '—', certificate: 'Awaiting DNS', environment: 'production' },
  {
    name: 'legacy.apollo.example.com',
    status: 'Error',
    expires: '—',
    certificate: 'DNS mismatch',
    environment: 'production',
  },
];

const toneFor = (status: string) =>
  status === 'Valid' ? 'success' : status === 'Expiring' ? 'warning' : status === 'Error' ? 'danger' : 'neutral';

export function DomainsPage() {
  const [query, setQuery] = useState('');
  const rows = useMemo(() => domains.filter((domain) => domain.name.includes(query.trim().toLowerCase())), [query]);

  return (
    <>
      <PageHead
        section='Domains'
        title='Domains'
        actions={
          <Button
            onPress={() =>
              queue.add({ title: 'Domain added', description: 'Check your DNS records.', tone: 'success' })
            }
          >
            Add domain
          </Button>
        }
      />
      <Banner tone='warning'>
        The certificate for staging.apollo.example.com expires in 12 days. Renew it before 9 December.
      </Banner>
      <SearchField
        aria-label='Filter domains'
        placeholder='Search domains'
        value={query}
        onChange={setQuery}
      />
      <div className='example-table-scroll'>
        <Table.Root
          aria-label='Domains'
          className='example-table'
        >
          <Table.Header>
            <Table.Column isRowHeader>Domain</Table.Column>
            <Table.Column>Status</Table.Column>
            <Table.Column>Environment</Table.Column>
            <Table.Column>Expires</Table.Column>
            <Table.Column>Certificate</Table.Column>
            <Table.Column aria-label='Actions' />
          </Table.Header>
          <Table.Body>
            {rows.map((domain) => (
              <Table.Row
                key={domain.name}
                id={domain.name}
              >
                <Table.Cell>
                  <Text
                    size='label-md'
                    as='strong'
                  >
                    {domain.name}
                  </Text>
                </Table.Cell>
                <Table.Cell>
                  <TagGroup.Root aria-label={`Status of ${domain.name}`}>
                    <TagGroup.List>
                      <TagGroup.Tag tone={toneFor(domain.status)}>{domain.status}</TagGroup.Tag>
                    </TagGroup.List>
                  </TagGroup.Root>
                </Table.Cell>
                <Table.Cell>{domain.environment}</Table.Cell>
                <Table.Cell>
                  <Text numeric>{domain.expires}</Text>
                </Table.Cell>
                <Table.Cell>{domain.certificate}</Table.Cell>
                <Table.Cell>
                  <Menu.Trigger>
                    <Button
                      emphasis='ghost'
                      size='sm'
                      aria-label={`Actions for ${domain.name}`}
                    >
                      <MoreHorizontal className='rdk-icon' />
                    </Button>
                    <Menu.Popover>
                      <Menu.Root
                        aria-label='Domain actions'
                        onAction={(key) => queue.add({ title: `${String(key)} · ${domain.name}` })}
                      >
                        <Menu.Item id='Renew'>Renew certificate</Menu.Item>
                        <Menu.Item id='Verify'>Verify DNS</Menu.Item>
                        <Menu.Separator />
                        <Menu.Item id='Remove'>Remove domain</Menu.Item>
                      </Menu.Root>
                    </Menu.Popover>
                  </Menu.Trigger>
                </Table.Cell>
              </Table.Row>
            ))}
          </Table.Body>
        </Table.Root>
      </div>
      <Text
        size='body-sm'
        tone='muted'
      >
        {rows.length} of {domains.length} domains
      </Text>
    </>
  );
}
