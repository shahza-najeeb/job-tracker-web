import pluginVue from 'eslint-plugin-vue'
import vueTs from '@vue/eslint-config-typescript'
import prettier from '@vue/eslint-config-prettier'
export default [
  { ignores: ['dist/**', 'node_modules/**', 'coverage/**'] },
  ...pluginVue.configs['flat/recommended'],
  ...vueTs(),
  prettier,
  { rules: { 'vue/multi-word-component-names': 'off' } },
]
