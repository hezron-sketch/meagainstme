export function CornerBrackets() {
  return (
    <>
      <span className="absolute left-5 top-5 h-4 w-4 border-l-2 border-t-2 border-foreground/25" />
      <span className="absolute right-5 top-5 h-4 w-4 border-r-2 border-t-2 border-foreground/25" />
      <span className="absolute bottom-5 left-5 h-4 w-4 border-b-2 border-l-2 border-foreground/25" />
      <span className="absolute bottom-5 right-5 h-4 w-4 border-b-2 border-r-2 border-foreground/25" />
    </>
  );
}
