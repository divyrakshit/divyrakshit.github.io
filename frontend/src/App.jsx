import { useCallback, useEffect, useState } from 'react';
import { MessageCircleQuestion, Moon, Settings, Sun } from 'lucide-react';
import { api, getOrCreateSessionId } from './api/client.js';
import { resolveAssetUrl } from './data/staticPortfolio.js';
import PortfolioPage from './pages/PortfolioPage.jsx';
import AdminPage from './pages/AdminPage.jsx';
import SplitQnaModal from './components/SplitQnaModal/SplitQnaModal.jsx';

export default function App() {
  const [route, setRoute] = useState(() =>
    window.location.hash === '#/admin' ? 'admin' : 'portfolio'
  );
  const [theme, setTheme] = useState(() => localStorage.getItem('portfolio_theme') || 'dark');
  const [portfolio, setPortfolio] = useState(null);
  const [githubStats, setGithubStats] = useState(null);
  const [aiMode, setAiMode] = useState('local');
  const [error, setError] = useState('');

  const [popupOpen, setPopupOpen] = useState(false);
  const [projectFocus, setProjectFocus] = useState(null);
  const [sessionId] = useState(getOrCreateSessionId);
  const [messages, setMessages] = useState([]);
  const [loadingAnswer, setLoadingAnswer] = useState(false);

  const loadPortfolio = useCallback(async () => {
    try {
      const [bundle, health, gh] = await Promise.all([
        api.getPortfolio(),
        api.getHealth(),
        api.getGithubStats().catch(() => null),
      ]);
      setPortfolio(bundle);
      setAiMode(health.aiMode || 'local');
      if (gh) setGithubStats(gh);
      if (
        bundle.profile?.popup_auto_open &&
        !sessionStorage.getItem('portfolio_auto_opened') &&
        window.location.hash !== '#/admin'
      ) {
        sessionStorage.setItem('portfolio_auto_opened', '1');
        setPopupOpen(true);
      }
    } catch (err) {
      setError(err.message);
    }
  }, []);

  useEffect(() => {
    loadPortfolio();
  }, [loadPortfolio]);

  useEffect(() => {
    if (portfolio?.profile?.full_name) {
      document.title = `${portfolio.profile.full_name} | Portfolio`;
    }
  }, [portfolio]);

  useEffect(() => {
    api
      .getHistory(sessionId)
      .then((res) => setMessages(res.messages || []))
      .catch(() => {});
  }, [sessionId]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('portfolio_theme', theme);
  }, [theme]);

  useEffect(() => {
    function onHashChange() {
      setRoute(window.location.hash === '#/admin' ? 'admin' : 'portfolio');
    }
    function onKeyDown(e) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPopupOpen((prev) => !prev);
      }
    }
    window.addEventListener('hashchange', onHashChange);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('hashchange', onHashChange);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  async function handleSendQuestion(question, focusProjectId = null) {
    setMessages((prev) => [...prev, { role: 'user', content: question }]);
    setLoadingAnswer(true);
    try {
      const res = await api.askQuestion({ sessionId, question, focusProjectId });
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: res.answer,
          citations: res.citations || [],
          sourceMode: res.sourceMode,
          suggestDirectMessage: res.suggestDirectMessage,
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: `Sorry, I couldn't process that right now (${err.message}). You can still leave a direct note above.`,
          suggestDirectMessage: true,
        },
      ]);
    } finally {
      setLoadingAnswer(false);
    }
  }

  function handleAskProject(project) {
    setProjectFocus(project);
    setPopupOpen(true);
    handleSendQuestion(`Walk me through ${project.title}.`, project.id);
  }

  function navigate(target) {
    window.location.hash = target === 'admin' ? '#/admin' : '#/';
    setRoute(target);
  }

  return (
    <div className="app-shell">
      <header className="site-navbar">
        <div className="container nav-inner">
          <button type="button" className="brand-btn" onClick={() => navigate('portfolio')}>
            {portfolio?.profile?.avatar_url ? (
              <img
                src={resolveAssetUrl(portfolio.profile.avatar_url)}
                alt={portfolio.profile.full_name}
                className="nav-avatar"
              />
            ) : (
              <span className="brand-dot" />
            )}
            <span>{portfolio?.profile?.full_name || 'Digital Portfolio'}</span>
          </button>

          <nav className="nav-links">
            {route === 'portfolio' && (
              <>
                <a href="#projects">Projects</a>
                <a href="#proof">GitHub &amp; Proof</a>
                <a href="#experience">Experience</a>
                <a href="#skills">Skills</a>
              </>
            )}
            <button
              type="button"
              className="btn-nav-popup"
              onClick={() => {
                setProjectFocus(null);
                setPopupOpen(true);
              }}
            >
              <MessageCircleQuestion size={15} /> Profile &amp; Q&amp;A
            </button>
            <button
              type="button"
              className={`btn-nav-icon ${route === 'admin' ? 'active' : ''}`}
              onClick={() => navigate(route === 'admin' ? 'portfolio' : 'admin')}
              title={route === 'admin' ? 'Back to Portfolio' : 'Admin Editor'}
            >
              <Settings size={16} />
            </button>
            <button
              type="button"
              className="btn-nav-icon"
              onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
              title="Toggle color theme"
            >
              {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
            </button>
          </nav>
        </div>
      </header>

      {error && (
        <div className="container error-banner">
          Could not reach the backend API ({error}). Make sure the Express server is running on port 4000.
        </div>
      )}

      {route === 'admin' ? (
        <AdminPage onPortfolioChanged={loadPortfolio} />
      ) : portfolio ? (
        <PortfolioPage
          portfolio={portfolio}
          githubStats={githubStats}
          onOpenPopup={() => {
            setProjectFocus(null);
            setPopupOpen(true);
          }}
          onAskProject={handleAskProject}
        />
      ) : (
        <div className="container loading-screen">Loading portfolio...</div>
      )}

      {portfolio && (
        <SplitQnaModal
          isOpen={popupOpen}
          onClose={() => setPopupOpen(false)}
          portfolio={portfolio}
          sessionId={sessionId}
          aiMode={aiMode}
          messages={messages}
          loadingAnswer={loadingAnswer}
          onSendQuestion={handleSendQuestion}
          onClearLocalThread={() => {
            setMessages([]);
            localStorage.removeItem(`portfolio_qa_history_${sessionId}`);
          }}
          initialProjectFocus={projectFocus}
        />
      )}
    </div>
  );
}
