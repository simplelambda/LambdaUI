import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import '../../../src/styles/lambdaui.css';
import '../../../src/styles/fonts.css';
import '../../../src/components/heading/index.js';
import '../../../src/components/text/index.js';
import '../../../src/components/input/index.js';
import '../../../src/components/button/index.js';
import '../../../src/components/switch/index.js';

declare module 'react' {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace JSX {
    interface IntrinsicElements {
      'lui-heading': React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & {
        level?: number;
        size?: string;
      };
      'lui-text': React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & {
        tone?: string;
      };
      'lui-input': React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & {
        value?: string;
        label?: string;
        placeholder?: string;
        clearable?: boolean;
        'onlui-input'?: (e: CustomEvent<{ value: string }>) => void;
      };
      'lui-switch': React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & {
        checked?: boolean;
        'onlui-change'?: (e: CustomEvent<{ checked: boolean }>) => void;
      };
      'lui-button': React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & {
        variant?: string;
      };
    }
  }
}

function App() {
  const [name, setName] = useState('React 19');
  const [enabled, setEnabled] = useState(true);

  return (
    <main
      style={{
        padding: '2rem',
        maxWidth: '26rem',
        display: 'flex',
        flexDirection: 'column',
        gap: '1rem',
      }}
    >
      <lui-heading level={1} size="2xl">
        React 19 + LambdaUI
      </lui-heading>
      <lui-input
        label="Framework name"
        value={name}
        clearable
        onlui-input={(e) => setName(e.detail.value)}
      />
      <lui-switch
        checked={enabled}
        onlui-change={(e) => setEnabled(e.detail.checked)}
      >
        Live updates
      </lui-switch>
      <lui-text id="react-status" tone="secondary">
        {`Value: ${name} (${enabled ? 'enabled' : 'paused'})`}
      </lui-text>
      <lui-button onClick={() => setName('Reset from React')}>Reset</lui-button>
    </main>
  );
}

createRoot(document.getElementById('root')!).render(<App />);
