import { Outlet, type LoaderFunctionArgs } from 'react-router-dom';
import { Head, type RouteRecord } from 'vite-react-ssg';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import BackToTop from './components/BackToTop';
import ScrollToTop from './components/ScrollToTop';
import Home from './pages/Home';
import Skills from './pages/Skills';
import Blog from './pages/Blog';
import BlogDetail from './pages/BlogDetail';
import Salayverse from './pages/Salayverse';
import SalayverseSearch from './pages/SalayverseSearch';
import AppDetail from './pages/AppDetail';
import { AuthProvider } from './context/AuthContext';
import Login from './pages/Login';
import PrivateRoute from './components/PrivateRoutes';
import BlogEdit from './pages/BlogEdit';
import AdminDashboard from './pages/AdminDashboard';
import ErrorPage from './pages/Error404';
import Prompts from './pages/Prompts';
import PromptAdmin from './pages/PromptAdmin';
import PrivacyPolicy from './pages/PrivacyPolicy';
import TermsOfService from './pages/TermsOfService';
import BusinessCard from './pages/BusinessCard';
import { salayverseApps } from './data/salayverseApps';
import { fetchAllBlogs, fetchBlogBySlug, fetchPrompts, fetchRecentBlogs } from './lib/content';

function Layout() {
  return (
    <AuthProvider>
      <div className="min-h-screen bg-slate-950/70 overflow-x-clip">
        <Navbar />
        <Outlet />
        <ScrollToTop />
        <Footer />
        <BackToTop />
      </div>
    </AuthProvider>
  );
}

function SpaShell() {
  return (
    <Head>
      <meta name="robots" content="noindex" />
    </Head>
  );
}

const blogsLoader = async () => {
  try {
    return { blogs: await fetchAllBlogs() };
  } catch (error) {
    console.error('Error fetching blogs:', error);
    return { blogs: [] };
  }
};

const recentBlogsLoader = async () => {
  try {
    return { recentBlogs: await fetchRecentBlogs(3) };
  } catch (error) {
    console.error('Error fetching recent blogs:', error);
    return { recentBlogs: [] };
  }
};

const blogDetailLoader = async ({ params }: LoaderFunctionArgs) => {
  const slug = params.slug;
  if (!slug) return { blog: null };

  try {
    return { blog: await fetchBlogBySlug(slug) };
  } catch (error) {
    console.error(`Error fetching blog "${slug}":`, error);
    return { blog: null };
  }
};

const blogStaticPaths = async () => {
  try {
    const blogs = await fetchAllBlogs();
    return blogs.map((blog) => `/blog/${blog.slug}`);
  } catch (error) {
    console.error('Error fetching blog paths:', error);
    return [];
  }
};

const promptsLoader = async () => {
  try {
    return { prompts: await fetchPrompts() };
  } catch (error) {
    console.error('Error fetching prompts:', error);
    return { prompts: [] };
  }
};

export const routes: RouteRecord[] = [
  {
    path: '/',
    element: <Layout />,
    children: [
      { index: true, element: <Blog />, loader: blogsLoader },
      { path: 'portfolio', element: <Home />, loader: recentBlogsLoader },
      { path: 'p', element: <Home />, loader: recentBlogsLoader },
      { path: 'card', element: <BusinessCard /> },
      { path: 'business-card', element: <BusinessCard /> },
      { path: 'skills', element: <Skills /> },
      { path: 'blog', element: <Blog />, loader: blogsLoader },
      {
        path: 'blog/:slug',
        element: <BlogDetail />,
        loader: blogDetailLoader,
        getStaticPaths: blogStaticPaths,
      },
      { path: 'salayverse', element: <Salayverse /> },
      { path: 'salayverse/search', element: <SalayverseSearch /> },
      {
        path: 'salayverse/app/:id',
        element: <AppDetail />,
        getStaticPaths: () => salayverseApps.map((app) => `/salayverse/app/${app.id}`),
      },
      { path: 'login', element: <Login /> },
      { path: 'prompts', element: <Prompts />, loader: promptsLoader },
      { path: 'prompts/admin', element: <PrivateRoute><PromptAdmin /></PrivateRoute> },
      { path: 'admin', element: <PrivateRoute><AdminDashboard /></PrivateRoute> },
      { path: 'add', element: <PrivateRoute><BlogEdit /></PrivateRoute> },
      { path: 'edit/:slug', element: <PrivateRoute><BlogEdit /></PrivateRoute> },
      { path: 'privacy', element: <PrivacyPolicy /> },
      { path: 'privacy-policy', element: <PrivacyPolicy /> },
      { path: 'terms', element: <TermsOfService /> },
      { path: '*', element: <ErrorPage /> },
    ],
  },
  { path: '/__spa', element: <SpaShell /> },
];

export default routes;
