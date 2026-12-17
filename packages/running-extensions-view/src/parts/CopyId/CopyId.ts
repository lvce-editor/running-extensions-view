import { ClipBoardWorker } from '@lvce-editor/rpc-registry'
import type { RunningExtensionsState } from '../RunningExtensionsState/RunningExtensionsState.ts'
import { getExtension } from '../GetExtension/GetExtension.ts'

export const copyId = async (state: RunningExtensionsState, index: number): Promise<RunningExtensionsState> => {
  const { extensions } = state
  const extension = getExtension(extensions, index)
  if (!extension) {
    return state
  }
  await ClipBoardWorker.writeText(extension.id)
  return state
}
