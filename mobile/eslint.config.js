// ESLint sozlamasi: Expo'ning tayyor qoidalari (React, React Native, TypeScript)
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

module.exports = defineConfig([
  expoConfig,
  { ignores: ['dist/*', '.expo/*'] },
  {
    // Ma'lumotni yuklashni effekt ichida boshlash — ataylab tanlangan usul (web'dagi oxlint ham faqat ogohlantiradi)
    rules: { 'react-hooks/set-state-in-effect': 'warn' },
  },
]);
