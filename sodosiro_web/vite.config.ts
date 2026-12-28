import { fileURLToPath } from 'node:url'
import { defineConfig, loadEnv } from 'vite'
import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'
import tailwindcss from '@tailwindcss/vite'
import svgr from 'vite-plugin-svgr'
import { seoPages } from './seoPages'

const path = (file: string) => fileURLToPath(new URL(file, import.meta.url))

// 앱 코드의 네이티브 모듈을 웹용 구현으로 연결한다.
// 추가할 때는 tsconfig.app.json의 paths도 함께 맞춘다.
const shims = {
  'react-native': 'react-native.tsx',
  'expo-router': 'expo-router.tsx',
  'expo-secure-store': 'expo-secure-store.ts',
  'expo-location': 'expo-location.ts',
  'expo-image-picker': 'expo-image-picker.ts',
  'expo-linear-gradient': 'expo-linear-gradient.tsx',
  'lottie-react-native': 'lottie.tsx',
  'react-native-webview': 'react-native-webview.tsx',
  'react-native-image-resizer': 'image-resizer.ts',
  '@react-native-masked-view/masked-view': 'masked-view.tsx',
  '@react-native-async-storage/async-storage': 'async-storage.ts',
  '@react-native-community/netinfo': 'netinfo.ts',
}

const webapp = /[\\/]src[\\/](webapp|shims)[\\/].*\.tsx?$/
const nativeLibraries =
  /[\\/]node_modules[\\/](@gorhom[\\/]bottom-sheet|react-native-(reanimated-carousel|draggable-flatlist))[\\/].*\.js$/

// useAnimatedStyle 등 애니메이션 함수를 쓰는 코드에 필요한 변환
const worklets = () =>
  babel({
    include: [webapp, nativeLibraries],
    exclude: [],
    plugins: ['react-native-worklets/plugin'],
    parserOpts: { plugins: ['typescript', 'jsx'] },
  })

// 아이콘의 <svg>를 앱 속성(onPress 등)을 처리하는 컴포넌트로 바꾼다.
type SvgrOptions = NonNullable<
  NonNullable<Parameters<typeof svgr>[0]>['svgrOptions']
>
const iconTemplate: SvgrOptions['template'] = (
  { componentName, props, jsx },
  { tpl },
) => {
  const root = { type: 'JSXIdentifier', name: 'Svg' } as const
  jsx.openingElement.name = root
  if (jsx.closingElement) jsx.closingElement.name = root
  return tpl`
import Svg from '${path('./src/shims/svg.tsx').replaceAll('\\', '/')}';
const ${componentName} = (${props}) => ${jsx};
export default ${componentName};
`
}

const webExtensions = [
  '.web.tsx',
  '.web.ts',
  '.web.js',
  '.mjs',
  '.js',
  '.mts',
  '.ts',
  '.jsx',
  '.tsx',
  '.json',
]

// https://vite.dev/config/
export default defineConfig(({ mode }) => ({
  plugins: [
    react(),
    babel({
      exclude: [/[\\/]node_modules[\\/]/, webapp],
      presets: [reactCompilerPreset()],
    }),
    worklets(),
    tailwindcss(),
    svgr(),
    svgr({
      include: '**/webapp/assets/**/*.svg',
      svgrOptions: { template: iconTemplate },
    }),
    seoPages(loadEnv(mode, path('.')).VITE_API_BASE_URL),
  ],
  resolve: {
    extensions: webExtensions,
    alias: [
      { find: /^@\//, replacement: `${path('./src/webapp')}/` },
      ...Object.entries(shims).map(([name, file]) => ({
        find: new RegExp(`^${name}$`),
        replacement: path(`./src/shims/${file}`),
      })),
    ],
  },
  define: {
    __DEV__: JSON.stringify(mode !== 'production'),
    global: 'globalThis',
    'process.env.JEST_WORKER_ID': 'undefined',
  },
  optimizeDeps: {
    rolldownOptions: {
      resolve: { extensions: webExtensions },
      plugins: [worklets()],
    },
  },
}))
