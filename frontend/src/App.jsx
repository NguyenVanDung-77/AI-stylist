import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { WeatherProvider, useWeather } from './context/WeatherContext';
import { I18nProvider } from './i18n/I18nContext';
import Navbar from './components/Navbar';
import FloatingAddButton from './components/FloatingAddButton';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Wardrobe from './pages/Wardrobe';
import Onboarding from './pages/Onboarding';
import Profile from './pages/Profile';
import Landing from './pages/Landing';
import Recommendation from './pages/Recommendation';
import ColorHarmony from './pages/ColorHarmony';
import WardrobeCleanup from './pages/WardrobeCleanup';
import AdminDashboard from './pages/AdminDashboard';
import AddItem from './pages/AddItem';
import OutfitHistory from './pages/OutfitHistory';
import VirtualTryOn from './pages/VirtualTryOn';
import OutfitPlanner from './pages/OutfitPlanner';
import PackingList from './pages/PackingList';
import WearHistory from './pages/WearHistory';
import Wishlist from './pages/Wishlist';
import Lookbook from './pages/Lookbook';
import WardrobeReport from './pages/WardrobeReport';
import Insight from './pages/Insight';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="p-10 text-red-600">
          <h1 className="text-2xl font-bold mb-4">Interface crashed</h1>
          <pre className="bg-red-50 p-4 rounded overflow-auto">{this.state.error.toString()}</pre>
        </div>
      );
    }
    return this.props.children;
  }
}

function AppShell() {
  const { weatherTheme } = useWeather();
  const { user } = useAuth();

  return (
    <Router>
      <div className={`app-shell weather-${weatherTheme} font-sans`}>
        <Navbar />
        <FloatingAddButton />
        <main className={user ? 'min-h-screen pt-16 lg:pl-64 lg:pt-0' : ''}>
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/login" element={<Login />} />
            <Route path="/onboarding" element={<Onboarding />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/wardrobe" element={<Wardrobe />} />
            <Route path="/add-item" element={<AddItem />} />
            <Route path="/recommendation" element={<Recommendation />} />
            <Route path="/outfit-plans" element={<OutfitPlanner />} />
            <Route path="/packing-list" element={<PackingList />} />
            <Route path="/wear-history" element={<WearHistory />} />
            <Route path="/wishlist" element={<Wishlist />} />
            <Route path="/lookbook" element={<Lookbook />} />
            <Route path="/wardrobe-report" element={<WardrobeReport />} />
            <Route path="/insights" element={<Insight />} />
            <Route path="/outfit-history" element={<OutfitHistory />} />
            <Route path="/try-on" element={<VirtualTryOn />} />
            <Route path="/color-harmony" element={<ColorHarmony />} />
            <Route path="/cleanup" element={<WardrobeCleanup />} />
            <Route path="/admin" element={<AdminDashboard />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <I18nProvider>
        <AuthProvider>
          <WeatherProvider>
            <AppShell />
          </WeatherProvider>
        </AuthProvider>
      </I18nProvider>
    </ErrorBoundary>
  );
}

export default App;
