import { css } from 'lit';

export const baseReset = css`
  :host {
    box-sizing: border-box;
    font-family: var(--lui-font-sans, system-ui, sans-serif);
  }
  :host([hidden]) {
    display: none !important;
  }
  *,
  *::before,
  *::after {
    box-sizing: border-box;
  }
`;

export const srOnlyStyle = css`
  .lui-sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
    border: 0;
  }
`;

export const focusRingMixin = css`
  outline: var(--lui-focus-ring-width, 2px) var(--lui-focus-ring-style, solid)
    var(--lui-focus-ring-color, currentColor);
  outline-offset: var(--lui-focus-ring-offset, 2px);
`;
