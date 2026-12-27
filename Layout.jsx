import TopBar from './TopBar';
import TopCoinsBar from './TopCoinsBar';
import BottomNav from './BottomNav';

export default function Layout({ children }) {
  return (
    <div className="layout">
      <div className="top-area">
        <TopCoinsBar />
        <TopBar />
      </div>
      <main className="content">{children}</main>
      <BottomNav />
    </div>
  );
}