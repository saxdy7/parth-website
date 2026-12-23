/** Text whose letters roll up one after the other when the link or button around it (class "rolls") is pointed at. */
export function Roll({ children }: { children: string }) {
  return (
    <>
      <span className="sr-only">{children}</span>
      <span aria-hidden="true" className="roll">
        {[...children].map((letter, index) => (
          <span key={index} data-letter={letter === " " ? "\u00a0" : letter} style={{ "--i": index } as React.CSSProperties}>
            {letter === " " ? "\u00a0" : letter}
          </span>
        ))}
      </span>
    </>
  );
}
