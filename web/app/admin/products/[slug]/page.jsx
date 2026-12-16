import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import AdminNav from '../../../../components/AdminNav';
import ProductEditor from '../../../../components/ProductEditor';
import { currentAdmin } from '../../../../lib/auth';
import { getProduct, listOrders, listMessages } from '../../../../lib/repo';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }) {
  const { slug } = await params;
  return { title: 'Edit ' + slug + ' - Soulfit desk', robots: { index: false } };
}

export default async function AdminProductPage({ params }) {
  const admin = await currentAdmin();
  if (!admin) redirect('/admin/login');

  const { slug } = await params;
  const [product, orders, messages] = await Promise.all([getProduct(slug), listOrders(), listMessages()]);
  if (!product) notFound();

  return (
    <main id="main" className="page">
      <div className="admin">
        <div className="admin-head">
          <div>
            <p className="micro" style={{ opacity: .55, marginBottom: 10 }}>
              <Link href="/admin/products">PRODUCTS</Link> · {product.slug}
            </p>
            <h1>{product.name}</h1>
          </div>
          <p className="micro" style={{ opacity: .55 }}>
            <Link href={'/shop/' + product.slug}>VIEW ON SITE</Link>
          </p>
        </div>
        <AdminNav active="products" orders={orders.length} messages={messages.length} />
        <ProductEditor product={product} />
      </div>
    </main>
  );
}
