import { useId, type HTMLAttributes, type ReactNode } from 'react';
import { cx } from '../../lib/cx.ts';
import { markedName, part } from '../../lib/part.ts';
import { Badge } from '../badge/badge.tsx';
import { CodeBlock } from '../code-block/code-block.tsx';
import { Disclosure } from '../disclosure/disclosure.tsx';
import './agent.css';

export interface AgentTool {
  /** Stable id for the accordion; the tool's name is the label. */
  id: string;
  name: string;
  description?: string;
  /** The input schema as JSON Schema text, printed in a code block. */
  schema?: string;
}

export interface AgentLabels {
  /** The heading over the prompt. */
  instructions?: string;
  /** The heading over the tool list. */
  tools?: string;
  /** The heading over the output schema. */
  schema?: string;
}

export interface AgentProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  /** The three headings the card writes itself. English by default, like every other chrome word. */
  labels?: AgentLabels;
  /** The agent's name. It names the card and the region. */
  name: string;
  /** The model id as the provider spells it: `claude-3-opus`, `gpt-4o`. */
  model?: string;
  /** The system prompt, in full. It is the reason the card exists. */
  instructions?: ReactNode;
  tools?: AgentTool[];
  /** What the agent returns: a type or a JSON Schema, as text. */
  output?: { schema: string; language?: string };
  /** One line under the name: a purpose, a version, an owner. */
  description?: ReactNode;
  /** What is in the header's corner: a status, a switch, a menu. */
  trailing?: ReactNode;
}

/**
 * A card that describes an agent *before* it runs: its model, the prompt it follows, the tools it may call
 * and the shape of what it returns.
 *
 * It describes; it does not run anything. For what an agent did during a run, `Trace` is the family.
 */
export function Agent({
  name,
  model,
  instructions,
  tools = [],
  output,
  description,
  trailing,
  labels,
  className,
  ...props
}: AgentProps) {
  const titleId = useId();
  return (
    <section
      data-rdk-part={markedName('rdk-agent')}
      className={cx('rdk-agent', className)}
      role='region'
      aria-labelledby={titleId}
      {...props}
    >
      <header {...part('rdk-agent__header')}>
        <div {...part('rdk-agent__heading')}>
          <h3
            {...part('rdk-agent__name')}
            id={titleId}
          >
            {name}
          </h3>
          {description ? <p {...part('rdk-agent__description')}>{description}</p> : null}
        </div>
        <div {...part('rdk-agent__trailing')}>
          {model ? (
            <Badge
              tone='accent'
              emphasis='outline'
            >
              {model}
            </Badge>
          ) : null}
          {trailing}
        </div>
      </header>

      {instructions ? (
        <section {...part('rdk-agent__section')}>
          <h4 {...part('rdk-agent__label', 'rdk-label--sm')}>{labels?.instructions ?? 'Instructions'}</h4>
          <p {...part('rdk-agent__instructions')}>{instructions}</p>
        </section>
      ) : null}

      {tools.length ? (
        <section {...part('rdk-agent__section')}>
          <h4 {...part('rdk-agent__label', 'rdk-label--sm')}>{labels?.tools ?? 'Tools'}</h4>
          <Disclosure.Group {...part('rdk-agent__tools')}>
            {tools.map((tool) => (
              <Disclosure.Root
                key={tool.id}
                id={tool.id}
              >
                <Disclosure.Heading>
                  <Disclosure.Trigger>{tool.name}</Disclosure.Trigger>
                </Disclosure.Heading>
                <Disclosure.Panel>
                  {tool.description ? <p {...part('rdk-agent__tool-description')}>{tool.description}</p> : null}
                  {tool.schema ? (
                    <CodeBlock
                      language='json'
                      code={tool.schema}
                      copyable={false}
                    />
                  ) : null}
                </Disclosure.Panel>
              </Disclosure.Root>
            ))}
          </Disclosure.Group>
        </section>
      ) : null}

      {output ? (
        <section {...part('rdk-agent__section')}>
          <h4 {...part('rdk-agent__label', 'rdk-label--sm')}>{labels?.schema ?? 'Output schema'}</h4>
          <CodeBlock
            language={(output.language as 'ts') ?? 'ts'}
            code={output.schema}
            copyable={false}
          />
        </section>
      ) : null}
    </section>
  );
}
