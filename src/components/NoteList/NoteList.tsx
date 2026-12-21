import type { Note } from "../../types/note";
import css from "./NoteList.module.css";

interface NoteListProps {
  notes: Note[];
  isDeleting?: boolean;
  onDelete: (id: string) => void;
  onEdit: (note: Note) => void;
}

export default function NoteList({
  notes,
  isDeleting = false,
  onDelete,
  onEdit,
}: NoteListProps): React.JSX.Element {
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
                disabled={isDeleting}
                onClick={() => onDelete(note.id)}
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
