export function SkipLink({ targetId }: { targetId: string }) {
  return (
    <a
      href={`#${targetId}`}
      className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-toast focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white focus:shadow-pop focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 dark:focus:text-ink-950"
    >
      Skip to main content
    </a>
  );
}
