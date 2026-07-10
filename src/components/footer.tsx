import Link from "next/link";

export function Footer() {
  return (
    <footer className="mt-auto border-t border-border glass">
      <div className="px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="text-xl font-black tracking-tighter text-primary">ENOX</span>
            <span className="text-xs text-muted-foreground">© {new Date().getFullYear()}</span>
          </div>
          <div className="flex items-center gap-6 text-sm text-muted-foreground">
            <Link href="/movies" className="hover:text-foreground transition-colors">Movies</Link>
            <Link href="/tv" className="hover:text-foreground transition-colors">TV Shows</Link>
            <Link href="/favorites" className="hover:text-foreground transition-colors">Favorites</Link>
            <Link href="/history" className="hover:text-foreground transition-colors">History</Link>
          </div>
          <p className="text-xs text-muted-foreground">
            Powered by TMDB • Made by{" "}
            <a
              href="https://yadqasim.dev"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-foreground transition-colors"
            >
              Yad Qasim
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
