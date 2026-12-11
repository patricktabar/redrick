---
'@patricktabar/redrick-react': patch
---

The toast region renders inside its stack again. RAC 1.22 portals `ToastRegion` to `<body>`, which left
`.rdk-toast__stack` an empty box and moved every toast to the end of the document — invisible on any page
taller than the viewport, and outside the theme scope it was raised in. `UNSAFE_PortalProvider` points the
portal back at the stack, so the fixed geometry, the fold counter and pause-on-hover work as written.

`react-aria` joins the dependencies at the version `react-aria-components` already resolves (3.53.1); the
module was in the bundle already, so nothing new is downloaded.
