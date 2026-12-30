---
'@patricktabar/redrick-react': patch
---

Devtools A11y panel: `axe-core` is a regular dependency.

The devtools dynamically imported `axe-core`, which was only a devDependency of the package: in an app that installed only `redrick-react` the import failed and the A11y panel silently showed `N/A` (and Next warned `Can't resolve 'axe-core'`). It is now declared in `dependencies`, so the panel works without a separate install.
