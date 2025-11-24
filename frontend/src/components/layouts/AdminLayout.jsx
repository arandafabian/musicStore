import { Outlet } from 'react-router-dom';
import { Header } from '../Header';

export function AdminLayout() {
  return (
    <div className="app">
      <Header onCartClick={() => {}} cartItemCount={0} />
      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}
