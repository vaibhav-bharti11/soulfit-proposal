# Soulfit digital proposal

Static, responsive proposal website based on the layout and motion sequence of fitosauna.com. Serve `dist/` with any static HTTP server. GSAP and ScrollTrigger are bundled locally. No build or dependency installation is required.

The commerce, shipping, tax, CMS and management features are proposed deliverables, not connected production services. Replacement food photography is illustrative. No commercial rates, delivery commitments or health claims are invented.

## Reference study

Inspected the loaded homepage from hero to footer, including the pinned background statement switch, sticky two-column benefit list, immersive product scene, numbered feature selector, comparison table, certification layout, testimonial gallery and pinned closing card. Reference typefaces: Archivo and Archivo Narrow. Reference palette: #FCF6EC, #27221A, #F3EDE2, #D2942D. The Soulfit logo retains its original green and charcoal colors on white.

## Validation

Run `node --check dist/app.js` and `node verify.mjs`. Browser checks should cover menu, feature selector, presentation modal, mobile overflow and reduced motion.
