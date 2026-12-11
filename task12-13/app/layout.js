import Link from 'next/link';
import './style.css';

export const metadata = { title: 'Zen-Money · Next.js' };

export default function Layout({ children }) {
  return <html lang="ru"><body>
    <h1>Zen-Money</h1>
    <nav><Link href="/">Операции</Link><Link href="/add">Добавить операцию</Link></nav>
    <main>{children}</main>
  </body></html>;
}
