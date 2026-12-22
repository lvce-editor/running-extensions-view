import { expect, test } from '@jest/globals'
import { MenuItemFlags } from '@lvce-editor/constants'
import { getMenuEntries } from '../src/parts/GetMenuEntries/GetMenuEntries.ts'
import { getMenuEntryIds } from '../src/parts/GetMenuEntryIds/GetMenuEntryIds.ts'
import * as MenuEntryId from '../src/parts/MenuEntryId/MenuEntryId.ts'
import { createRunningExtension, createRunningExtensionsState } from '../test-fixtures/RunningExtensionsFixtures.ts'

test('returns the running extension menu in electron', () => {
  const entries = getMenuEntries(
    createRunningExtensionsState({ extensions: [createRunningExtension('sample.extension', { isolated: true })], focusedIndex: 0, platform: 2 }),
  )
  expect(entries).toStrictEqual([
    { args: [0], command: 'RunningExtensions.copyId', flags: MenuItemFlags.None, id: 'copyId', label: 'Copy id (sample.extension)' },
    { args: [0], command: 'RunningExtensions.reportIssue', flags: MenuItemFlags.None, id: 'reportIssue', label: 'Report Issue' },
    { command: '', flags: MenuItemFlags.Separator, id: 'separator1', label: '' },
    { args: [0], command: 'RunningExtensions.disableWorkspace', flags: MenuItemFlags.None, id: 'disableWorkspace', label: 'Disable (Workspace)' },
    { args: [0], command: 'RunningExtensions.disable', flags: MenuItemFlags.None, id: 'disable', label: 'Disable' },
    { command: '', flags: MenuItemFlags.Separator, id: 'separator2', label: '' },
    { args: [0], command: 'RunningExtensions.startProfile', flags: MenuItemFlags.None, id: 'startProfile', label: 'Start Extension Host Profile' },
    { args: [0], command: 'RunningExtensions.takeHeapSnapshot', flags: MenuItemFlags.None, id: 'takeHeapSnapshot', label: 'Take Heap Snapshot' },
  ])
})

test('does not show the heap snapshot entry in the browser', () => {
  const entries = getMenuEntries(
    createRunningExtensionsState({ extensions: [createRunningExtension('sample.extension', { isolated: true })], focusedIndex: 0, platform: 1 }),
  )
  expect(entries.map((entry) => entry.id)).not.toContain('takeHeapSnapshot')
})

test('does not show the heap snapshot entry in node', () => {
  const entries = getMenuEntries(
    createRunningExtensionsState({ extensions: [createRunningExtension('sample.extension', { isolated: true })], focusedIndex: 0, platform: 3 }),
  )
  expect(entries.map((entry) => entry.id)).not.toContain('takeHeapSnapshot')
})

test('does not show the heap snapshot entry for a shared extension host', () => {
  const entries = getMenuEntries(
    createRunningExtensionsState({ extensions: [createRunningExtension('sample.extension', { isolated: false })], focusedIndex: 0, platform: 2 }),
  )
  expect(entries.map((entry) => entry.id)).not.toContain('takeHeapSnapshot')
})

test('returns no entries without a focused extension', () => {
  expect(getMenuEntries(createRunningExtensionsState({ extensions: [], focusedIndex: -1 }))).toStrictEqual([])
})

test('returns the menu entry id', () => {
  expect(getMenuEntryIds()).toStrictEqual([MenuEntryId.RunningExtensions])
})
