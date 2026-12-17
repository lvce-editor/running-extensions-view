import type { RunningExtension } from '../RunningExtension/RunningExtension.ts'

// The index comes from ui events and can be out of range.
export const getExtension = (extensions: readonly RunningExtension[], index: number): RunningExtension | undefined => {
  return extensions[index]
}
