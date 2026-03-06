import { Link, useLocation } from 'react-router-dom';

interface LayoutProps {
  children: React.ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  const loc = useLocation();
  return (
    <div className="min-h-screen bg-black text-zinc-100 font-sans antialiased">
      <header className="border-b border-zinc-800 bg-zinc-900/95 backdrop-blur-sm px-6 py-4 flex items-center justify-between sticky top-0 z-10">
        <Link to="/" className="text-xl font-bold text-zinc-100 hover:text-blue-400 transition-colors no-underline tracking-tight">
          Tiny Inventory
        </Link>
        <nav className="flex gap-1">
          <Link
            to="/"
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              loc.pathname === '/' ? 'bg-blue-500/20 text-blue-400' : 'text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800/80'
            }`}
          >
            Stores
          </Link>
          <Link
            to="/products"
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              loc.pathname.startsWith('/products') ? 'bg-blue-500/20 text-blue-400' : 'text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800/80'
            }`}
          >
            Products
          </Link>
        </nav>
      </header>
      <main className="max-w-4xl mx-auto px-6 py-8">{children}</main>
    </div>
  );
}
