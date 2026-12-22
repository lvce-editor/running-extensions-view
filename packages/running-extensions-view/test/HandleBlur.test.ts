import { expect, test } from '@jest/globals'
import { handleBlur } from '../src/parts/HandleBlur/HandleBlur.ts'
import { createRunningExtensionsState } from '../test-fixtures/RunningExtensionsFixtures.ts'

test('clears the context menu focus outline', () => {
  const state = createRunningExtensionsState({
    focusedIndex: 1,
    focusOutline: true,
  })

  expect(handleBlur(state)).toStrictEqual({
    ...state,
    focusOutline: false,
  })
})
