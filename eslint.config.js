import tseslint from 'typescript-eslint';
export default tseslint.config(...tseslint.configs.recommended, {
  ignores: ['.build/**', 'dist/**', 'node_modules/**'],
});
