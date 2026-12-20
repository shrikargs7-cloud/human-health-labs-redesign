import React, { useEffect, useState } from 'react';
import { HealthPackage, TestCategory } from './data/catalog';
import { BengaluruHub } from './data/clinicalExtras';
import { CartProvider, ConfirmedBooking } from './context/CartContext';
import { LanguageProvider } from './context/LanguageContext';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { HealthConcernsStrip } from './components/HealthConcernsStrip';
import { PackagesSection } from './components/PackagesSection';
import { CatalogExplorer } from './components/CatalogExplorer';
import { ScansSection } from './components/ScansSection';
import { PrescriptionBanner } from './components/PrescriptionBanner';
import { HowItWorksSection } from './components/HowItWorksSection';
import { QualityAndStatsBand } from './components/QualityAndStatsBand';
import { MedicalBoardSection } from './components/MedicalBoardSection';
import { HubDirectorySection } from './components/HubDirectorySection';
import { CorporateCampsSection } from './components/CorporateCampsSection';
import { TestimonialsSection } from './components/TestimonialsSection';
import { FaqAndContactSection } from './components/FaqAndContactSection';
import { Footer } from './components/Footer';
import { PackageDetailModal } from './components/PackageDetailModal';
import { PackageCompareModal } from './components/PackageCompareModal';
import { CheckupQuizModal } from './components/CheckupQuizModal';
import { AccreditationModal } from './components/AccreditationModal';
import { CorporateInquiryModal } from './components/CorporateInquiryModal';
import { CartBookingDrawer } from './components/CartBookingDrawer';
import { ReportTrackerModal } from './components/ReportTrackerModal';
import { PrescriptionModal } from './components/PrescriptionModal';
import { PolicyModal } from './components/PolicyModal';
import { FloatingActions } from './components/FloatingActions';
import { AiAssistantWidget } from './components/AiAssistantWidget';
import { PrintablePayload, PrintableSheet } from './components/PrintableSheet';
import { AdminDashboard } from './components/AdminDashboard';
import { PhlebotomistPortal } from './components/PhlebotomistPortal';
import { DoctorPortal } from './components/DoctorPortal';
import { AiActionLink } from './utils/careAiEngine';

type AppRoute = 'patient' | 'admin' | 'phlebo' | 'doctor';

function detectRouteFromLocation(): AppRoute {
  const path = window.location.pathname.replace(/\/+$/, '');
  const hash = window.location.hash;
  if (path.endsWith('/admin') || hash === '#admin') return 'admin';
  if (path.endsWith('/phlebo') || hash === '#phlebo') return 'phlebo';
  if (path.endsWith('/doctor') || hash === '#doctor') return 'doctor';
  return 'patient';
}

const AppContent: React.FC = () => {
  const [route, setRoute] = useState<AppRoute>(() => detectRouteFromLocation());
  const [referralCode, setReferralCode] = useState<string>(() => {
    try {
      return (new URLSearchParams(window.location.search).get('ref') || '').trim().toUpperCase();
    } catch {
      return '';
    }
  });
  const [activeCategory, setActiveCategory] = useState<TestCategory | 'All'>('All');
  const [catalogSearch, setCatalogSearch] = useState('');
  const [selectedPackage, setSelectedPackage] = useState<HealthPackage | null>(null);

  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [isCompareOpen, setIsCompareOpen] = useState(false);
  const [isQuizOpen, setIsQuizOpen] = useState(false);
  const [isAccreditationOpen, setIsAccreditationOpen] = useState(false);
  const [isCorporateOpen, setIsCorporateOpen] = useState(false);

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [cartServicePreset, setCartServicePreset] = useState<{
    serviceType: 'home' | 'lab';
    hub?: BengaluruHub;
  } | null>(null);

  const [isTrackerOpen, setIsTrackerOpen] = useState(false);
  const [trackerBookingId, setTrackerBookingId] = useState<string | undefined>(undefined);
  const [isRxOpen, setIsRxOpen] = useState(false);
  const [policyType, setPolicyType] = useState<'collection' | 'refund' | null>(null);

  const [isAiOpen, setIsAiOpen] = useState(false);
  const [aiExternalPrompt, setAiExternalPrompt] = useState<{ text: string; nonce: number } | null>(
    null
  );
  const [printablePayload, setPrintablePayload] = useState<PrintablePayload | null>(null);

  const anyModalOpen =
    Boolean(selectedPackage) ||
    isCompareOpen ||
    isQuizOpen ||
    isAccreditationOpen ||
    isCorporateOpen ||
    isCartOpen ||
    isTrackerOpen ||
    isRxOpen ||
    Boolean(policyType);

  useEffect(() => {
    const syncRoute = () => setRoute(detectRouteFromLocation());
    window.addEventListener('popstate', syncRoute);
    window.addEventListener('hashchange', syncRoute);
    const refParam = new URLSearchParams(window.location.search).get('ref');
    if (refParam && refParam.trim()) {
      setReferralCode(refParam.trim().toUpperCase());
    }
    return () => {
      window.removeEventListener('popstate', syncRoute);
      window.removeEventListener('hashchange', syncRoute);
    };
  }, []);

  useEffect(() => {
    document.body.classList.toggle('modal-open', anyModalOpen);
    return () => document.body.classList.remove('modal-open');
  }, [anyModalOpen]);

  const navigatePortal = (target: AppRoute) => {
    if (target === 'patient') {
      if (window.location.hash === '#admin' || window.location.hash === '#phlebo' || window.location.hash === '#doctor') {
        window.location.hash = '';
      } else {
        window.history.pushState({}, '', '/');
      }
    } else if (window.location.hostname.includes('github.io')) {
      window.location.hash = target;
    } else {
      window.history.pushState({}, '', `/${target}`);
    }
    setRoute(target);
    window.scrollTo({ top: 0 });
  };

  if (route === 'admin') {
    return <AdminDashboard onBackToSite={() => navigatePortal('patient')} />;
  }
  if (route === 'phlebo') {
    return <PhlebotomistPortal onBackToSite={() => navigatePortal('patient')} />;
  }
  if (route === 'doctor') {
    return <DoctorPortal onBackToSite={() => navigatePortal('patient')} />;
  }

  const scrollToCatalog = () => {
    const el = document.getElementById('catalog');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleSelectConcern = (category: TestCategory) => {
    if (category === 'Full Body' || category === 'Senior & Women') {
      const pkgEl = document.getElementById('packages');
      if (pkgEl) pkgEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    setActiveCategory(category);
    scrollToCatalog();
  };

  const handleHeroSearchToCatalog = (query: string) => {
    setActiveCategory('All');
    setCatalogSearch(query);
    scrollToCatalog();
  };

  const handleTrackSpecificBooking = (bookingId: string) => {
    setTrackerBookingId(bookingId);
    setIsTrackerOpen(true);
  };

  const handleToggleCompare = (id: string) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((item) => item !== id);
      if (prev.length >= 3) return [...prev.slice(1), id];
      return [...prev, id];
    });
  };

  const handleExplainWithAi = (question: string) => {
    setIsAiOpen(true);
    setAiExternalPrompt({ text: question, nonce: Date.now() });
  };

  const triggerPrint = (payload: PrintablePayload) => {
    setPrintablePayload(payload);
    setTimeout(() => {
      try {
        window.print();
      } catch {
        // Ignore headless print restrictions
      }
    }, 80);
  };

  const handlePrintInvoice = (booking: ConfirmedBooking) => {
    triggerPrint({ kind: 'invoice', booking });
  };

  const handleAiAction = (action: AiActionLink['action']) => {
    if (action === 'compare') setIsCompareOpen(true);
    if (action === 'quiz') setIsQuizOpen(true);
    if (action === 'rx') setIsRxOpen(true);
    if (action === 'cart') setIsCartOpen(true);
    if (action === 'tracker') setIsTrackerOpen(true);
    if (action === 'nabl') setIsAccreditationOpen(true);
  };

  return (
    <>
      <Header
        onOpenCart={() => {
          setCartServicePreset(null);
          setIsCartOpen(true);
        }}
        onOpenTracker={() => setIsTrackerOpen(true)}
        onOpenPrescription={() => setIsRxOpen(true)}
      />

      <main>
        <Hero
          onOpenPrescription={() => setIsRxOpen(true)}
          onOpenQuiz={() => setIsQuizOpen(true)}
          onSelectSearchCatalog={handleHeroSearchToCatalog}
        />

        <HealthConcernsStrip
          activeCategory={activeCategory}
          onSelectCategory={handleSelectConcern}
        />

        <PackagesSection
          onViewPackage={(pkg) => setSelectedPackage(pkg)}
          compareIds={compareIds}
          onToggleCompare={handleToggleCompare}
          onOpenCompare={() => setIsCompareOpen(true)}
          onOpenQuiz={() => setIsQuizOpen(true)}
        />

        <CatalogExplorer
          activeCategory={activeCategory}
          onChangeCategory={setActiveCategory}
          searchQuery={catalogSearch}
          onChangeSearchQuery={setCatalogSearch}
        />

        <ScansSection
          onBookCentreVisit={() => {
            setCartServicePreset({ serviceType: 'lab' });
            setIsCartOpen(true);
          }}
        />

        <PrescriptionBanner onOpenPrescription={() => setIsRxOpen(true)} />

        <HowItWorksSection />

        <QualityAndStatsBand onOpenAccreditation={() => setIsAccreditationOpen(true)} />

        <MedicalBoardSection onOpenAccreditation={() => setIsAccreditationOpen(true)} />

        <HubDirectorySection
          onSelectWalkInHub={(hub) => {
            setCartServicePreset({ serviceType: 'lab', hub });
            setIsCartOpen(true);
          }}
        />

        <CorporateCampsSection onOpenCorporateModal={() => setIsCorporateOpen(true)} />

        <TestimonialsSection />

        <FaqAndContactSection />
      </main>

      <Footer
        onOpenCart={() => {
          setCartServicePreset(null);
          setIsCartOpen(true);
        }}
        onOpenTracker={() => setIsTrackerOpen(true)}
        onOpenPrescription={() => setIsRxOpen(true)}
        onOpenPolicy={(type) => setPolicyType(type)}
        onOpenCompare={() => setIsCompareOpen(true)}
        onOpenQuiz={() => setIsQuizOpen(true)}
        onOpenAccreditation={() => setIsAccreditationOpen(true)}
        onOpenCorporate={() => setIsCorporateOpen(true)}
        onOpenAdmin={() => navigatePortal('admin')}
        onOpenPhlebo={() => navigatePortal('phlebo')}
        onOpenDoctor={() => navigatePortal('doctor')}
      />

      <PackageDetailModal
        pkg={selectedPackage}
        onClose={() => setSelectedPackage(null)}
        onBookNow={() => setIsCartOpen(true)}
      />

      <PackageCompareModal
        isOpen={isCompareOpen}
        selectedIds={compareIds}
        onChangeSelectedIds={setCompareIds}
        onClose={() => setIsCompareOpen(false)}
        onOpenCart={() => setIsCartOpen(true)}
      />

      <CheckupQuizModal
        isOpen={isQuizOpen}
        onClose={() => setIsQuizOpen(false)}
        onCompleteToCart={() => setIsCartOpen(true)}
      />

      <AccreditationModal
        isOpen={isAccreditationOpen}
        onClose={() => setIsAccreditationOpen(false)}
      />

      <CorporateInquiryModal
        isOpen={isCorporateOpen}
        onClose={() => setIsCorporateOpen(false)}
      />

      <CartBookingDrawer
        isOpen={isCartOpen}
        initialServiceMode={cartServicePreset}
        initialReferralCode={referralCode}
        onClose={() => setIsCartOpen(false)}
        onTrackBooking={handleTrackSpecificBooking}
        onPrintInvoice={handlePrintInvoice}
      />

      <ReportTrackerModal
        isOpen={isTrackerOpen}
        initialBookingId={trackerBookingId}
        onClose={() => setIsTrackerOpen(false)}
        onExplainWithAi={handleExplainWithAi}
        onPrintReport={triggerPrint}
      />

      <PrescriptionModal isOpen={isRxOpen} onClose={() => setIsRxOpen(false)} />

      <PolicyModal policyType={policyType} onClose={() => setPolicyType(null)} />

      <AiAssistantWidget
        isOpen={isAiOpen}
        onClose={() => setIsAiOpen(false)}
        externalPrompt={aiExternalPrompt}
        onTriggerAction={handleAiAction}
      />

      <FloatingActions
        isDrawerOpen={isCartOpen}
        onOpenCart={() => {
          setCartServicePreset(null);
          setIsCartOpen(true);
        }}
        compareCount={compareIds.length}
        onOpenCompare={() => setIsCompareOpen(true)}
        isAiOpen={isAiOpen}
        onToggleAi={() => setIsAiOpen((prev) => !prev)}
      />

      <PrintableSheet payload={printablePayload} />
    </>
  );
};

export const App: React.FC = () => {
  return (
    <LanguageProvider>
      <CartProvider>
        <AppContent />
      </CartProvider>
    </LanguageProvider>
  );
};

export default App;
