import Link from "next/link";
import Image from "next/image";

export function Footer() {
  return (
    <footer className="mt-auto border-t border-border glass">
      <div className="px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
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
          <div className="flex items-center gap-3">
            <span className="text-xs text-muted-foreground">Powered by TMDB</span>
            <span className="h-4 w-px bg-border" />
            <a
              href="https://yadqasim.dev"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2.5 rounded-full border border-border bg-card/50 px-3 py-1.5 transition-all hover:border-primary/40 hover:bg-primary/5 group"
            >
              <Image
                src="/icon.svg"
                alt="Yad Qasim"
                width={28}
                height={28}
                className="h-7 w-7 rounded-full ring-2 ring-border group-hover:ring-primary/40 transition-all"
              />
              <span className="text-sm font-bold text-foreground group-hover:text-primary transition-colors">
                yadqasim.dev
              </span>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
