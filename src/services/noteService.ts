import axios from "axios";

import type { NewNote, Note, NoteTag } from "../types/note";

const BASE_URL = "https://notehub-public.goit.study/api";
const PER_PAGE = 12;

/** Відповідь бекенда на список нотаток. */
export interface FetchNotesResponse {
  notes: Note[];
  totalPages: number;
}

/** Параметри запиту списку нотаток. */
export interface FetchNotesParams {
  page: number;
  perPage?: number;
  search?: string;
  tag?: NoteTag;
}

const token = import.meta.env.VITE_NOTEHUB_TOKEN as string | undefined;

const http = axios.create({
  baseURL: BASE_URL,
  headers: token ? { Authorization: `Bearer ${token}` } : {},
});

/** Отримати сторінку нотаток з (необов'язковим) пошуком. */
export async function fetchNotes({
  page,
  perPage = PER_PAGE,
  search,
}: FetchNotesParams): Promise<FetchNotesResponse> {
  const params: Record<string, string | number> = { page, perPage };
  if (search) params.search = search;

  const { data } = await http.get<FetchNotesResponse>("/notes", { params });
  return data;
}

/** Створити нову нотатку. */
export async function createNote(payload: NewNote): Promise<Note> {
  const { data } = await http.post<Note>("/notes", payload);
  return data;
}

/** Оновити нотатку за id (усі поля необов'язкові). */
export async function updateNote(
  id: string,
  payload: Partial<NewNote>,
): Promise<Note> {
  const { data } = await http.patch<Note>(`/notes/${id}`, payload);
  return data;
}

/** Видалити нотатку за id. */
export async function deleteNote(id: string): Promise<Note> {
  const { data } = await http.delete<Note>(`/notes/${id}`);
  return data;
}
