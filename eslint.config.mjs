import { defineConfig, globalIgnores } from 'eslint/config'
import nextVitals from 'eslint-config-next/core-web-vitals'
import nextTs from 'eslint-config-next/typescript'
import boundaries from 'eslint-plugin-boundaries'

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    plugins: {
      boundaries,
    },
    settings: {
      'boundaries/elements': [
        { type: 'app', pattern: 'src/app/**' },
        { type: 'feature', pattern: 'src/features/*', capture: ['featureName'] },
        { type: 'shared', pattern: 'src/shared/**' },
        { type: 'content', pattern: 'src/content/**' },
        { type: 'styles', pattern: 'src/styles/**' },
      ],
    },
    rules: {
      '@typescript-eslint/no-explicit-any': 'error',
      'boundaries/dependencies': [
        2,
        {
          default: 'disallow',
          policies: [
            {
              from: { element: { type: 'app' } },
              allow: {
                to: { element: { types: ['feature', 'shared', 'content', 'styles'] } },
              },
            },
            {
              from: { element: { type: 'feature' } },
              allow: {
                to: [
                  { element: { type: ['shared', 'content'] } },
                  {
                    element: {
                      type: 'feature',
                      captured: { featureName: '{{ from.element.captured.featureName }}' },
                    },
                  },
                ],
              },
            },
            {
              from: { element: { type: 'content' } },
              allow: {
                to: { element: { types: ['content'] } },
              },
            },
            {
              from: { element: { type: 'shared' } },
              allow: {
                to: { element: { types: ['shared', 'styles'] } },
              },
            },
          ],
        },
      ],
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['@/features/*/*'],
              message: 'Impor feature hanya lewat public API: @/features/<nama>',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['src/features/**', 'src/app/**'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: [
            {
              name: 'three',
              message: 'Pakai wrapper @/shared/three',
            },
          ],
          patterns: [
            {
              group: ['@/features/*/*'],
              message: 'Impor feature hanya lewat public API: @/features/<nama>',
            },
            {
              group: ['@base-ui/react', '@base-ui/react/*'],
              message: 'Pakai wrapper @/shared/ui',
            },
            {
              group: ['lenis', 'lenis/*'],
              message: 'Pakai wrapper @/shared/scroll',
            },
            {
              group: ['gsap', 'gsap/*', '@gsap/react'],
              message: 'Pakai wrapper @/shared/motion',
            },
            {
              group: ['@react-three/*'],
              message: 'Pakai wrapper @/shared/three',
            },
            {
              group: ['three/*'],
              message: 'Pakai wrapper @/shared/three',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['tests/**'],
    rules: {
      'no-restricted-imports': 'off',
    },
  },
  globalIgnores([
    '.next/**',
    'out/**',
    'build/**',
    'next-env.d.ts',
    '_archive/**',
    'playwright-report/**',
    'test-results/**',
    'assets-src/**',
    'backups/**',
  ]),
])

export default eslintConfig
