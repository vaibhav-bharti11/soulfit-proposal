import Link from 'next/link';
import AdminSignOut from './AdminSignOut';

const TABS = [
  ['orders', 'Orders', '/admin'],
  ['messages', 'Messages', '/admin/messages'],
  ['products', 'Products', '/admin/products'],
  ['offers', 'Offers', '/admin/offers'],
  ['content', 'Pages', '/admin/content'],
  ['media', 'Media', '/admin/media'],
  ['navigation', 'Navigation', '/admin/navigation'],
  ['faq', 'Questions', '/admin/faq'],
  ['journal', 'Journal', '/admin/journal'],
  ['seo', 'Search', '/admin/seo'],
  ['settings', 'Settings', '/admin/settings']
];

export default function AdminNav({ active, orders, messages }) {
  return (
    <div className="admin-tabs">
      {TABS.map(([id, label, href]) => (
        <Link key={id} className={'admin-tab' + (active === id ? ' is-active' : '')} href={href}>
          {label}
          {id === 'orders' ? <b>{orders}</b> : null}
          {id === 'messages' ? <b>{messages}</b> : null}
        </Link>
      ))}
      <span className="admin-tab-spacer" />
      <Link className="admin-tab" href="/">View site</Link>
      <AdminSignOut />
    </div>
  );
}
