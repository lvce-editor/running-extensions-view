import { ExtensionManagementWorker } from '@lvce-editor/rpc-registry'
import type { RunningExtensionsState } from '../RunningExtensionsState/RunningExtensionsState.ts'
import { getExtension } from '../GetExtension/GetExtension.ts'

export const disableWorkspace = async (state: RunningExtensionsState, index: number): Promise<RunningExtensionsState> => {
  const { extensions } = state
  const extension = getExtension(extensions, index)
  if (extension) {
    await ExtensionManagementWorker.disableWorkspace(extension.id)
  }
  return state
}
