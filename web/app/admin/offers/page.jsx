import { redirect } from 'next/navigation';
import { currentAdmin } from '../../../lib/auth';
import { listOffers } from '../../../lib/offers';
import { listProducts, listOrders } from '../../../lib/repo';
import AdminNav from '../../../components/AdminNav';
import OffersEditor from '../../../components/OffersEditor';

export const dynamic = 'force-dynamic';

export default async function OffersPage() {
  const admin = await currentAdmin();
  if (!admin) redirect('/admin/login');
  const [offers, products, orders] = await Promise.all([listOffers(), listProducts(), listOrders()]);
  return (
    <main className="admin">
      <div className="admin-wrap">
        <header className="admin-head">
          <div>
            <p className="micro">SOULFIT · DESK</p>
            <h1>Offers</h1>
          </div>
          <p className="micro">COUPONS AND AUTOMATIC DISCOUNTS</p>
        </header>
        <AdminNav active="offers" orders={orders.length} messages={0} />
        <OffersEditor
          initialOffers={offers}
          products={products.map((product) => ({ id: product.id, name: product.name, price: product.price }))}
        />
      </div>
    </main>
  );
}
