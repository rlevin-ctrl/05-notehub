import css from "./Loader.module.css";

export default function Loader(): React.JSX.Element {
  return (
    <div className={css.wrapper}>
      <span className={css.spinner} />
      <p className={css.text}>Loading notes…</p>
    </div>
  );
}
