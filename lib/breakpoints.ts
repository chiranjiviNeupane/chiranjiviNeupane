/**
 * The only viewport widths the layout changes at. CSS media queries can't read
 * variables, so stylesheets use these literal values (`max-width: <bp - 1>px`
 * or `min-width: <bp>px`); tests/breakpoints.test.ts enforces that.
 */
export const breakpoints = { sm: 640, md: 900 } as const;
