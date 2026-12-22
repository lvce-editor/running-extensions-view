import { expect, test } from '@jest/globals'
import { get, RendererWorker, RpcId } from '@lvce-editor/rpc-registry'
import { initializeClipBoardWorker } from '../src/parts/InitializeClipBoardWorker/InitializeClipBoardWorker.ts'

test('initializes a lazy direct connection to the clipboard worker', async () => {
  const connected = Promise.withResolvers<void>()
  using mockRendererRpc = RendererWorker.registerMockRpc({
    'SendMessagePortToExtensionHostWorker.sendMessagePortToClipBoardWorker': connected.resolve,
  })

  await initializeClipBoardWorker()
  expect(mockRendererRpc.invocations).toStrictEqual([])

  const rpc = get(RpcId.ClipBoardWorker)
  rpc.send('test')
  await connected.promise
  expect(mockRendererRpc.invocations).toStrictEqual([
    ['SendMessagePortToExtensionHostWorker.sendMessagePortToClipBoardWorker', expect.anything(), 'ClipBoard.handleMessagePort', 0],
  ])
  await rpc.dispose()
})
