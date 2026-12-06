import { atom, read, update } from 'claude-code'
import type { Register, SessionMessage } from 'claude-code'

const tekst = atom({ plugin: 'recap', key: 'tekst' } as const, null)
const trwa = atom({ plugin: 'recap', key: 'trwa' } as const, false)

// Ile rozmowy (od końca) widzi model, który pisze recap.
const MAX_ZNAKOW = 15000
const MAX_NA_WIADOMOSC = 800
// Twardy limit recapu (znaki ze spacjami); model celuje niżej, kod przycina resztę.
const LIMIT_RECAPU = 300

const SYSTEM = [
  'Piszesz recap sesji pracy z Claude Code dla użytkownika.',
  'Odpowiedz DOKŁADNIE dwoma krótkimi zdaniami po polsku, bez wstępu, nagłówków i list.',
  'Całość najwyżej 35 słów, każde zdanie najwyżej 18 słów. Pomiń poboczne wątki i szczegóły, zostaw najważniejsze.',
  'Zdanie 1: nad czym pracujemy i co już jest zrobione. Zdanie 2: na czym stanęliśmy albo jaki jest następny krok.',
  'Znacznik [skrócone] oznacza, że wiadomość przycięto na potrzeby recapu, a nie że została przerwana - nie wspominaj o tym w recapie.',
  'Pisz konkretnie (nazwy plików, klientów, funkcji), prostym językiem.',
  'Jako myślnika używaj zwykłego "-", nigdy "—".',
].join(' ')

const zapis = (wiadomosci: SessionMessage[]) => {
  const linie: string[] = []
  let suma = 0
  for (let i = wiadomosci.length - 1; i >= 0 && suma < MAX_ZNAKOW; i--) {
    const w = wiadomosci[i]
    if (!w) continue
    const pelna = w.text.trim()
    if (!pelna) continue
    const tresc = pelna.length > MAX_NA_WIADOMOSC ? `${pelna.slice(0, MAX_NA_WIADOMOSC)} [skrócone]` : pelna
    const linia = `${w.role === 'user' ? 'Użytkownik' : 'Claude'}: ${tresc}`
    linie.unshift(linia)
    suma += linia.length
  }
  return linie.join('\n\n')
}

// Gdy model przekroczy limit, tnie na ostatniej spacji i dodaje wielokropek.
const przytnij = (t: string) => {
  if (t.length <= LIMIT_RECAPU) return t
  const kawalek = t.slice(0, LIMIT_RECAPU - 1)
  const spacja = kawalek.lastIndexOf(' ')
  return (spacja > 0 ? kawalek.slice(0, spacja) : kawalek).replace(/[\s,;:-]+$/, '') + '…'
}

export const register: Register = on => {
  on('turn.complete', async ($, e, next) => {
    const wynik = await next(e)
    if (e.agentId || e.isAborted || e.reason !== 'answer') return wynik

    // Recap liczy się po turze, w tle, żeby nie opóźniać odpowiedzi.
    $.clock.after(0, async () => {
      const rozmowa = zapis(await $.session.messages())
      if (!rozmowa) return
      const poprzedni = await read($, tekst)
      await update($, trwa, () => true)
      const odp = await $.model.complete({
        model: 'haiku',
        system: SYSTEM,
        prompt: `${poprzedni ? `Poprzedni recap: ${poprzedni}\n\n` : ''}Rozmowa (najnowsze na końcu):\n\n${rozmowa}`,
        maxTokens: 220,
        timeoutMs: 30000,
      })
      if (odp.isAnswered && odp.text.trim()) {
        const nowy = przytnij(odp.text.trim().replace(/\s*—\s*/g, ' - ').replace(/\s+/g, ' '))
        await update($, tekst, () => nowy)
      }
      await update($, trwa, () => false)
    })
    return wynik
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    const pod = await next(e)
    if (e.props.hasSurvey) return pod

    const recap = await read($, tekst)
    if (!recap) return pod

    const { Box, Text } = $.ui.resolve(e)
    const odswiezam = await read($, trwa)
    // W VS Code recap na pełną szerokość pola; terminal bez zmian.
    const szerokosc = e.surface === 'vscode' ? '100%' : e.props.bodyColumns

    return (
      <Box flexDirection="column">
        <Box width={szerokosc}>
          <Text dimColor wrap="wrap">
            <Text color="magenta">recap{odswiezam ? ' ↻' : ''}</Text> {recap}
          </Text>
        </Box>
        {pod}
      </Box>
    )
  })
}
