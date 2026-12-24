export {
  aliasAccentRamp,
  synthesizeScale,
  synthesizeCategorical,
  monochromeCategorical,
  ensureContrast,
  resolveContrast,
  contrastRatio,
  hueOf,
  seedAtHue,
  SURFACE_LADDER,
  type ContrastResolution,
  type ContrastSettle,
  type Scheme,
} from './palette.ts';
export { auditTheme, type AuditResult, type ContrastPair } from './audit.ts';
export {
  facetsSchema,
  TYPE_ROLE_IDS,
  type ThemeFacets,
  type ThemeFacetsInput,
  type TypeRoleId,
} from './schema.ts';
export {
  bandMap,
  jobOf,
  rampOf,
  resolveStep,
  stepFor,
  unassignedSteps,
  NOT_RAMP_BACKED,
  RAMP_JOBS,
  ROLE_STEP,
  STEP,
  TONES,
  type BandChip,
  type RampJob,
  type RampRef,
  type StepEntry,
  type StepRef,
  type SurfaceRole,
  type Tone,
} from './steps.ts';
export { emitThemePair, generateTheme, validateTheme, type GeneratedTheme, type Nudge } from './emit.ts';
