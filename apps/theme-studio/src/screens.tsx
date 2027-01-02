import { DashboardComposition, SearchComposition } from '@patricktabar/redrick-compositions';

/** The archetypes the studio previews; both come from the shared composition package. */
export type Screen = 'dashboard' | 'search';
export type ScreenState = 'ready' | 'loading' | 'empty' | 'error';

export const SCREENS: { id: Screen; label: string; description: string }[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    description: 'Operational dashboard — rail, page header, KPI strip, dense table and insight panel.',
  },
  {
    id: 'search',
    label: 'Search and results',
    description: 'Search and results — floating query, filters, result count, highlighted rows and pagination.',
  },
];

export const SCREEN_STATES: { id: ScreenState; label: string }[] = [
  { id: 'ready', label: 'Ready' },
  { id: 'loading', label: 'Loading' },
  { id: 'empty', label: 'Empty' },
  { id: 'error', label: 'Error' },
];

/**
 * The evaluation surface: the same compositions the docs and MCP describe, rendered with the
 * studio's generated theme. The frame has its own height so the screen scrolls inside the stage
 * instead of becoming a full-viewport document.
 */
export function ScreenPreview({ screen, state }: { screen: Screen; state: ScreenState }) {
  return (
    <div
      className='screens'
      data-screen={screen}
      data-state={state}
    >
      {screen === 'dashboard' ? (
        <DashboardComposition
          state={state}
          height='100%'
        />
      ) : (
        <SearchComposition
          state={state}
          height='100%'
        />
      )}
    </div>
  );
}
