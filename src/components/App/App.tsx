import { useState } from "react";
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { useDebouncedCallback } from "use-debounce";

import ErrorMessage from "../ErrorMessage/ErrorMessage";
import Loader from "../Loader/Loader";
import Modal from "../Modal/Modal";
import NoteForm from "../NoteForm/NoteForm";
import NoteList from "../NoteList/NoteList";
import Pagination from "../Pagination/Pagination";
import SearchBox from "../SearchBox/SearchBox";
import {
  createNote,
  deleteNote,
  fetchNotes,
  updateNote,
} from "../../services/noteService";
import type { NewNote, Note } from "../../types/note";
import css from "./App.module.css";

const PER_PAGE = 12;

export default function App(): React.JSX.Element {
  const [page, setPage] = useState<number>(1);
  const [search, setSearch] = useState<string>("");
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [editingNote, setEditingNote] = useState<Note | null>(null);
  const queryClient = useQueryClient();

  const handleSearch = useDebouncedCallback((value: string): void => {
    setSearch(value.trim());
    setPage(1);
  }, 500);

  const { data, isLoading, isError, isFetching } = useQuery({
    queryKey: ["notes", page, search],
    queryFn: () => fetchNotes({ page, perPage: PER_PAGE, search }),
    placeholderData: keepPreviousData,
  });

  const notes: Note[] = data?.notes ?? [];
  const totalPages: number = data?.totalPages ?? 0;

  const createMutation = useMutation({
    mutationFn: (payload: NewNote) => createNote(payload),
    onSuccess: async () => {
      setIsModalOpen(false);
      await queryClient.invalidateQueries({ queryKey: ["notes"] });
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: NewNote }) =>
      updateNote(id, payload),
    onSuccess: async () => {
      setIsModalOpen(false);
      setEditingNote(null);
      await queryClient.invalidateQueries({ queryKey: ["notes"] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteNote(id),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["notes"] });
    },
  });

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
      {deleteMutation.isError && (
        <ErrorMessage message="Could not delete the note." />
      )}
      {!isLoading && !isError && notes.length === 0 && (
        <ErrorMessage message="No notes found for your request." />
      )}

      {notes.length > 0 && (
        <NoteList
          notes={notes}
          isDeleting={isFetching || deleteMutation.isPending}
          onDelete={(id: string) => deleteMutation.mutate(id)}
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
          {createMutation.isError && (
            <ErrorMessage message="Could not save the note. Please try again." />
          )}
          <NoteForm
            initialNote={editingNote ?? undefined}
            onCancel={() => {
              setIsModalOpen(false);
              setEditingNote(null);
            }}
            onSubmit={(values: NewNote) => {
              if (editingNote) {
                updateMutation.mutate({ id: editingNote.id, payload: values });
              } else {
                createMutation.mutate(values);
              }
            }}
          />
        </Modal>
      )}
    </div>
  );
}
