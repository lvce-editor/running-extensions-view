import { ExtensionManagementWorker } from '@lvce-editor/rpc-registry'
import type { RunningExtensionsState } from '../RunningExtensionsState/RunningExtensionsState.ts'
import { getExtension } from '../GetExtension/GetExtension.ts'

export const disable = async (state: RunningExtensionsState, index: number): Promise<RunningExtensionsState> => {
  const { extensions, platform } = state
  const extension = getExtension(extensions, index)
  if (extension) {
    await ExtensionManagementWorker.disable2(extension.id, platform)
  }
  return state
}
