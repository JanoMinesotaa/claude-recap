export type Recap = string

declare module 'claude-code' {
  interface PluginState {
    'recap': { tekst: Recap | null; trwa: boolean }
  }
}
