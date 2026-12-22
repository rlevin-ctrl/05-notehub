import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ErrorMessage, Field, Form, Formik } from "formik";
import * as Yup from "yup";

import { createNote, updateNote } from "../../services/noteService";
import {
  NOTE_TAGS,
  type NewNote,
  type Note,
  type NoteTag,
} from "../../types/note";
import css from "./NoteForm.module.css";

interface NoteFormProps {
  onClose: () => void;
  /** Якщо передано — форма редагує наявну нотатку. */
  initialNote?: Note;
}

const validationSchema = Yup.object({
  title: Yup.string()
    .trim()
    .min(3, "Title must be at least 3 characters")
    .max(50, "Title must be at most 50 characters")
    .required("Title is required"),
  content: Yup.string().max(500, "Content must be at most 500 characters"),
  tag: Yup.string()
    .oneOf(NOTE_TAGS, "Choose one of the suggested tags")
    .required("Tag is required"),
});

const emptyValues: NewNote = {
  title: "",
  content: "",
  tag: "Todo",
};

function toFormValues(note?: Note): NewNote {
  return note
    ? { title: note.title, content: note.content, tag: note.tag }
    : emptyValues;
}

export default function NoteForm({
  onClose,
  initialNote,
}: NoteFormProps): React.JSX.Element {
  const queryClient = useQueryClient();
  const isEditing = Boolean(initialNote);

  const mutation = useMutation<Note, Error, NewNote>({
    mutationFn: (payload: NewNote): Promise<Note> =>
      initialNote ? updateNote(initialNote.id, payload) : createNote(payload),
    onSuccess: async (): Promise<void> => {
      await queryClient.invalidateQueries({ queryKey: ["notes"] });
      onClose();
    },
  });

  return (
    <Formik<NewNote>
      initialValues={toFormValues(initialNote)}
      enableReinitialize
      validationSchema={validationSchema}
      onSubmit={(values: NewNote, { resetForm }): void => {
        mutation.mutate({
          title: values.title.trim(),
          content: values.content.trim(),
          tag: values.tag,
        });
        if (!isEditing) resetForm();
      }}
    >
      {({ isSubmitting }: { isSubmitting: boolean }): React.JSX.Element => (
        <Form className={css.form}>
          <div className={css.formGroup}>
            <label htmlFor="title">Title</label>
            <Field id="title" type="text" name="title" className={css.input} />
            <ErrorMessage name="title">
              {(message: string): React.JSX.Element => (
                <span {...{ name: "title" }} className={css.error}>
                  {message}
                </span>
              )}
            </ErrorMessage>
          </div>

          <div className={css.formGroup}>
            <label htmlFor="content">Content</label>
            <Field
              as="textarea"
              id="content"
              name="content"
              rows={8}
              className={css.textarea}
            />
            <ErrorMessage name="content">
              {(message: string): React.JSX.Element => (
                <span {...{ name: "content" }} className={css.error}>
                  {message}
                </span>
              )}
            </ErrorMessage>
          </div>

          <div className={css.formGroup}>
            <label htmlFor="tag">Tag</label>
            <Field as="select" id="tag" name="tag" className={css.select}>
              {NOTE_TAGS.map((tag: NoteTag) => (
                <option key={tag} value={tag}>
                  {tag}
                </option>
              ))}
            </Field>
            <ErrorMessage name="tag">
              {(message: string): React.JSX.Element => (
                <span {...{ name: "tag" }} className={css.error}>
                  {message}
                </span>
              )}
            </ErrorMessage>
          </div>

          {mutation.isError && (
            <p className={css.error}>Could not save the note. Try again.</p>
          )}

          <div className={css.actions}>
            <button
              type="button"
              className={css.cancelButton}
              onClick={onClose}
            >
              Cancel
            </button>
            <button
              type="submit"
              className={css.submitButton}
              disabled={isSubmitting || mutation.isPending}
            >
              {isEditing ? "Save note" : "Create note"}
            </button>
          </div>
        </Form>
      )}
    </Formik>
  );
}
