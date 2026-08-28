export function Footer() {
  return (
    <footer className="mt-auto border-t border-border glass overflow-hidden">
      <div className="px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex flex-col items-center justify-center gap-5">
          <div className="relative group">
            <div className="absolute -inset-x-6 -inset-y-2 blur-2xl bg-amber-500/10 group-hover:bg-amber-500/20 transition-all duration-700 rounded-full" />
            <div className="relative flex items-center gap-2.5">
              <span className="relative font-black text-lg tracking-tight bg-gradient-to-r from-amber-400 via-yellow-500 to-amber-600 bg-[length:200%_auto] bg-clip-text text-transparent animate-gradient">
                Enox
              </span>
              <div className="h-4 w-px bg-amber-500/30" />
              <span className="text-xs text-muted-foreground/60">
                © {new Date().getFullYear()}
              </span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
