import { Outlet } from 'react-router-dom';
import { Header } from '../Header';

export function PublicLayout() {
  return (
    <div className="app">
      <Header onCartClick={() => {}} cartItemCount={0} />
      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}
