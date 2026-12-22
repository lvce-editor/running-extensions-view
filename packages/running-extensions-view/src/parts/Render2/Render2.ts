import { RendererProcess } from '@lvce-editor/rpc-registry'
import type { RenderCommand } from '../RenderCommand/RenderCommand.ts'
import type { RunningExtensionsState } from '../RunningExtensionsState/RunningExtensionsState.ts'
import * as Diff2 from '../Diff2/Diff2.ts'
import * as DiffType from '../DiffType/DiffType.ts'
import { renderCss } from '../RenderCss/RenderCss.ts'
import { renderDom } from '../RenderDom/RenderDom.ts'
import { renderIncremental } from '../RenderIncremental/RenderIncremental.ts'
import * as RunningExtensionsStates from '../RunningExtensionsStates/RunningExtensionsStates.ts'

const getRenderer = (diffType: number): ((oldState: RunningExtensionsState, newState: RunningExtensionsState) => RenderCommand) => {
  switch (diffType) {
    case DiffType.RenderCss:
      return renderCss
    case DiffType.RenderDom:
      return renderDom
    case DiffType.RenderIncremental:
      return renderIncremental
    default:
      throw new Error(`Unknown diff type ${diffType}`)
  }
}

export const render2 = (uid: number, diffResult: readonly number[]): readonly RenderCommand[] | Promise<readonly RenderCommand[]> => {
  const pendingDiffs = [...new Set([...diffResult, ...Diff2.diff2(uid)])]
  const { newState, oldState } = RunningExtensionsStates.get(uid)
  RunningExtensionsStates.set(uid, newState, newState)
  const commands = pendingDiffs.map((diffType) => getRenderer(diffType)(oldState, newState))
  if (!RendererProcess.isConnected()) return commands
  return renderDirect(uid, commands)
}

const renderDirect = async (uid: number, commands: readonly RenderCommand[]): Promise<readonly RenderCommand[]> => {
  const transactionId = await RendererProcess.invoke('Viewlet.queueCommands', uid, commands)
  return [['Viewlet.commitPending', uid, transactionId]]
}
