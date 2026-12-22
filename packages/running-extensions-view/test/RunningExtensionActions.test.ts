import { expect, test } from '@jest/globals'
import { ClipBoardWorker, DialogWorker, ExtensionManagementWorker, MainProcess, RendererWorker } from '@lvce-editor/rpc-registry'
import { copyId } from '../src/parts/CopyId/CopyId.ts'
import { disable } from '../src/parts/Disable/Disable.ts'
import { disableWorkspace } from '../src/parts/DisableWorkspace/DisableWorkspace.ts'
import { reportIssue } from '../src/parts/ReportIssue/ReportIssue.ts'
import { startProfile } from '../src/parts/StartProfile/StartProfile.ts'
import { takeHeapSnapshot } from '../src/parts/TakeHeapSnapshot/TakeHeapSnapshot.ts'
import { createRunningExtension, createRunningExtensionsState } from '../test-fixtures/RunningExtensionsFixtures.ts'

const state = createRunningExtensionsState({
  extensions: [createRunningExtension('sample.extension', { isolated: true })],
  platform: 2,
})

test('copyId writes the selected extension id', async () => {
  using mockRpc = ClipBoardWorker.registerMockRpc({
    'ClipBoard.writeText'() {},
  })
  await expect(copyId(state, 0)).resolves.toBe(state)
  expect(mockRpc.invocations).toStrictEqual([['ClipBoard.writeText', 'sample.extension']])
})

test('copyId ignores an invalid index', async () => {
  using mockRpc = ClipBoardWorker.registerMockRpc({
    'ClipBoard.writeText'() {},
  })
  await expect(copyId(state, 4)).resolves.toBe(state)
  expect(mockRpc.invocations).toStrictEqual([])
})

test('disable disables the selected extension', async () => {
  using mockRpc = ExtensionManagementWorker.registerMockRpc({
    'Extensions.disable2'() {},
  })
  await expect(disable(state, 0)).resolves.toBe(state)
  expect(mockRpc.invocations).toStrictEqual([['Extensions.disable2', 'sample.extension', 2]])
})

test('disable ignores an invalid index', async () => {
  using mockRpc = ExtensionManagementWorker.registerMockRpc({
    'Extensions.disable2'() {},
  })
  await expect(disable(state, 4)).resolves.toBe(state)
  expect(mockRpc.invocations).toStrictEqual([])
})

test('disableWorkspace disables the selected extension in the workspace', async () => {
  using mockRpc = ExtensionManagementWorker.registerMockRpc({
    'Extensions.disableWorkspace'() {},
  })
  await expect(disableWorkspace(state, 0)).resolves.toBe(state)
  expect(mockRpc.invocations).toStrictEqual([['Extensions.disableWorkspace', 'sample.extension']])
})

test('disableWorkspace ignores an invalid index', async () => {
  using mockRpc = ExtensionManagementWorker.registerMockRpc({
    'Extensions.disableWorkspace'() {},
  })
  await expect(disableWorkspace(state, 4)).resolves.toBe(state)
  expect(mockRpc.invocations).toStrictEqual([])
})

test('reportIssue ignores an extension without a repository', async () => {
  using mockRpc = DialogWorker.registerMockRpc({
    'ConfirmPrompt.prompt'() {},
  })
  await expect(reportIssue(state, 0)).resolves.toBe(state)
  expect(mockRpc.invocations).toStrictEqual([])
})

test('reportIssue explains that issue reporting is unsupported for an invalid repository', async () => {
  using mockRpc = DialogWorker.registerMockRpc({
    'ConfirmPrompt.prompt'() {},
  })
  const stateWithInvalidRepository = {
    ...state,
    extensions: [createRunningExtension('sample.extension', { repository: 'not-a-url' })],
  }
  await expect(reportIssue(stateWithInvalidRepository, 0)).resolves.toBe(stateWithInvalidRepository)
  expect(mockRpc.invocations).toStrictEqual([['ConfirmPrompt.prompt', 'Reporting issues is not supported for this extension.', undefined]])
})

test('reportIssue opens GitHub issues externally on Electron', async () => {
  using mockRpc = RendererWorker.registerMockRpc({
    'Open.openExternal'() {},
  })
  const stateWithRepository = {
    ...state,
    extensions: [createRunningExtension('sample.extension', { repository: 'https://github.com/example/sample-extension' })],
  }
  await expect(reportIssue(stateWithRepository, 0)).resolves.toBe(stateWithRepository)
  expect(mockRpc.invocations).toStrictEqual([['Open.openExternal', 'https://github.com/example/sample-extension/issues']])
})

test('reportIssue opens GitHub issues in a new browser tab', async () => {
  using mockRpc = RendererWorker.registerMockRpc({
    'Open.openUrl'() {},
  })
  const stateWithRepository = {
    ...state,
    extensions: [createRunningExtension('sample.extension', { repository: 'https://github.com/example/sample-extension' })],
    platform: 1,
  }
  await expect(reportIssue(stateWithRepository, 0)).resolves.toBe(stateWithRepository)
  expect(mockRpc.invocations).toStrictEqual([['Open.openUrl', 'https://github.com/example/sample-extension/issues']])
})

test('startProfile profiles the selected isolated extension worker and opens the result', async () => {
  using mockMainProcessRpc = MainProcess.registerMockRpc({
    'ElectronDeveloper.takeWorkerCpuProfile'() {
      return '/home/test/Downloads/sample.cpuprofile'
    },
  })
  using mockRendererRpc = RendererWorker.registerMockRpc({
    'GetWindowId.getWindowId'() {
      return 7
    },
    'Main.openUri'() {},
  })

  await expect(startProfile(state, 0)).resolves.toBe(state)

  expect(mockMainProcessRpc.invocations).toStrictEqual([['ElectronDeveloper.takeWorkerCpuProfile', 7, 'Extension API (Electron): sample.extension']])
  expect(mockRendererRpc.invocations).toStrictEqual([['GetWindowId.getWindowId'], ['Main.openUri', '/home/test/Downloads/sample.cpuprofile']])
})

test('startProfile profiles the extension host window for a shared extension and opens the result', async () => {
  using mockMainProcessRpc = MainProcess.registerMockRpc({
    'ElectronDeveloper.takeWindowCpuProfile'() {
      return '/home/test/Downloads/shared.cpuprofile'
    },
  })
  using mockRendererRpc = RendererWorker.registerMockRpc({
    'GetWindowId.getWindowId'() {
      return 7
    },
    'Main.openUri'() {},
  })
  const sharedExtensionHostState = {
    ...state,
    extensions: [createRunningExtension('sample.extension', { isolated: false })],
  }

  await expect(startProfile(sharedExtensionHostState, 0)).resolves.toBe(sharedExtensionHostState)

  expect(mockMainProcessRpc.invocations).toStrictEqual([['ElectronDeveloper.takeWindowCpuProfile', 7]])
  expect(mockRendererRpc.invocations).toStrictEqual([['GetWindowId.getWindowId'], ['Main.openUri', '/home/test/Downloads/shared.cpuprofile']])
})

test('startProfile uses a custom worker name', async () => {
  using mockMainProcessRpc = MainProcess.registerMockRpc({
    'ElectronDeveloper.takeWorkerCpuProfile'() {
      return '/home/test/Downloads/sample.cpuprofile'
    },
  })
  using mockRendererRpc = RendererWorker.registerMockRpc({
    'GetWindowId.getWindowId'() {
      return 7
    },
    'Main.openUri'() {},
  })
  const stateWithCustomWorkerName = {
    ...state,
    extensions: [createRunningExtension('sample.extension', { isolated: true, workerName: 'Sample Extension Worker' })],
  }

  await startProfile(stateWithCustomWorkerName, 0)

  expect(mockMainProcessRpc.invocations).toStrictEqual([['ElectronDeveloper.takeWorkerCpuProfile', 7, 'Sample Extension Worker']])
  expect(mockRendererRpc.invocations).toStrictEqual([['GetWindowId.getWindowId'], ['Main.openUri', '/home/test/Downloads/sample.cpuprofile']])
})

test('startProfile ignores an invalid index', async () => {
  using mockRpc = RendererWorker.registerMockRpc({})

  await expect(startProfile(state, 4)).resolves.toBe(state)
  expect(mockRpc.invocations).toStrictEqual([])
})

test('startProfile shows an error when profiling fails', async () => {
  using mockMainProcessRpc = MainProcess.registerMockRpc({
    'ElectronDeveloper.takeWorkerCpuProfile'() {
      throw new Error('Profiling failed')
    },
  })
  using mockRendererRpc = RendererWorker.registerMockRpc({
    'GetWindowId.getWindowId'() {
      return 7
    },
  })
  using mockDialogRpc = DialogWorker.registerMockRpc({
    'ConfirmPrompt.prompt'() {},
  })

  await startProfile(state, 0)

  expect(mockMainProcessRpc.invocations).toStrictEqual([['ElectronDeveloper.takeWorkerCpuProfile', 7, 'Extension API (Electron): sample.extension']])
  expect(mockRendererRpc.invocations).toStrictEqual([['GetWindowId.getWindowId']])
  expect(mockDialogRpc.invocations).toStrictEqual([['ConfirmPrompt.prompt', 'Profiling failed', undefined]])
})

test('startProfile handles non-error failures', async () => {
  using mockMainProcessRpc = MainProcess.registerMockRpc({
    'ElectronDeveloper.takeWorkerCpuProfile'() {
      throw 'Profiling failed'
    },
  })
  using mockRendererRpc = RendererWorker.registerMockRpc({
    'GetWindowId.getWindowId'() {
      return 7
    },
  })
  using mockDialogRpc = DialogWorker.registerMockRpc({
    'ConfirmPrompt.prompt'() {},
  })

  await startProfile(state, 0)

  expect(mockMainProcessRpc.invocations).toStrictEqual([['ElectronDeveloper.takeWorkerCpuProfile', 7, 'Extension API (Electron): sample.extension']])
  expect(mockRendererRpc.invocations).toStrictEqual([['GetWindowId.getWindowId']])
  expect(mockDialogRpc.invocations).toStrictEqual([['ConfirmPrompt.prompt', 'Profiling failed', undefined]])
})

test('startProfile explains that extension host profiling is unavailable outside Electron', async () => {
  using mockRpc = DialogWorker.registerMockRpc({
    'ConfirmPrompt.prompt'() {},
  })
  const browserState = {
    ...state,
    platform: 1,
  }

  await expect(startProfile(browserState, 0)).resolves.toBe(browserState)
  expect(mockRpc.invocations).toStrictEqual([['ConfirmPrompt.prompt', 'Extension host profiling is not available yet.', undefined]])
})

test('takeHeapSnapshot takes a snapshot of the selected isolated extension worker', async () => {
  using mockMainProcessRpc = MainProcess.registerMockRpc({
    'ElectronDeveloper.takeWorkerHeapSnapshot'() {
      return '/home/test/Downloads/sample.heapsnapshot'
    },
  })
  using mockRendererRpc = RendererWorker.registerMockRpc({
    'GetWindowId.getWindowId'() {
      return 7
    },
    'Main.openUri'() {},
  })

  await expect(takeHeapSnapshot(state, 0)).resolves.toBe(state)

  expect(mockMainProcessRpc.invocations).toStrictEqual([
    ['ElectronDeveloper.takeWorkerHeapSnapshot', 7, 'Extension API (Electron): sample.extension'],
  ])
  expect(mockRendererRpc.invocations).toStrictEqual([['GetWindowId.getWindowId'], ['Main.openUri', '/home/test/Downloads/sample.heapsnapshot']])
})

test('takeHeapSnapshot ignores an invalid index', async () => {
  using mockRpc = RendererWorker.registerMockRpc({})

  await expect(takeHeapSnapshot(state, 4)).resolves.toBe(state)
  expect(mockRpc.invocations).toStrictEqual([])
})

test('takeHeapSnapshot uses a custom worker name', async () => {
  using mockMainProcessRpc = MainProcess.registerMockRpc({
    'ElectronDeveloper.takeWorkerHeapSnapshot'() {
      return '/home/test/Downloads/sample.heapsnapshot'
    },
  })
  using mockRendererRpc = RendererWorker.registerMockRpc({
    'GetWindowId.getWindowId'() {
      return 7
    },
    'Main.openUri'() {},
  })
  const stateWithCustomWorkerName = {
    ...state,
    extensions: [createRunningExtension('sample.extension', { isolated: true, workerName: 'Sample Extension Worker' })],
  }

  await takeHeapSnapshot(stateWithCustomWorkerName, 0)

  expect(mockMainProcessRpc.invocations).toStrictEqual([['ElectronDeveloper.takeWorkerHeapSnapshot', 7, 'Sample Extension Worker']])
  expect(mockRendererRpc.invocations).toStrictEqual([['GetWindowId.getWindowId'], ['Main.openUri', '/home/test/Downloads/sample.heapsnapshot']])
})

test('takeHeapSnapshot shows an error when the worker is not found', async () => {
  using mockMainProcessRpc = MainProcess.registerMockRpc({
    'ElectronDeveloper.takeWorkerHeapSnapshot'() {
      throw new Error('Worker not found: Sample Extension Worker')
    },
  })
  using mockRendererRpc = RendererWorker.registerMockRpc({
    'GetWindowId.getWindowId'() {
      return 7
    },
  })
  using mockDialogRpc = DialogWorker.registerMockRpc({
    'ConfirmPrompt.prompt'() {},
  })

  await takeHeapSnapshot(state, 0)

  expect(mockMainProcessRpc.invocations).toStrictEqual([
    ['ElectronDeveloper.takeWorkerHeapSnapshot', 7, 'Extension API (Electron): sample.extension'],
  ])
  expect(mockRendererRpc.invocations).toStrictEqual([['GetWindowId.getWindowId']])
  expect(mockDialogRpc.invocations).toStrictEqual([['ConfirmPrompt.prompt', 'Worker not found: Sample Extension Worker', undefined]])
})

test('takeHeapSnapshot handles non-error failures', async () => {
  using mockMainProcessRpc = MainProcess.registerMockRpc({
    'ElectronDeveloper.takeWorkerHeapSnapshot'() {
      throw 'Snapshot failed'
    },
  })
  using mockRendererRpc = RendererWorker.registerMockRpc({
    'GetWindowId.getWindowId'() {
      return 7
    },
  })
  using mockDialogRpc = DialogWorker.registerMockRpc({
    'ConfirmPrompt.prompt'() {},
  })

  await takeHeapSnapshot(state, 0)

  expect(mockMainProcessRpc.invocations).toStrictEqual([
    ['ElectronDeveloper.takeWorkerHeapSnapshot', 7, 'Extension API (Electron): sample.extension'],
  ])
  expect(mockRendererRpc.invocations).toStrictEqual([['GetWindowId.getWindowId']])
  expect(mockDialogRpc.invocations).toStrictEqual([['ConfirmPrompt.prompt', 'Snapshot failed', undefined]])
})

test('takeHeapSnapshot is unavailable outside electron', async () => {
  using mockRpc = RendererWorker.registerMockRpc({})
  const browserState = {
    ...state,
    platform: 1,
  }

  await takeHeapSnapshot(browserState, 0)

  expect(mockRpc.invocations).toStrictEqual([])
})

test('takeHeapSnapshot is unavailable for shared extension hosts', async () => {
  using mockRpc = RendererWorker.registerMockRpc({})
  const sharedExtensionHostState = {
    ...state,
    extensions: [createRunningExtension('sample.extension', { isolated: false })],
  }

  await takeHeapSnapshot(sharedExtensionHostState, 0)

  expect(mockRpc.invocations).toStrictEqual([])
})
