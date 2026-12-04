import { ExtensionManagementWorker } from '@lvce-editor/rpc-registry'
import type { RunningExtension } from '../RunningExtension/RunningExtension.ts'

export const getRunningExtensions = async (assetDir: string, platform: number): Promise<readonly RunningExtension[]> => {
  return ExtensionManagementWorker.getRunningExtensions(assetDir, platform)
}
