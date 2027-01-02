"use strict";(globalThis.rspackChunkdocs||=[]).push([["7ca"],{"./stories/search-results.stories.tsx"(e,r,a){a.r(r);var s=a("../../node_modules/.pnpm/react@19.3.1/node_modules/react/jsx-runtime.js"),t=a("../../packages/redrick-compositions/dist/index.js");r.default={title:"Patterns/Search and results",parameters:{layout:"fullscreen"}};let o={render:()=>(0,s.jsx)(t.J,{}),parameters:{docs:{source:{code:`<div style={{ blockSize: '100dvh', overflow: 'auto' }}>
  <header style={{ position: 'sticky', insetBlockStart: 0, zIndex: 'var(--rdk-z-index-sticky)' }}>
    <SearchField
      label='Search incidents'
      placeholder='Search incidents, services or runbooks'
      defaultValue='checkout timeout'
      shape='pill'
      surface='glass'
    />
  </header>
  <Page.Root width='wide'>
    <Page.Header title='Search' description='Find incidents, deployments and runbooks across Relay.' />
    <Page.Content>
      <Filter.Root fields={incidentFields} value={value} onChange={setValue}>
        <Filter.Bar />
      </Filter.Root>
      <SelectPanel.Root items={labelItems} selectionMode='multiple' showSelected>
        <SelectPanel.Label>Labels</SelectPanel.Label>
        <SelectPanel.Trigger>Labels</SelectPanel.Trigger>
        <SelectPanel.Popover>
          <SelectPanel.Search />
          <SelectPanel.List />
        </SelectPanel.Popover>
      </SelectPanel.Root>
      <Table.Root aria-label='Incident search results'>
        <Table.Header>
          <Table.Column isRowHeader>Incident</Table.Column>
          <Table.Column>Status</Table.Column>
        </Table.Header>
        <Table.Body>…rows with <Highlight text={title} query={query} /></Table.Body>
      </Table.Root>
      <Pagination.Root page={1} pageCount={16} pageSize={8} total={128} />
    </Page.Content>
  </Page.Root>
</div>`}}}},n={render:()=>(0,s.jsx)(t.J,{state:"empty",query:"settlement timeout"})},l={render:()=>(0,s.jsx)(t.J,{state:"loading"})},c={render:()=>(0,s.jsx)(t.J,{state:"error"})},d={render:()=>(0,s.jsx)("div",{style:{display:"flex",justifyContent:"center",padding:"var(--rdk-space-400)",background:"var(--rdk-color-bg-canvas)"},children:(0,s.jsx)("div",{style:{inlineSize:"calc(560px * var(--rdk-scale-space))",blockSize:"calc(720px * var(--rdk-scale-space))",overflow:"hidden",border:"1px solid var(--rdk-color-border-default)",borderRadius:"var(--rdk-radius-surface)"},children:(0,s.jsx)(t.J,{height:"100%"})})})};o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:"{\n  render: () => <SearchComposition />,\n  parameters: {\n    docs: {\n      source: {\n        code: searchSource\n      }\n    }\n  }\n}",...o.parameters?.docs?.source}}},n.parameters={...n.parameters,docs:{...n.parameters?.docs,source:{originalSource:"{\n  render: () => <SearchComposition state='empty' query='settlement timeout' />\n}",...n.parameters?.docs?.source}}},l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:"{\n  render: () => <SearchComposition state='loading' />\n}",...l.parameters?.docs?.source}}},c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:"{\n  render: () => <SearchComposition state='error' />\n}",...c.parameters?.docs?.source}}},d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:"{\n  render: () => <div style={{\n    display: 'flex',\n    justifyContent: 'center',\n    padding: 'var(--rdk-space-400)',\n    background: 'var(--rdk-color-bg-canvas)'\n  }}>\n      <div style={{\n      inlineSize: 'calc(560px * var(--rdk-scale-space))',\n      blockSize: 'calc(720px * var(--rdk-scale-space))',\n      overflow: 'hidden',\n      border: '1px solid var(--rdk-color-border-default)',\n      borderRadius: 'var(--rdk-radius-surface)'\n    }}>\n        <SearchComposition height='100%' />\n      </div>\n    </div>\n}",...d.parameters?.docs?.source},description:{story:"The collection at 560px: the filter bar wraps, the table scrolls sideways, the query stays on top.",...d.parameters?.docs?.description}}},a.d(r,{},{Empty:n,Error:c,Loading:l,Narrow:d,SearchResults:o,__namedExportsOrder:["SearchResults","Empty","Loading","Error","Narrow"]})}}]);
//# sourceMappingURL=search-results-stories.c9caa2d6.iframe.bundle.js.map