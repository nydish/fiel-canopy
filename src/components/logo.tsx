export function Logo() {
  return (
    <div className="inline-flex items-center gap-3 justify-center">
       <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-10 w-10 text-primary"
      >
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
        <path d="M14.8 8.8a3.5 3.5 0 1 0-4.6 0l2.3 2.3 2.3-2.3z"></path>
      </svg>
      <h1 className="text-4xl sm:text-5xl font-headline font-bold tracking-tight text-foreground">
        SheSays
      </h1>
    </div>
  );
}
