# recap - mod do Claude Code

Nad polem wpisywania pokazuje dwa zdania o tym, na czym stoi sesja: nad czym pracujecie i jaki jest następny krok. Odświeża się w tle po każdej odpowiedzi Claude.

```
recap ↻ Poprawiamy wysyłkę faktur w ifirma, faktura 2/11 jest już w KSeF. Następny krok: odpowiedź do księgowej.
```

## Instalacja

W Claude Code wpisz po kolei:

```
/plugin marketplace add JanoMinesotaa/claude-recap
```

```
/plugin install recap@claude-recap
```

Recap pojawi się po pierwszej odpowiedzi Claude w nowej sesji.

## Aktualizacja

```
/plugin marketplace update claude-recap
```

## Co warto wiedzieć

- Recap pisze model Haiku na podstawie ostatnich ok. 15 tys. znaków rozmowy. Każde odświeżenie liczy się do Twojego limitu w Claude (to niewielkie zapytania).
- Teksty są po polsku. Żeby zmienić język albo długość, edytuj stałą `SYSTEM` w `plugins/recap/hooks/register.tsx`.
- Maksymalna długość recapu to 300 znaków (stała `LIMIT_RECAPU`).
- Wymaga wersji Claude Code z obsługą modów (pluginy z `hooks/register.tsx`).

## Wyłączenie

```
/plugin uninstall recap@claude-recap
```
