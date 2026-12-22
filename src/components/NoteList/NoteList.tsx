import { useMutation, useQueryClient } from "@tanstack/react-query";

import { deleteNote } from "../../services/noteService";
import type { Note } from "../../types/note";
import css from "./NoteList.module.css";

interface NoteListProps {
  notes: Note[];
  onEdit: (note: Note) => void;
}

export default function NoteList({
  notes,
  onEdit,
}: NoteListProps): React.JSX.Element {
  const queryClient = useQueryClient();

  const deleteMutation = useMutation<Note, Error, string>({
    mutationFn: (id: string): Promise<Note> => deleteNote(id),
    onSuccess: async (): Promise<void> => {
      await queryClient.invalidateQueries({ queryKey: ["notes"] });
    },
  });

  return (
    <ul className={css.list}>
      {notes.map((note: Note) => (
        <li className={css.listItem} key={note.id}>
          <h2 className={css.title}>{note.title}</h2>
          <p className={css.content}>{note.content}</p>
          <div className={css.footer}>
            <span className={css.tag}>{note.tag}</span>
            <div className={css.actions}>
              <button
                className={css.editButton}
                type="button"
                onClick={() => onEdit(note)}
              >
                Edit
              </button>
              <button
                className={css.button}
                type="button"
                disabled={deleteMutation.isPending}
                onClick={() => deleteMutation.mutate(note.id)}
              >
                Delete
              </button>
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}
