"use strict";(globalThis.rspackChunkdocs||=[]).push([["ume"],{"./stories/sidebar.stories.tsx"(e,r,a){a.r(r);var o=a("../../node_modules/.pnpm/react@19.3.1/node_modules/react/jsx-runtime.js"),l=a("../../packages/redrick-react/dist/components/app-shell/app-shell.js"),s=a("../../packages/redrick-react/dist/components/sidebar/sidebar.js"),n=a("../../packages/redrick-react/dist/lib/icons.js"),c=a("../../node_modules/.pnpm/react@19.3.1/node_modules/react/index.js");r.default={title:"Layout/Sidebar",parameters:{layout:"fullscreen"}};let i=[{label:"Overview",icon:n.IconGrid},{label:"Documents",icon:n.IconFile},{label:"Folders",icon:n.IconFolder},{label:"Calendar",icon:n.IconCalendar},{label:"Search",icon:n.IconSearch}];function Rail({initial:e=!1}){let[r,a]=(0,c.useState)(e);return(0,o.jsxs)(l.G.Root,{style:{blockSize:420},children:[(0,o.jsx)(s.B.Root,{collapsed:r,onCollapsedChange:a,children:(0,o.jsx)(s.B.Section,{label:"Workspace",children:i.map(({label:e,icon:r})=>(0,o.jsx)(s.B.Item,{label:e,icon:(0,o.jsx)(r,{}),href:"#"},e))})}),(0,o.jsx)(l.G.Content,{children:(0,o.jsx)("p",{style:{margin:24,fontFamily:"var(--rdk-font-family-body-md)"},children:r?"Rail: 60px, every destination still one click away.":"Expanded: 264px."})})]})}function railSource(e){return`const [collapsed, setCollapsed] = useState(${e});

<AppShell.Root style={{ blockSize: 420 }}>
  <Sidebar.Root collapsed={collapsed} onCollapsedChange={setCollapsed}>
    <Sidebar.Section label='Workspace'>
      <Sidebar.Item label='Overview' icon={<IconGrid />} href='#' />
      <Sidebar.Item label='Documents' icon={<IconFile />} href='#' />
      <Sidebar.Item label='Folders' icon={<IconFolder />} href='#' />
      <Sidebar.Item label='Calendar' icon={<IconCalendar />} href='#' />
      <Sidebar.Item label='Search' icon={<IconSearch />} href='#' />
    </Sidebar.Section>
  </Sidebar.Root>

  <AppShell.Content>
    <p style={{ margin: 24 }}>{collapsed ? 'The rail: 60px.' : 'Expanded: 264px.'}</p>
  </AppShell.Content>
</AppShell.Root>`}let d={render:()=>(0,o.jsx)(Rail,{}),parameters:{docs:{source:{code:railSource(!1)}}}},t={render:()=>(0,o.jsx)(Rail,{initial:!0}),parameters:{docs:{source:{code:railSource(!0)}}}};d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:"{\n  render: () => <Rail />,\n  parameters: {\n    docs: {\n      source: {\n        code: railSource(false)\n      }\n    }\n  }\n}",...d.parameters?.docs?.source},description:{story:"Expanded and collapsed, side by side: the rail keeps the destinations, not just the icons.",...d.parameters?.docs?.description}}},t.parameters={...t.parameters,docs:{...t.parameters?.docs,source:{originalSource:"{\n  render: () => <Rail initial />,\n  parameters: {\n    docs: {\n      source: {\n        code: railSource(true)\n      }\n    }\n  }\n}",...t.parameters?.docs?.source}}},a.d(r,{},{Collapsed:t,Playground:d,__namedExportsOrder:["Playground","Collapsed"]})}}]);
//# sourceMappingURL=sidebar-stories.0a7aa831.iframe.bundle.js.map