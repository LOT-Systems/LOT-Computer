import type { BuildOptions } from 'esbuild'

export const commonConfig: BuildOptions = {
  bundle: true,
  minify: process.env.NODE_ENV === 'production',
  sourcemap: process.env.NODE_ENV !== 'production',
  target: ['es2020', 'chrome58', 'firefox57', 'safari11'],
  // chrome58/firefox57 predate dynamic import, so esbuild rewrote import() to
  // require(), which always throws in a browser. Every page is loaded through
  // <script type="module"> already, so keep import() as written.
  supported: { 'dynamic-import': true },
  loader: {
    '.ts': 'ts',
    '.tsx': 'tsx',
    '.js': 'js',
    '.jsx': 'jsx'
  }
}