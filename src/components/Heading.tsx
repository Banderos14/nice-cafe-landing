/** A two-line heading: a soft italic line, then a heavy upright one. */
export function Heading({ lines }: { lines: string[] }) {
  return (
    <h2 className="heading">
      <span>{lines[0]}</span> <b>{lines[1]}</b>
    </h2>
  );
}
