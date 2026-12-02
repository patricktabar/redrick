import { CodeBlock } from '@patricktabar/redrick-react/code-block';
import type { Meta, StoryObj } from '@storybook/react';

const meta = { title: 'Components/CodeBlock', component: CodeBlock } satisfies Meta<typeof CodeBlock>;
export default meta;
type Story = StoryObj<typeof meta>;

const snippet = `export function useDebounced<T>(value: T, delay = 300) {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(id);
  }, [value, delay]);

  return debounced;
}`;

export const Playground: Story = {
  args: { code: snippet, language: 'tsx' },
};

/** Numbers and a filename: for code you are meant to read, not just copy. */
export const Numbered: Story = {
  args: { code: snippet, language: 'tsx', filename: 'use-debounced.ts', showLineNumbers: true },
};

/** Shell: no numbers, because a command is copied, not cited. */
export const Shell: Story = {
  args: {
    code: `pnpm --filter @patricktabar/redrick-react build
pnpm docs:build
pnpm run check`,
    language: 'bash',
    filename: 'build.sh',
  },
};

/** JSON reads as data; the tokens still come from the theme. */
export const Json: Story = {
  args: {
    code: `{
  "name": "@patricktabar/redrick-tokens",
  "version": "0.2.0",
  "exports": { ".": "./dist/tokens.css" }
}`,
    language: 'json',
    showLineNumbers: true,
  },
};

/** A patch: two lines changed, read straight off the `+` and `-` prefixes. */
export const Diff: Story = {
  args: {
    language: 'diff',
    filename: 'hooks.patch',
    showLineNumbers: true,
    code: ` export function useDebounced<T>(value: T, delay = 300) {
-  const [debounced, setDebounced] = useState(value);
+  const [debounced, setDebounced] = useState<T>(value);
+  const mounted = useRef(false);
 
   useEffect(() => {
-    const id = setTimeout(() => setDebounced(value), delay);
+    if (!mounted.current) { mounted.current = true; return; }
+    const id = setTimeout(() => setDebounced(value), delay);
     return () => clearTimeout(id);
   }, [value, delay]);`,
  },
};

/** Marks by number, for code that is not itself a patch — a review comment on a snippet. */
export const DiffByNumber: Story = {
  args: {
    language: 'tsx',
    filename: 'use-debounced.ts',
    showLineNumbers: true,
    diff: { added: [2, 5], removed: [4] },
    code: snippet,
  },
};
