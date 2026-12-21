# NoteHub

**Демо:** https://05-notehub-livid-phi.vercel.app

Застосунок для нотаток: список з пагінацією, пошук із debounce, створення нотатки
через Formik-форму та видалення. Домашнє завдання №5 курсу «React та клієнтська
SPA-архітектура».

## Стек

- React 19 + TypeScript + Vite
- TanStack Query — завантаження, кеш, інвалідація після змін
- axios — HTTP-запити
- Formik + Yup — форма створення нотатки
- react-paginate — пагінація
- use-debounce — відкладений пошук
- CSS-модулі + modern-normalize

## Запуск

```bash
npm install
```

Створіть `.env` у корені (токен видається на
https://notehub-public.goit.study/api/docs — введіть свою пошту):

```
VITE_NOTEHUB_TOKEN=ваш_токен
```

```bash
npm run dev
```

## Що є

- `src/types/note.ts` — `Note`, `NoteTag`, `NewNote`
- `src/services/noteService.ts` — `fetchNotes`, `createNote`, `updateNote`, `deleteNote`
- `src/components/` — `App`, `NoteList`, `Modal`, `NoteForm`, `Pagination`,
  `SearchBox`, `Loader`, `ErrorMessage` (кожен у своїй папці з `.module.css`)

Бекенд: https://notehub-public.goit.study/api/docs

## Можливості

- список нотаток з пагінацією (12 на сторінку)
- пошук із debounce 500 мс
- створення нотатки у модальному вікні (Formik + Yup)
- **редагування нотатки** — кнопка Edit відкриває ту саму форму з заповненими
  полями, зберігає через `PATCH /notes/:id`
- видалення нотатки
