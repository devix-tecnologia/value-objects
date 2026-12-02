import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    include: ['src/**/*.spec.ts'],
    environment: 'node',
    globals: true,
    // Testes de tipo (`*.test-d.ts`): o Vitest roda o tsc sobre eles.
    typecheck: {
      enabled: true,
      include: ['src/**/*.test-d.ts'],
      tsconfig: './tsconfig.lint.json',
    },
    coverage: {
      reporter: ['text', 'json', 'html']
    }
  }
})
