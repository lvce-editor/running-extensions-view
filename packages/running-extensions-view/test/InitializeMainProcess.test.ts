import { expect, test } from '@jest/globals'
import { get, RendererWorker, RpcId } from '@lvce-editor/rpc-registry'
import { initializeMainProcess } from '../src/parts/InitializeMainProcess/InitializeMainProcess.ts'

test('initializes a lazy main process connection through the renderer worker', async () => {
  const connected = Promise.withResolvers<void>()
  using mockRendererRpc = RendererWorker.registerMockRpc({
    'SendMessagePortToMainProcess.sendMessagePortToMainProcess': connected.resolve,
  })

  await initializeMainProcess()
  expect(mockRendererRpc.invocations).toStrictEqual([])

  const rpc = get(RpcId.MainProcess)
  rpc.send('test')
  await connected.promise
  expect(mockRendererRpc.invocations).toStrictEqual([
    ['SendMessagePortToMainProcess.sendMessagePortToMainProcess', expect.anything(), 'HandleElectronMessagePort.handleElectronMessagePort', 0],
  ])
  await rpc.dispose()
})
