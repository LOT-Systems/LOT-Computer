import type { BuildOptions } from 'esbuild'

export const commonConfig: BuildOptions = {
  bundle: true,
  minify: process.env.NODE_ENV === 'production',
  sourcemap: process.env.NODE_ENV !== 'production',
  target: ['es2020', 'chrome58', 'firefox57', 'safari11'],
  // Bundles ship as <script type="module"> with code splitting, so any browser that
  // runs them has native import(). The old target list made esbuild lower import()
  // to a require() shim that throws ("Dynamic require ... is not supported").
  supported: { 'dynamic-import': true },
  loader: {
    '.ts': 'ts',
    '.tsx': 'tsx',
    '.js': 'js',
    '.jsx': 'jsx'
  }
}