import Link from 'next/link';
import { ArrowLeft, ChevronRight, Home } from 'lucide-react';

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface PageNavProps {
  backHref?: string;
  backLabel?: string;
  items: BreadcrumbItem[];
}

export function PageNav({
  backHref = '/',
  backLabel = 'Back to Home',
  items
}: PageNavProps) {
  return (
    <nav className="page-nav-bar" aria-label="Breadcrumb navigation">
      <Link href={backHref} className="page-back-btn btn-liquid">
        <ArrowLeft size={14} />
        <span>{backLabel}</span>
      </Link>

      <ol className="breadcrumb-trail">
        <li className="breadcrumb-item">
          <Link href="/" className="breadcrumb-link">
            <Home size={13} />
            <span>Home</span>
          </Link>
        </li>
        {items.map((item, idx) => {
          const isLast = idx === items.length - 1;
          return (
            <li key={`${item.label}-${idx}`} className="breadcrumb-item">
              <ChevronRight size={13} className="breadcrumb-sep" aria-hidden="true" />
              {item.href && !isLast ? (
                <Link href={item.href} className="breadcrumb-link">
                  {item.label}
                </Link>
              ) : (
                <span className="breadcrumb-current" aria-current="page">
                  {item.label}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
