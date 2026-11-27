import Navbar from '../landingnew/Navbar/Navbar';
import Sidebar from '../../components/navs/Sidebar';

export default function SidebarLayout({ children }) {
  return (
    <div className="app-container">
      <Navbar showDocs />
      <section className="category-wrapper">
        <aside className="sidebar-rail" aria-label="Component navigation">
          <Sidebar />
        </aside>

        <main id="main-content" className="docs-main" tabIndex={-1}>
          {children}
        </main>
      </section>
    </div>
  );
}
