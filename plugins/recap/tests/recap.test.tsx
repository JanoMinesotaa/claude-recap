import { expect, test } from 'claude-code/testing'

const BAND = {
  plugin: 'recap',
  component: 'AbovePrompt',
  requestId: 'band',
  surface: 'terminal',
  props: { hasSurvey: false, isWorking: false, maxRows: 10, bodyColumns: 80, scroll: { offset: 0, bodyRows: 9 }, view: {} },
} as const

test('recap stoi nad tym, co rysuje się pod nim', async ($, on) => {
  on('state.get', (_, e) =>
    e.key === 'tekst' ? { value: { value: 'Robimy mod recap. Następny krok: test w terminalu.', version: 1 } } : { value: { value: false, version: 1 } },
  )
  on('ui.render', ($, e) => {
    const { Text } = $.ui.resolve(e)
    return <Text>pasek</Text>
  })

  const ui = await $.ui.mount(BAND)
  expect((await ui.find({ type: 'Text', text: /Robimy mod recap/ }))?.text).toContain('recap')
  expect((await ui.find({ type: 'Text', text: /^pasek$/ }))?.text).toBe('pasek')
  await ui.unmount()
})

test('bez recapu pas oddaje miejsce temu, co pod nim', async ($, on) => {
  on('ui.render', ($, e) => {
    const { Text } = $.ui.resolve(e)
    return <Text>pasek</Text>
  })

  const ui = await $.ui.mount(BAND)
  expect(await ui.find({ type: 'Text', text: /recap/ })).toBeUndefined()
  expect((await ui.find({ type: 'Text', text: /^pasek$/ }))?.text).toBe('pasek')
  await ui.unmount()
})
