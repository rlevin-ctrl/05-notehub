import { useState } from "react";

import css from "./SearchBox.module.css";

interface SearchBoxProps {
  onChange: (value: string) => void;
}

export default function SearchBox({
  onChange,
}: SearchBoxProps): React.JSX.Element {
  const [value, setValue] = useState<string>("");

  return (
    <input
      className={css.input}
      type="text"
      placeholder="Search notes"
      value={value}
      onChange={(event: React.ChangeEvent<HTMLInputElement>) => {
        setValue(event.target.value);
        onChange(event.target.value);
      }}
    />
  );
}
