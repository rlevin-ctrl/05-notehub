import { useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useDebouncedCallback } from "use-debounce";

import ErrorMessage from "../ErrorMessage/ErrorMessage";
import Loader from "../Loader/Loader";
import Modal from "../Modal/Modal";
import NoteForm from "../NoteForm/NoteForm";
import NoteList from "../NoteList/NoteList";
import Pagination from "../Pagination/Pagination";
import SearchBox from "../SearchBox/SearchBox";
import { fetchNotes } from "../../services/noteService";
import type { Note } from "../../types/note";
import css from "./App.module.css";

const PER_PAGE = 12;

export default function App(): React.JSX.Element {
  const [page, setPage] = useState<number>(1);
  const [search, setSearch] = useState<string>("");
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [editingNote, setEditingNote] = useState<Note | null>(null);

  const handleSearch = useDebouncedCallback((value: string): void => {
    setSearch(value.trim());
    setPage(1);
  }, 500);

  const { data, isLoading, isError } = useQuery({
    queryKey: ["notes", page, search],
    queryFn: () => fetchNotes({ page, perPage: PER_PAGE, search }),
    placeholderData: keepPreviousData,
  });

  const notes: Note[] = data?.notes ?? [];
  const totalPages: number = data?.totalPages ?? 0;

  return (
    <div className={css.app}>
      <header className={css.toolbar}>
        <SearchBox onChange={handleSearch} />
        {totalPages > 1 && (
          <Pagination
            pageCount={totalPages}
            currentPage={page}
            onPageChange={setPage}
          />
        )}
        <button
          className={css.button}
          type="button"
          onClick={() => {
            setEditingNote(null);
            setIsModalOpen(true);
          }}
        >
          Create note +
        </button>
      </header>

      {isLoading && <Loader />}
      {isError && <ErrorMessage message="Could not load notes." />}
      {!isLoading && !isError && notes.length === 0 && (
        <ErrorMessage message="No notes found for your request." />
      )}

      {notes.length > 0 && (
        <NoteList
          notes={notes}
          onEdit={(note: Note) => {
            setEditingNote(note);
            setIsModalOpen(true);
          }}
        />
      )}

      {isModalOpen && (
        <Modal
          onClose={() => {
            setIsModalOpen(false);
            setEditingNote(null);
          }}
        >
          <NoteForm
            initialNote={editingNote ?? undefined}
            onClose={() => {
              setIsModalOpen(false);
              setEditingNote(null);
            }}
          />
        </Modal>
      )}
    </div>
  );
}
