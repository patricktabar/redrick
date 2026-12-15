/**
 * The code panel prints the *element*, and an element built by `forwardRef` carries no name unless the
 * component sets one: an unnamed wrapper is printed as `React.ForwardRef`, and an unnamed component as
 * whatever its function is called inside the package (`EditableRoot`). Every icon is one of those, so the
 * panel said `<React.ForwardRef />` where the story wrote `<IconEdit />`.
 *
 * This module names the public surface the way a consumer imports it — the export name, and `Family.Part`
 * for a compound part — before the first story renders. Names the packages already set win (`??=`), so a
 * family that names its own parts is untouched; devtools and error stacks read the same names for free.
 *
 * The naming lives here, not in the packages, because this change is the docs': a story that wants a
 * different name can still pass `parameters.docs.source.code`, and a package can adopt any name it likes
 * by setting `displayName` itself.
 */
import * as redrick from '@patricktabar/redrick-react';
// The barrel does not re-export every family; a page that prints an internal name is missing its module.
import * as canvasNode from '@patricktabar/redrick-react/canvas-node';
import * as editable from '@patricktabar/redrick-react/editable';
import * as icons from '@patricktabar/redrick-react/icons';

const families = [redrick, icons, canvasNode, editable];

const isComponent = (value: unknown): value is { displayName?: string } =>
  typeof value === 'function' || (typeof value === 'object' && value !== null && '$$typeof' in value);

function nameParts(value: unknown, path: string): void {
  if (isComponent(value)) value.displayName ??= path;
  if (typeof value !== 'object' || value === null) return;
  for (const [key, child] of Object.entries(value)) {
    if (/^[A-Z]/.test(key)) nameParts(child, `${path}.${key}`);
  }
}

// The exports first, so a map of the same components (`ICON_SET`) cannot name them `ICON_SET.IconEdit`.
for (const family of families) {
  for (const [key, value] of Object.entries(family)) {
    if (/^[A-Z]/.test(key) && isComponent(value)) value.displayName ??= key;
  }
}

// Then the compound parts, which are only reachable as properties of their family.
for (const family of families) {
  for (const [key, value] of Object.entries(family)) {
    if (/^[A-Z]/.test(key)) nameParts(value, key);
  }
}
