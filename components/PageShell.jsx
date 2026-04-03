export default function PageShell({ children, className = "" }) {
  return (
    <main
      className={`mx-auto flex w-full max-w-7xl flex-1 flex-col gap-8 px-4 py-10 md:px-6 lg:px-8 ${className}`.trim()}
    >
      {children}
    </main>
  );
}

