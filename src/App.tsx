import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { Home } from './pages/Home';
import { Logements } from './pages/Logements';
import { LogementDetail } from './pages/LogementDetail';
import { Favoris } from './pages/Favoris';
import { Contact } from './pages/Contact';
import { mockLogements } from './types/logement';

type Page = 'accueil' | 'logements' | 'favoris' | 'contact' | 'detail';

export default function App() {
  const [currentPage, setCurrentPage] = useState<Page>('accueil');
  const [selectedLogementId, setSelectedLogementId] = useState<string | null>(null);
  const [favorites, setFavorites] = useState<string[]>(() => {
    const stored = localStorage.getItem('favorites');
    return stored ? JSON.parse(stored) : [];
  });

  useEffect(() => {
    localStorage.setItem('favorites', JSON.stringify(favorites));
  }, [favorites]);

  const toggleFavorite = (id: string) => {
    setFavorites((prev) => {
      if (prev.includes(id)) {
        return prev.filter((fav) => fav !== id);
      }
      return [...prev, id];
    });
  };

  const clearFavorites = () => {
    if (confirm('Êtes-vous sûr de vouloir supprimer tous vos favoris ?')) {
      setFavorites([]);
    }
  };

  const navigateTo = (page: Page) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const viewLogement = (id: string) => {
    setSelectedLogementId(id);
    setCurrentPage('detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const goBack = () => {
    setCurrentPage('logements');
    setSelectedLogementId(null);
  };

  const selectedLogement = mockLogements.find((l) => l.id === selectedLogementId);
  const favoriteLogements = mockLogements.filter((l) => favorites.includes(l.id));
  const similarLogements = selectedLogement
    ? mockLogements
        .filter((l) => l.id !== selectedLogement.id && l.type === selectedLogement.type)
        .slice(0, 3)
    : [];

  return (
    <div className="min-h-screen bg-white">
      <Header currentPage={currentPage} onNavigate={navigateTo} />

      <AnimatePresence mode="wait">
        <motion.div
          key={currentPage}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.3 }}
        >
          {currentPage === 'accueil' && (
            <Home
              logements={mockLogements}
              favorites={favorites}
              onToggleFavorite={toggleFavorite}
              onNavigateToLogements={() => navigateTo('logements')}
              onViewLogement={viewLogement}
            />
          )}

          {currentPage === 'logements' && (
            <Logements
              logements={mockLogements}
              favorites={favorites}
              onToggleFavorite={toggleFavorite}
              onViewLogement={viewLogement}
            />
          )}

          {currentPage === 'detail' && selectedLogement && (
            <LogementDetail
              logement={selectedLogement}
              similarLogements={similarLogements}
              isFavorite={favorites.includes(selectedLogement.id)}
              onToggleFavorite={toggleFavorite}
              onBack={goBack}
              onViewLogement={viewLogement}
              favorites={favorites}
            />
          )}

          {currentPage === 'favoris' && (
            <Favoris
              favoriteLogements={favoriteLogements}
              favorites={favorites}
              onToggleFavorite={toggleFavorite}
              onViewLogement={viewLogement}
              onClearFavorites={clearFavorites}
            />
          )}

          {currentPage === 'contact' && <Contact />}
        </motion.div>
      </AnimatePresence>

      <Footer />
    </div>
  );
}
