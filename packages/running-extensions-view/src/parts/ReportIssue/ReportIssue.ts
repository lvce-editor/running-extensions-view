import { PlatformType } from '@lvce-editor/constants'
import { DialogWorker, RendererWorker } from '@lvce-editor/rpc-registry'
import type { RunningExtensionsState } from '../RunningExtensionsState/RunningExtensionsState.ts'
import { getExtension } from '../GetExtension/GetExtension.ts'
import { getIssuesUrl } from '../GetIssuesUrl/GetIssuesUrl.ts'
import * as RunningExtensionsStrings from '../RunningExtensionsStrings/RunningExtensionsStrings.ts'

const OpenCommand = {
  External: 1,
  Url: 2,
}

const getOpenCommand = (platform: number): number => {
  if (platform === PlatformType.Electron) {
    return OpenCommand.External
  }
  return OpenCommand.Url
}

const applyOpenCommand = async (cmd: number, issuesUrl: string): Promise<void> => {
  if (cmd === OpenCommand.External) {
    await RendererWorker.openExternal(issuesUrl)
  } else {
    await RendererWorker.openUrl(issuesUrl)
  }
}

export const reportIssue = async (state: RunningExtensionsState, index: number): Promise<RunningExtensionsState> => {
  const { extensions, platform } = state
  const extension = getExtension(extensions, index)
  if (!extension || !extension.repository || typeof extension.repository !== 'string') {
    return state
  }
  const issuesUrl = getIssuesUrl(extension.repository)
  if (!issuesUrl) {
    await DialogWorker.invoke('ConfirmPrompt.prompt', RunningExtensionsStrings.reportingIssuesNotSupported(), undefined)
    return state
  }
  const cmd = getOpenCommand(platform)
  await applyOpenCommand(cmd, issuesUrl)
  return state
}
