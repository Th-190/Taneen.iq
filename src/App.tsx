import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { AuthProvider } from './contexts/AuthContext';
import { LocaleRouterProvider, useRouter } from './contexts/LocaleContext';
import { AboutPage } from './pages/AboutPage';
import { AdminPage } from './pages/AdminPage';
import { ArticleDetailPage } from './pages/ArticleDetailPage';
import { ArticlesPage } from './pages/ArticlesPage';
import { BeeProductsPage } from './pages/BeeProductsPage';
import { BeeWorldPage } from './pages/BeeWorldPage';
import { ContactPage } from './pages/ContactPage';
import { HomePage } from './pages/HomePage';
import { IraqiHoneyPage } from './pages/IraqiHoneyPage';
import { KnowledgePage } from './pages/KnowledgePage';
import { LibraryPage } from './pages/LibraryPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { PollinationPage } from './pages/PollinationPage';
import { PrivacyPage } from './pages/PrivacyPage';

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
      <main className="flex-1">{renderPage()}</main>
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
