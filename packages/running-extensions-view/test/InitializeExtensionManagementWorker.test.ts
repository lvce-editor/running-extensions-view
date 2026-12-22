import { expect, test } from '@jest/globals'
import { get, RendererWorker, RpcId } from '@lvce-editor/rpc-registry'
import { initializeExtensionManagementWorker } from '../src/parts/InitializeExtensionManagementWorker/InitializeExtensionManagementWorker.ts'

test('initializes a lazy direct connection to the extension management worker', async () => {
  const connected = Promise.withResolvers<void>()
  using mockRendererRpc = RendererWorker.registerMockRpc({
    'SendMessagePortToExtensionHostWorker.sendMessagePortToExtensionManagementWorker': connected.resolve,
  })

  await initializeExtensionManagementWorker()
  expect(mockRendererRpc.invocations).toStrictEqual([])

  const rpc = get(RpcId.ExtensionManagementWorker)
  rpc.send('test')
  await connected.promise
  expect(mockRendererRpc.invocations).toStrictEqual([
    ['SendMessagePortToExtensionHostWorker.sendMessagePortToExtensionManagementWorker', expect.anything(), 'Extensions.handleMessagePort', 0],
  ])
  await rpc.dispose()
})
