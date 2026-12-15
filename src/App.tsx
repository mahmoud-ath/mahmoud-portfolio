import React, { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { Routes, Route, Navigate, Outlet, useParams, useNavigate, useLocation } from 'react-router';
import { Analytics } from '@vercel/analytics/react';
import { SpeedInsights } from '@vercel/speed-insights/react';
import Header from './components/layout/Header';
import Hero from './components/section/Hero';
import SideElements from './components/layout/SideElements';
import Skills from './components/section/Skills';
import Experience from './components/section/experience/ExperienceTabs';
import Projects from './components/section/Projects';
import Services from './components/section/Services';
import Blog from './components/section/Blog';
import Contact from './components/section/Contact';
import CustomCursor from './components/effect-animation/CustomCursor';
import Preloader from './components/effect-animation/Preloader';
import { DarkModeProvider } from './contexts/DarkModeContext';
import { AppDataProvider, useAppData, type AppData } from './lib/data/AppDataContext';
import { useSeo } from './lib/hooks/useSeo';
import { resolveSeo } from './lib/seo';

// Public route pages are imported eagerly so server rendering produces real
// page content (React.lazy suspends during renderToString). The admin bundle
// is still behind Suspense and is never prerendered.
import BlogPage from './components/section/blog/BlogPage';
import BlogDetail from './components/section/blog/BlogDetail';
import ProjectsPage from './components/section/projects/ProjectsPage';
import ProjectDetail from './components/section/projects/ProjectDetail';

const AdminPage = lazy(() => import('./components/admin/pages/AdminPage'));

const PageLoader = () => (
  <div className="flex items-center justify-center min-h-[60vh]">
    <div className="w-6 h-6 border-2 border-themeRed/30 border-t-themeRed rounded-full animate-spin" />
  </div>
);

// Renders only after hydration — keeps browser SDKs out of the server render
// while remaining identical on the server and first client render (both null).
const ClientOnly: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);
  return mounted ? <>{children}</> : null;
};

// Updates <title>, canonical, description, OG/Twitter tags and JSON-LD per route
// using the same resolver the server uses for the initial HTML.
const SeoManager: React.FC = () => {
  const location = useLocation();
  const { data } = useAppData();
  const isAdmin = location.pathname === '/admin' || location.pathname.startsWith('/admin/');
  const meta = useMemo(
    () => (isAdmin ? null : resolveSeo(location.pathname, data)),
    [isAdmin, location.pathname, data]
  );
  useSeo(meta);
  return null;
};

// Project detail route — keeps the existing prop-based component untouched
const ProjectDetailRoute: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  if (!slug) return <Navigate to="/projects" replace />;
  return (
    <ProjectDetail
      slug={slug}
      onBack={() => navigate('/projects')}
      onProjectSelect={(s) => navigate(`/projects/${s}`)}
    />
  );
};

// Blog detail route — keeps the existing prop-based component untouched
const BlogDetailRoute: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  if (!slug) return <Navigate to="/blog" replace />;
  return <BlogDetail slug={slug} onBack={() => navigate('/blog')} />;
};

// Home page — sections loaded synchronously for instant FCP
const HomePage: React.FC = () => (
  <>
    <Hero />
    <Skills />
    <Experience />
    <Projects />
    <Services />
    <Blog />
    <Contact />
  </>
);

// Layout for all public pages (header + side elements + routed content)
const PublicLayout: React.FC = () => (
  <>
    <Header />
    <SideElements />
    <main>
      <Outlet />
    </main>
  </>
);

const App: React.FC<{ initialData?: AppData }> = ({ initialData }) => {
  return (
    <AppDataProvider initialData={initialData}>
      <DarkModeProvider>
        <SeoManager />
        <div className="bg-themeLight min-h-screen font-sans text-themeDark selection:bg-themeRed/30 selection:text-themeDark dark:bg-themeDark dark:text-themeLight">
          <Preloader />
          <CustomCursor />

          <Routes>
            {/* Private admin — no header / side elements */}
            <Route path="/admin" element={<Suspense fallback={<PageLoader />}><AdminPage /></Suspense>} />

            {/* Public pages */}
            <Route element={<PublicLayout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/projects" element={<ProjectsPage />} />
              <Route path="/projects/:slug" element={<ProjectDetailRoute />} />
              <Route path="/blog" element={<BlogPage />} />
              <Route path="/blog/:slug" element={<BlogDetailRoute />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
          </Routes>

          {/* Loading overlay (simulated) */}
          <div className="fixed inset-0 bg-themeLight z-[100] pointer-events-none opacity-0 transition-opacity duration-1000 dark:bg-themeDark" id="loader">
            {/* Loader logic would go here if needed, but we'll keep it simple */}
          </div>

          {/* Vercel Analytics (client only) */}
          <ClientOnly>
            <Analytics />
            <SpeedInsights />
          </ClientOnly>
        </div>
      </DarkModeProvider>
    </AppDataProvider>
  );
};

export default App;