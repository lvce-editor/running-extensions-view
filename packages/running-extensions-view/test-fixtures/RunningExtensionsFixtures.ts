import type { RunningExtension } from '../src/parts/RunningExtension/RunningExtension.ts'
import type { RunningExtensionsState } from '../src/parts/RunningExtensionsState/RunningExtensionsState.ts'

export const createRunningExtension = (id: string, overrides: Readonly<Partial<RunningExtension>> = {}): RunningExtension => ({
  activationEvent: '',
  activationTime: 0,
  icon: '',
  id,
  ...overrides,
})

export const createRunningExtensionsState = (overrides: Readonly<Partial<RunningExtensionsState>> = {}): RunningExtensionsState => ({
  assetDir: '',
  extensions: [],
  focusedIndex: -1,
  focusOutline: false,
  height: 0,
  itemHeight: 72,
  loaded: false,
  platform: 2,
  selectedIndex: -1,
  uid: 0,
  width: 0,
  x: 0,
  y: 0,
  ...overrides,
})
