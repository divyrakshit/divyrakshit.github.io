import { useEffect, useState } from 'react';
import { MessageCircleQuestion, User, X } from 'lucide-react';
import ProfileHalf from './ProfileHalf.jsx';
import QuestionHalf from './QuestionHalf.jsx';

export default function SplitQnaModal({
  isOpen,
  onClose,
  portfolio,
  sessionId,
  aiMode,
  messages,
  loadingAnswer,
  onSendQuestion,
  onClearLocalThread,
  initialProjectFocus,
}) {
  const [profileTab, setProfileTab] = useState('overview');
  const [mobilePane, setMobilePane] = useState('qa'); // 'profile' | 'qa'
  const [highlightTarget, setHighlightTarget] = useState(null);

  useEffect(() => {
    if (!isOpen) return;
    function onKeyDown(e) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', onKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose]);

  useEffect(() => {
    if (initialProjectFocus) {
      setProfileTab('projects');
      setHighlightTarget({ type: 'project', id: initialProjectFocus.id });
      setMobilePane('qa');
    }
  }, [initialProjectFocus]);

  if (!isOpen) return null;

  function handleCitationClick(citation) {
    if (!citation) return;
    if (citation.type === 'project') {
      setProfileTab('projects');
    } else if (citation.type === 'experience') {
      setProfileTab('experience');
    } else {
      setProfileTab('overview');
    }
    setHighlightTarget({ type: citation.type, id: citation.id, ts: Date.now() });
    setMobilePane('profile');
  }

  function handleAskAboutProject(project) {
    setMobilePane('qa');
    onSendQuestion(`Tell me more about ${project.title} and its architecture.`, project.id);
  }

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Interactive Profile and Question Popup"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="split-modal">
        <div className="split-modal-topbar">
          <div className="topbar-brand">
            <span className="brand-dot" />
            <span>Interactive Portfolio Studio</span>
          </div>

          <div className="mobile-pane-switch">
            <button
              type="button"
              className={mobilePane === 'profile' ? 'active' : ''}
              onClick={() => setMobilePane('profile')}
            >
              <User size={14} /> Profile
            </button>
            <button
              type="button"
              className={mobilePane === 'qa' ? 'active' : ''}
              onClick={() => setMobilePane('qa')}
            >
              <MessageCircleQuestion size={14} /> Ask Question
            </button>
          </div>

          <div className="topbar-controls">
            <kbd className="esc-hint">Esc</kbd>
            <button
              type="button"
              className="btn-close-modal"
              onClick={onClose}
              aria-label="Close popup"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        <div className={`split-modal-body mobile-view-${mobilePane}`}>
          <ProfileHalf
            portfolio={portfolio}
            activeTab={profileTab}
            onChangeTab={setProfileTab}
            highlightTarget={highlightTarget}
            onAskAboutProject={handleAskAboutProject}
          />
          <QuestionHalf
            sessionId={sessionId}
            profile={portfolio.profile}
            aiMode={aiMode}
            messages={messages}
            loadingAnswer={loadingAnswer}
            onSendQuestion={onSendQuestion}
            onClearLocalThread={onClearLocalThread}
            onCitationClick={handleCitationClick}
          />
        </div>
      </div>
    </div>
  );
}
