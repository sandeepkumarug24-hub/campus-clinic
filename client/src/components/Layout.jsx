import Sidebar from './Sidebar';
import TopBar from './TopBar';

export default function Layout({ children, title, subtitle }) {
  return (
    <div className="app-shell">
      <Sidebar />
      <div className="page-wrapper">
        <TopBar title={title} subtitle={subtitle} />
        <div className="page-content page-enter">
          {children}
        </div>
      </div>
    </div>
  );
}
