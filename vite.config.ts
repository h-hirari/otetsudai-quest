import path from 'path';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, '.', '');
    return {
      // リポジトリ名に合わせて base を設定。 
      // 例: https://user.github.io/my-quest/ なら '/my-quest/'
      // 汎用性を高めるなら './' でも動作します。
      base: '/otetsudai-quest/', 
      server: {
        port: 3000,
        host: '0.0.0.0',
      },
      plugins: [react()],
      define: {
        // GitHub ActionsのSecretsから取得した値が注入されるようにします
        'process.env.API_KEY': JSON.stringify(env.GEMINI_API_KEY || env.API_KEY),
      },
      resolve: {
        alias: {
          '@': path.resolve(__dirname, '.'),
        }
      }
    };
});
