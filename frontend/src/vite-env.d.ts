/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_URL: string
  readonly VITE_YANDEX_RTB_BLOCK_LARGE?: string
  readonly VITE_YANDEX_RTB_BLOCK_MEDIUM?: string
  readonly VITE_YANDEX_RTB_BLOCK_SMALL?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
