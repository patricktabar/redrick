import type { ReactNode } from 'react';
import { Breadcrumbs } from '@patricktabar/redrick-react/breadcrumbs';
import { Heading } from '@patricktabar/redrick-react/typography';

/** Shared page chrome: breadcrumb trail, title, status tags and the page-level actions. */
export function PageHead({
  section,
  title,
  tags,
  actions,
}: {
  section: string;
  title: string;
  tags?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <>
      <nav aria-label='Breadcrumb'>
        <Breadcrumbs.Root>
          <Breadcrumbs.Item>
            <Breadcrumbs.Link href='#'>Console</Breadcrumbs.Link>
          </Breadcrumbs.Item>
          <Breadcrumbs.Item>
            <Breadcrumbs.Link href='#'>Apollo</Breadcrumbs.Link>
          </Breadcrumbs.Item>
          <Breadcrumbs.Item>
            <Breadcrumbs.Link>{section}</Breadcrumbs.Link>
          </Breadcrumbs.Item>
        </Breadcrumbs.Root>
      </nav>
      <div className='example-pagehead'>
        <div className='example-pagehead-title'>
          <Heading
            level={1}
            size='display-sm'
          >
            {title}
          </Heading>
          {tags}
        </div>
        {actions ? <div className='example-inline'>{actions}</div> : null}
      </div>
    </>
  );
}
