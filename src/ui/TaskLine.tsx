/** The one line that says what to do (S53): a coloured word for the kind, then how. Above every exercise and scene beat. */
export function TaskLine({ tone, kind, how }: { tone: string; kind: string; how: string }) {
  return (
    <p class="task">
      <span class={`task-kind task-${tone}`}>{kind}</span> <span>{how}</span>
    </p>
  );
}
