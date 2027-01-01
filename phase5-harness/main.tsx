import { createRoot } from 'react-dom/client';
import '../src/index.css';
import App from '../src/App';
import * as mockAuth from './mocks/mockAuth';
import * as mockStore from './mocks/mockFirestore';

const params = new URLSearchParams(window.location.search);
const authMode = params.get('auth') || 'none';
const seed = params.get('seed') || 'none';
const initialRoute = params.get('route') || '/';
window.history.replaceState({}, '', initialRoute);

mockStore.__resetFirestore();
mockAuth.__configureAuth(mockAuth.__makeMockUser(authMode as 'admin' | 'user' | 'none'));
mockStore.__configureFirestore({
  isAdmin: authMode === 'admin',
  signedIn: authMode !== 'none',
  failProductsReads: params.get('failProducts') === '1',
  delayProductsMs: Number(params.get('delayProducts') || 0),
});

function translation(ar: string, ku: string, en: string, suffix = '') {
  return {
    ar: {
      name: `${ar}${suffix}`,
      subtitle: `موجز ${ar}`,
      summary: `ملخص تعليمي عن ${ar}${suffix}.`,
      sections: [
        { heading: `التكوين${suffix}`, body: `محتوى علمي حول ${ar}.` },
        { heading: `دور النحل${suffix}`, body: `كيف ينتج النحل ${ar}.` },
        { heading: `المصادر والمراجع${suffix}`, body: 'مراجع علمية محفوظة الإسناد.' },
      ],
      scientificNote: `ملاحظة سلامة ${ar}${suffix}: معلومات علمية عامة دون ادعاءات علاجية.`,
    },
    ku: {
      name: `${ku}${suffix}`,
      subtitle: `کورتەی ${ku}`,
      summary: `پوختەیەکی فێرکاری دەربارەی ${ku}${suffix}.`,
      sections: [
        { heading: `پێکهاتە${suffix}`, body: `ناوەڕۆکی زانستی دەربارەی ${ku}.` },
        { heading: `ڕۆڵی هەنگ${suffix}`, body: `چۆنیەتی بەرهەمهێنانی ${ku}.` },
        { heading: `سەرچاوە و ژێدەرەکان${suffix}`, body: 'سەرچاوەی زانستی پارێزراو.' },
      ],
      scientificNote: `تێبینی سەلامەتی ${ku}${suffix}: زانیاری گشتی بەبێ بانگەشەی چارەسەر.`,
    },
    en: {
      name: `${en}${suffix}`,
      subtitle: `Overview of ${en}`,
      summary: `Educational summary about ${en}${suffix}.`,
      sections: [
        { heading: `Composition${suffix}`, body: `Scientific content about ${en}.` },
        { heading: `Hive role${suffix}`, body: `How bees produce ${en}.` },
        { heading: `References & sources${suffix}`, body: 'Preserved scientific attribution.' },
      ],
      scientificNote: `Safety note for ${en}${suffix}: general educational information, no treatment claims.`,
    },
  };
}

function product(
  slug: string,
  order: number,
  coverImage: string,
  isPublished: boolean,
  tr: ReturnType<typeof translation>
) {
  return {
    slug,
    order,
    coverImage,
    isPublished,
    ...tr,
    updatedAt: mockStore.__timestamp(60),
  };
}

if (seed === 'media' || seed === 'suite') {
  mockStore.__seed('mediaAssets', 'img-flatlay', {
    name: 'Bee Products Flatlay',
    fileName: 'bee_products_editorial.jpg',
    storagePath: 'media/public/bee_products_editorial.jpg',
    url: '/src/assets/images/bee_products_editorial_1798400515527.jpg',
    altText: 'Editorial flatlay of bee products',
    contentType: 'image/jpeg',
    sizeBytes: 204800,
    width: 1600,
    height: 1200,
    visibility: 'public',
    uploadedByUid: 'admin-test-uid',
    createdAt: mockStore.__timestamp(3600),
    updatedAt: mockStore.__timestamp(3600),
  });
}

if (seed === 'suite') {
  mockStore.__seed(
    'products',
    'honey',
    product(
      'honey',
      1,
      '/src/assets/images/bee_products_editorial_1798400515527.jpg',
      true,
      translation('عسل معدل', 'هەنگوینی نوێکراوە', 'Honey Override', ' [CMS]')
    )
  );
  mockStore.__seed(
    'products',
    'beeswax',
    product(
      'beeswax',
      6,
      '',
      true,
      translation('شمع العسل', 'مۆمی هەنگ', 'Beeswax', '')
    )
  );
  mockStore.__seed(
    'products',
    'royal-jelly',
    product(
      'royal-jelly',
      2,
      '',
      false,
      translation('غذاء الملكات مسودة', 'خواردنی شاژن ڕەشنووس', 'Royal Jelly Draft', ' [DRAFT]')
    )
  );
  mockStore.__seed(
    'products',
    'secret-draft',
    product(
      'secret-draft',
      9,
      '',
      false,
      translation('مسودة سرية', 'ڕەشنووسی نهێنی', 'Secret Draft', '')
    )
  );
} else if (seed === 'draft') {
  mockStore.__seed(
    'products',
    'honey',
    product('honey', 1, '', false, translation('عسل مسودة', 'هەنگوینی ڕەشنووس', 'Honey Draft', ' [DRAFT]'))
  );
  mockStore.__seed(
    'products',
    'secret-draft',
    product('secret-draft', 9, '', false, translation('مسودة سرية', 'ڕەشنووسی نهێنی', 'Secret Draft', ''))
  );
} else if (seed === 'custom') {
  mockStore.__seed(
    'products',
    'beeswax',
    product('beeswax', 6, '', true, translation('شمع العسل', 'مۆمی هەنگ', 'Beeswax', ''))
  );
} else if (seed === 'invalid-extra') {
  mockStore.__seed('products', 'honey', {
    ...product('honey', 1, '', true, translation('عسل', 'هەنگوین', 'Honey', '')),
    price: 20,
  });
}

(window as any).__harness = {
  storeSnapshot: mockStore.__storeSnapshot,
  readLog: mockStore.__readLog,
  clearReadLog: mockStore.__clearReadLog,
  seedProduct: mockStore.__seed,
  auth: mockAuth,
  firestore: mockStore,
};

createRoot(document.getElementById('root')!).render(<App />);
