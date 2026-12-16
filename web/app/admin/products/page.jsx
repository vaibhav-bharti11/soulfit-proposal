import Link from 'next/link';
import { redirect } from 'next/navigation';
import AdminNav from '../../../components/AdminNav';
import { currentAdmin } from '../../../lib/auth';
import { listProducts, listOrders, listMessages } from '../../../lib/repo';
import { inr } from '../../../lib/products';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Products - Soulfit desk', robots: { index: false } };

export default async function AdminProductsPage() {
  const admin = await currentAdmin();
  if (!admin) redirect('/admin/login');

  const [products, orders, messages] = await Promise.all([listProducts(), listOrders(), listMessages()]);

  return (
    <main id="main" className="page">
      <div className="admin">
        <div className="admin-head">
          <div>
            <p className="micro" style={{ opacity: .55, marginBottom: 10 }}>SOULFIT · DESK</p>
            <h1>Products</h1>
          </div>
          <p className="micro" style={{ opacity: .55 }}>{products.length} ON THE SHELF</p>
        </div>
        <AdminNav active="products" orders={orders.length} messages={messages.length} />

        <div className="admin-list">
          {products.map((product) => (
            <div className="admin-list-row" key={product.slug}>
              <div>
                <h3><Link href={'/admin/products/' + product.slug}>{product.name}</Link></h3>
                <p className="micro">{product.local} · {product.kind} · {product.weight}</p>
              </div>
              <p className="micro">{inr(product.price)}</p>
              <p className="micro">{product.stock < 1 ? 'Sold out' : product.stock + ' in stock'}</p>
              <Link className="link-underline micro" href={'/admin/products/' + product.slug}>Edit</Link>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
