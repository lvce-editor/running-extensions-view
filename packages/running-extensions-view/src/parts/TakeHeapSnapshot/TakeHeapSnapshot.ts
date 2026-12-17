import { PlatformType } from '@lvce-editor/constants'
import { DialogWorker, MainProcess, RendererWorker } from '@lvce-editor/rpc-registry'
import type { RunningExtension } from '../RunningExtension/RunningExtension.ts'
import type { RunningExtensionsState } from '../RunningExtensionsState/RunningExtensionsState.ts'
import { getExtension } from '../GetExtension/GetExtension.ts'
import * as RunningExtensionsStrings from '../RunningExtensionsStrings/RunningExtensionsStrings.ts'

const canTakeHeapSnapshot = (platform: number, extension: RunningExtension): boolean => {
  return platform === PlatformType.Electron && !!extension.isolated
}

export const takeHeapSnapshot = async (state: RunningExtensionsState, index: number): Promise<RunningExtensionsState> => {
  const { extensions, platform } = state
  const extension = getExtension(extensions, index)
  if (!extension || !canTakeHeapSnapshot(platform, extension)) {
    return state
  }
  const windowId = await RendererWorker.getWindowId()
  const workerName = extension.workerName || RunningExtensionsStrings.extensionApiElectron(extension.id)
  try {
    const uri = await MainProcess.invoke('ElectronDeveloper.takeWorkerHeapSnapshot', windowId, workerName)
    await RendererWorker.invoke('Main.openUri', uri)
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    await DialogWorker.invoke('ConfirmPrompt.prompt', message, undefined)
    return state
  }
  return state
}
