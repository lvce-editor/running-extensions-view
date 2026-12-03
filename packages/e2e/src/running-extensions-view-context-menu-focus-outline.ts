import type { Test, TestApi } from '@lvce-editor/test-with-playwright'

export const name = 'running-extensions-view-context-menu-focus-outline'

// The Chromium run covers this context-menu fixture. WebKit coverage remains pending.
export const skip = ['webkit'] as const

const waitForCondition = async (condition: () => Promise<void>): Promise<void> => {
  for (let attempt = 0; attempt < 100; attempt++) {
    try {
      await condition()
      return
    } catch {
      await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()))
    }
  }
  await condition()
}

export const test: Test = async ({ ClipBoard, Command, ContextMenu, expect, Locator, RunningExtensions }: TestApi) => {
  await ClipBoard.enableMemoryClipBoard()
  await RunningExtensions.show()
  await RunningExtensions.setExtensions([
    {
      activationEvent: 'onStartupFinished',
      activationTime: 1,
      icon: '',
      id: 'first.extension',
      name: 'First',
      version: '1.0.0',
    },
    {
      activationEvent: 'onStartupFinished',
      activationTime: 1,
      icon: '',
      id: 'second.extension',
      name: 'Second',
      version: '1.0.0',
    },
  ])

  const outlinedRows = Locator('.RunningExtension.FocusOutline')

  await Command.execute('RunningExtensions.handleContextMenu', 0, 144)
  await expect(outlinedRows).toHaveCount(1)
  await ContextMenu.selectItem('Copy id (second.extension)')
  await RunningExtensions.select(0)
  await waitForCondition(() => expect(outlinedRows).toHaveCount(0))

  await Command.execute('RunningExtensions.handleContextMenu', 0, 144)
  await expect(outlinedRows).toHaveCount(1)
  await ContextMenu.selectItem('Copy id (second.extension)')
  await Command.execute('RunningExtensions.handleClickAt', 10_000)
  await expect(outlinedRows).toHaveCount(0)

  await Command.execute('RunningExtensions.handleContextMenu', 0, 144)
  await expect(outlinedRows).toHaveCount(1)
  await ContextMenu.selectItem('Copy id (second.extension)')
  await Command.execute('RunningExtensions.handleBlur')
  await expect(outlinedRows).toHaveCount(0)
}
