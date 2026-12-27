import { HashRouter, Routes, Route } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { LanguageProvider } from './context/LanguageContext';
import { AuthProvider } from './context/AuthContext';
import Layout from './components/Layout';
import CustomCursor from './components/CustomCursor';
import Home from './pages/Home';
import Markets from './pages/Markets';
import AIPage from './pages/AIPage';
import Alerts from './pages/Alerts';
import Settings from './pages/Settings';
import CoinDetail from './pages/CoinDetail';
import Auth from './pages/Auth';
import Calculator from './pages/Calculator';

export default function App() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <AuthProvider>
          <CustomCursor />
          <HashRouter>
            <Layout>
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/markets" element={<Markets />} />
                <Route path="/ai" element={<AIPage />} />
                <Route path="/alerts" element={<Alerts />} />
                <Route path="/settings" element={<Settings />} />
                <Route path="/coin/:symbol" element={<CoinDetail />} />
                <Route path="/auth" element={<Auth />} />
                <Route path="/calculator" element={<Calculator />} />
              </Routes>
            </Layout>
          </HashRouter>
        </AuthProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
}