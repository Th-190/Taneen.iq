import { lazy, Suspense } from 'react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { AuthProvider } from './contexts/AuthContext';
import { LocaleRouterProvider, useRouter } from './contexts/LocaleContext';
import { HomePage } from './pages/HomePage';
import { NotFoundPage } from './pages/NotFoundPage';

const AdminPage = lazy(() =>
  import('./pages/AdminPage').then((module) => ({ default: module.AdminPage }))
);
const BeeWorldPage = lazy(() =>
  import('./pages/BeeWorldPage').then((module) => ({ default: module.BeeWorldPage }))
);
const BeeProductsPage = lazy(() =>
  import('./pages/BeeProductsPage').then((module) => ({ default: module.BeeProductsPage }))
);
const IraqiHoneyPage = lazy(() =>
  import('./pages/IraqiHoneyPage').then((module) => ({ default: module.IraqiHoneyPage }))
);
const PollinationPage = lazy(() =>
  import('./pages/PollinationPage').then((module) => ({ default: module.PollinationPage }))
);
const KnowledgePage = lazy(() =>
  import('./pages/KnowledgePage').then((module) => ({ default: module.KnowledgePage }))
);
const LibraryPage = lazy(() =>
  import('./pages/LibraryPage').then((module) => ({ default: module.LibraryPage }))
);
const ArticlesPage = lazy(() =>
  import('./pages/ArticlesPage').then((module) => ({ default: module.ArticlesPage }))
);
const ArticleDetailPage = lazy(() =>
  import('./pages/ArticleDetailPage').then((module) => ({ default: module.ArticleDetailPage }))
);
const AboutPage = lazy(() =>
  import('./pages/AboutPage').then((module) => ({ default: module.AboutPage }))
);
const ContactPage = lazy(() =>
  import('./pages/ContactPage').then((module) => ({ default: module.ContactPage }))
);
const PrivacyPage = lazy(() =>
  import('./pages/PrivacyPage').then((module) => ({ default: module.PrivacyPage }))
);

const routeFallback = (
  <div
    className="min-h-[60vh] flex items-center justify-center text-sm text-[#525252]"
    role="status"
    aria-live="polite"
  >
    Loading...
  </div>
);

function AppShell() {
  const { route } = useRouter();

  const renderPage = () => {
    switch (route) {
      case 'home':
        return <HomePage />;
      case 'bee-world':
        return <BeeWorldPage />;
      case 'bee-products':
        return <BeeProductsPage />;
      case 'iraqi-honey':
        return <IraqiHoneyPage />;
      case 'pollination':
        return <PollinationPage />;
      case 'knowledge':
        return <KnowledgePage />;
      case 'library':
        return <LibraryPage />;
      case 'articles':
        return <ArticlesPage />;
      case 'article-detail':
        return <ArticleDetailPage />;
      case 'about':
        return <AboutPage />;
      case 'contact':
        return <ContactPage />;
      case 'privacy':
        return <PrivacyPage />;
      case 'admin':
        return <AdminPage />;
      default:
        return <NotFoundPage />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#1D1D1D]">
      <Header />
      <main className="flex-1">
        <Suspense fallback={routeFallback}>{renderPage()}</Suspense>
      </main>
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <LocaleRouterProvider>
          <AppShell />
        </LocaleRouterProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}
