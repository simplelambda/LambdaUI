import { createApp, defineComponent, h, ref } from 'vue';
import '../../../src/styles/lambdaui.css';
import '../../../src/styles/fonts.css';
import '../../../src/components/heading/index.js';
import '../../../src/components/text/index.js';
import '../../../src/components/input/index.js';
import '../../../src/components/button/index.js';

const App = defineComponent({
  setup() {
    const value = ref('Vue 3');
    return () =>
      h(
        'main',
        {
          style:
            'padding:2rem; max-width:26rem; display:flex; flex-direction:column; gap:1rem;',
        },
        [
          h('lui-heading', { level: 1, size: '2xl' }, 'Vue 3 + LambdaUI'),
          h('lui-input', {
            label: 'Framework',
            value: value.value,
            clearable: true,
            'onLui-input': (e: CustomEvent<{ value: string }>) => {
              value.value = e.detail.value;
            },
          }),
          h('lui-text', { id: 'vue-status', tone: 'secondary' }, `Value: ${value.value}`),
          h(
            'lui-button',
            { onClick: () => (value.value = 'Reset from Vue') },
            'Reset',
          ),
        ],
      );
  },
});

const app = createApp(App);
app.config.compilerOptions.isCustomElement = (tag) => tag.startsWith('lui-');
app.mount('#app');
