import MarkupMaestroClient from '@/components/markup-maestro-client';
import { BookMarked } from 'lucide-react';

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen bg-background">
      <header className="sticky top-0 z-10 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-16 items-center">
          <BookMarked className="h-6 w-6 mr-2" style={{ color: 'hsl(var(--primary))' }} />
          <h1 className="text-2xl font-bold text-foreground font-headline">Markup Maestro</h1>
        </div>
      </header>
      <main className="flex-1 container py-8">
        <MarkupMaestroClient />
      </main>
      <footer className="container py-4 text-center text-muted-foreground text-sm">
        <p>Powered by Next.js and GenAI. &copy; {new Date().getFullYear()} Markup Maestro.</p>
      </footer>
    </div>
  );
}
