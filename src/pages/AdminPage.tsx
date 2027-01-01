import { useState } from 'react';
import { LogOut, Shield } from 'lucide-react';
import { SeoHead } from '../components/SeoHead';
import { useAuth } from '../contexts/AuthContext';
import { useRouter } from '../contexts/LocaleContext';
import { ArticlesAdminTab } from './admin/ArticlesAdminTab';
import { CategoriesAdminTab, SourcesAdminTab } from './admin/CategoriesSourcesTabs';
import { EncyclopediaAdminTab } from './admin/EncyclopediaAdminTab';
import { ProductsAdminTab } from './admin/ProductsAdminTab';
import {
  HomeSettingsTab,
  MediaAdminTab,
  MessagesAdminTab,
} from './admin/MediaHomeMessagesTabs';

type AdminTab =
  | 'encyclopedia'
  | 'articles'
  | 'products'
  | 'categories'
  | 'sources'
  | 'media'
  | 'home'
  | 'messages';

export function AdminPage() {
  const {
    user,
    authReady,
    isAdmin,
    adminChecked,
    adminCheckError,
    retryAdminCheck,
    signInWithGoogle,
    logOut,
  } = useAuth();
  const { navigate } = useRouter();
  const [tab, setTab] = useState<AdminTab>('articles');
  const [authError, setAuthError] = useState('');

  if (!authReady || !adminChecked) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center text-sm text-[#525252]">
        Verifying access...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-[65vh] bg-[#FAF9F6] flex items-center justify-center px-6 py-20">
        <SeoHead title="Admin Sign In – TANEEN" description="Restricted TANEEN Admin Dashboard" />
        <div className="max-w-md w-full bg-white border border-[#E5E5E0] p-8 space-y-6">
          <div className="flex items-center gap-3">
            <Shield size={22} className="text-[#1D1D1D]" />
            <h1 className="text-xl font-bold text-[#1D1D1D]">TANEEN Admin Portal</h1>
          </div>
          <p className="text-sm text-[#525252] leading-relaxed">
            This management dashboard is strictly restricted to verified TANEEN administrators via Google Authentication.
          </p>
          {authError && (
            <p className="text-xs text-red-700 bg-red-50 border border-red-200 p-3">{authError}</p>
          )}
          <button
            type="button"
            onClick={async () => {
              try {
                setAuthError('');
                await signInWithGoogle();
              } catch (err) {
                setAuthError(err instanceof Error ? err.message : 'Sign-in failed');
              }
            }}
            className="w-full py-3 bg-[#FCBD00] text-[#1D1D1D] text-sm font-bold hover:bg-[#E5AC00] transition-colors"
          >
            Sign in with Google
          </button>
          <button
            type="button"
            onClick={() => navigate('')}
            className="w-full py-2.5 border border-[#E5E5E0] text-xs font-semibold text-[#525252] hover:text-[#1D1D1D]"
          >
            Return to public website
          </button>
        </div>
      </div>
    );
  }

  if (adminCheckError && !isAdmin) {
    return (
      <div className="min-h-[65vh] bg-[#FAF9F6] flex items-center justify-center px-6 py-20">
        <SeoHead title="Admin Verification – TANEEN" description="Restricted TANEEN Admin Dashboard" />
        <div className="max-w-md w-full bg-white border border-[#E5E5E0] p-8 space-y-5">
          <h1 className="text-xl font-bold text-[#1D1D1D]">Connection Error</h1>
          <p className="text-sm text-[#525252] leading-relaxed">{adminCheckError}</p>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => void retryAdminCheck()}
              className="px-4 py-2 bg-[#FCBD00] text-[#1D1D1D] text-xs font-bold hover:bg-[#E5AC00]"
            >
              Retry Verification
            </button>
            <button
              type="button"
              onClick={() => void logOut()}
              className="px-4 py-2 bg-[#1D1D1D] text-white text-xs font-semibold"
            >
              Sign Out
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-[65vh] bg-[#FAF9F6] flex items-center justify-center px-6 py-20">
        <div className="max-w-md w-full bg-white border border-[#E5E5E0] p-8 space-y-5">
          <h1 className="text-xl font-bold text-[#1D1D1D]">Access Denied</h1>
          <p className="text-sm text-[#525252] leading-relaxed">
            The signed-in account ({user.email}) is not registered as a TANEEN administrator.
          </p>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => void logOut()}
              className="px-4 py-2 bg-[#1D1D1D] text-white text-xs font-semibold"
            >
              Sign Out
            </button>
            <button
              type="button"
              onClick={() => navigate('')}
              className="px-4 py-2 border border-[#E5E5E0] text-xs font-semibold"
            >
              Home
            </button>
          </div>
        </div>
      </div>
    );
  }

  const tabs: { key: AdminTab; label: string }[] = [
    { key: 'encyclopedia', label: 'Encyclopedia' },
    { key: 'articles', label: 'Articles & Translations' },
    { key: 'products', label: 'Bee Products' },
    { key: 'categories', label: 'Categories' },
    { key: 'sources', label: 'Scientific Sources' },
    { key: 'media', label: 'Media Library' },
    { key: 'home', label: 'Home Page Settings' },
    { key: 'messages', label: 'Contact Inbox' },
  ];

  return (
    <div className="bg-white min-h-[80vh] py-10">
      <SeoHead title="Admin Dashboard – TANEEN" description="TANEEN Content Management" />
      <div className="max-w-[1380px] mx-auto px-6 lg:px-8 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5E5E0] pb-6">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-[#1D1D1D]">
              TANEEN Admin Dashboard
            </h1>
            <p className="text-xs text-[#525252] mt-1">Signed in as {user.email}</p>
          </div>
          <button
            type="button"
            onClick={() => void logOut()}
            className="inline-flex items-center gap-2 px-4 py-2 border border-[#E5E5E0] text-xs font-semibold text-[#1D1D1D] hover:bg-[#FAF9F6]"
          >
            <LogOut size={14} /> Sign Out
          </button>
        </div>

        <nav className="flex flex-wrap gap-2 border-b border-[#E5E5E0] pb-4">
          {tabs.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setTab(item.key)}
              className={`px-4 py-2 text-xs font-bold border transition-colors whitespace-nowrap shrink-0 ${
                tab === item.key
                  ? 'bg-[#1D1D1D] text-white border-[#1D1D1D]'
                  : 'bg-white text-[#525252] border-[#E5E5E0] hover:text-[#1D1D1D]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div>
          {tab === 'encyclopedia' && <EncyclopediaAdminTab />}
          {tab === 'articles' && <ArticlesAdminTab />}
          {tab === 'products' && <ProductsAdminTab />}
          {tab === 'categories' && <CategoriesAdminTab />}
          {tab === 'sources' && <SourcesAdminTab />}
          {tab === 'media' && <MediaAdminTab />}
          {tab === 'home' && <HomeSettingsTab />}
          {tab === 'messages' && <MessagesAdminTab />}
        </div>
      </div>
    </div>
  );
}
