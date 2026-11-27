export type Environment = 'production' | 'preview';
export type DeployStatus = 'Ready' | 'Building' | 'Error' | 'Queued';

export interface Deployment {
  id: string;
  message: string;
  branch: string;
  environment: Environment;
  status: DeployStatus;
  duration: string;
  author: string;
  age: string;
}

export const deployments: Deployment[] = [
  {
    id: 'apl-8f3c2',
    message: 'Add token contrast audit to the release gate',
    branch: 'main',
    environment: 'production',
    status: 'Ready',
    duration: '38s',
    author: 'Ada',
    age: '12m',
  },
  {
    id: 'apl-71be9',
    message: 'Round control radii to the surface scale',
    branch: 'feat/radius',
    environment: 'preview',
    status: 'Building',
    duration: '—',
    author: 'Grace',
    age: '4m',
  },
  {
    id: 'apl-55ad1',
    message: 'Fix menu focus return after Escape',
    branch: 'fix/menu-focus',
    environment: 'preview',
    status: 'Ready',
    duration: '41s',
    author: 'Linus',
    age: '1h',
  },
  {
    id: 'apl-3c907',
    message: 'Bump react-aria-components to 1.22.1',
    branch: 'main',
    environment: 'production',
    status: 'Ready',
    duration: '44s',
    author: 'Ada',
    age: '3h',
  },
  {
    id: 'apl-2f664',
    message: 'Chart series fall back to a data table',
    branch: 'feat/charts',
    environment: 'preview',
    status: 'Error',
    duration: '19s',
    author: 'Grace',
    age: '5h',
  },
  {
    id: 'apl-19b82',
    message: 'Document the four override levels',
    branch: 'main',
    environment: 'production',
    status: 'Ready',
    duration: '36s',
    author: 'Linus',
    age: '1d',
  },
  {
    id: 'apl-0c4e7',
    message: 'Skeleton shimmer respects reduced motion',
    branch: 'fix/skeleton',
    environment: 'preview',
    status: 'Queued',
    duration: '—',
    author: 'Ada',
    age: '1d',
  },
  {
    id: 'apl-0a2d5',
    message: 'First theme studio export',
    branch: 'main',
    environment: 'production',
    status: 'Ready',
    duration: '52s',
    author: 'Grace',
    age: '2d',
  },
];

export const regions = [
  'Frankfurt (eu-central-1)',
  'Dublin (eu-west-1)',
  'N. Virginia (us-east-1)',
  'Singapore (ap-southeast-1)',
  'Tokyo (ap-northeast-1)',
];

export const statusTone = (status: DeployStatus) =>
  status === 'Ready' ? 'success' : status === 'Error' ? 'danger' : status === 'Building' ? 'warning' : 'neutral';
