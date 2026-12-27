import { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  CornerDownLeft,
  Mail,
  Send,
  Terminal,
  Trash2,
} from 'lucide-react';
import { api } from '../../api/client.js';

const CMD_ALIASES = {
  whoami: 'Tell me about yourself.',
  projects: 'Walk me through your featured projects.',
  skills: 'What is your primary tech stack?',
  experience: 'What do you do at HCLTech and Veridia.io?',
  links: 'How can I reach you or check your GitHub and LinkedIn?',
  education: 'Tell me about your education and achievements.',
  dotnet: 'Tell me about Auth.API and your .NET projects.',
  ai: 'What AI, RAG, and DevOps work have you done?',
};

const HELP_OUTPUT = [
  '**Available CMD Shortcuts & Natural Questions:**',
  '• `whoami` — Candidate snapshot, current HCLTech role & metrics',
  '• `projects` — All featured engineering projects & GitHub links',
  '• `dotnet` — `ASP.NET Core 10` Auth.API (96%+ coverage), SignalR & Angular work',
  '• `skills` — Languages, frameworks, databases, DevOps & AI stack',
  '• `experience` — HCLTech & Veridia.io work history',
  '• `ai` — HCL TalentStudio (`RAG`, `Vector Search`, `Docker`, `Azure`) & ML work',
  '• `links` — GitHub, LinkedIn, LeetCode, HackerRank & Resume',
  '• `note` — Open the direct message inbox form',
  '• `cls` — Clear terminal output',
  '',
  '*Or ask any natural question like "How does Overlord handle failed jobs?" or "Why hire Divy for a .NET backend role?"*'
].join('\n');

function renderInlineFormatting(text, keyPrefix) {
  const tokenRegex = /(\*\*[^*]+\*\*|`[^`]+`|\*[^*]+\*|https?:\/\/[^\s),]+)/g;
  const parts = text.split(tokenRegex);
  return parts.map((part, idx) => {
    if (!part) return null;
    const key = `${keyPrefix}-${idx}`;
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={key}>{renderInlineFormatting(part.slice(2, -2), key)}</strong>;
    }
    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code key={key} className="cmd-inline-code">
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      return <em key={key}>{part.slice(1, -1)}</em>;
    }
    if (/^https?:\/\//.test(part)) {
      return (
        <a
          key={key}
          href={part}
          target="_blank"
          rel="noreferrer"
          className="qa-inline-link"
        >
          {part}
        </a>
      );
    }
    return <span key={key}>{part}</span>;
  });
}

function FormattedAnswer({ text, isStreaming = false }) {
  const lines = String(text || '').split('\n');
  return (
    <div className="formatted-answer cmd-stdout">
      {lines.map((line, i) => {
        const trimmed = line.trim();
        const isLast = i === lines.length - 1;
        if (!trimmed) return <div key={i} className="spacer-line" />;
        if (trimmed.startsWith('• ') || trimmed.startsWith('- ')) {
          return (
            <div key={i} className="answer-bullet">
              <span className="bullet-dot">&gt;</span>
              <span>
                {renderInlineFormatting(trimmed.slice(2), `b-${i}`)}
                {isStreaming && isLast && <span className="cmd-cursor-inline" aria-hidden="true" />}
              </span>
            </div>
          );
        }
        return (
          <p key={i}>
            {renderInlineFormatting(line, `p-${i}`)}
            {isStreaming && isLast && <span className="cmd-cursor-inline" aria-hidden="true" />}
          </p>
        );
      })}
    </div>
  );
}

export default function QuestionHalf({
  sessionId,
  profile,
  aiMode,
  messages,
  loadingAnswer,
  onSendQuestion,
  onClearLocalThread,
  onCitationClick,
}) {
  const [input, setInput] = useState('');
  const [cmdHistory, setCmdHistory] = useState([]);
  const [historyIdx, setHistoryIdx] = useState(-1);
  const [shellBlocks, setShellBlocks] = useState([]);

  const [streamingIndex, setStreamingIndex] = useState(-1);
  const [streamCharCount, setStreamCharCount] = useState(0);
  const seenCountRef = useRef(messages.length);
  const wasLoadingRef = useRef(false);

  const [showDirectForm, setShowDirectForm] = useState(false);
  const [directName, setDirectName] = useState('');
  const [directEmail, setDirectEmail] = useState('');
  const [directQuestion, setDirectQuestion] = useState('');
  const [directStatus, setDirectStatus] = useState({ type: '', text: '' });
  const [submittingDirect, setSubmittingDirect] = useState(false);

  const threadEndRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (loadingAnswer) {
      wasLoadingRef.current = true;
      return;
    }

    const lastIdx = messages.length - 1;
    const lastMsg = messages[lastIdx];
    if (
      wasLoadingRef.current &&
      lastIdx >= seenCountRef.current &&
      lastMsg?.role === 'assistant'
    ) {
      setStreamingIndex(lastIdx);
      setStreamCharCount(0);
    }
    wasLoadingRef.current = false;
    seenCountRef.current = messages.length;
  }, [messages, loadingAnswer]);

  useEffect(() => {
    if (streamingIndex < 0) return;
    const targetMsg = messages[streamingIndex];
    if (!targetMsg?.content) {
      setStreamingIndex(-1);
      return;
    }
    const total = targetMsg.content.length;
    if (streamCharCount >= total) {
      setStreamingIndex(-1);
      return;
    }

    const step = Math.max(4, Math.ceil(total / 42));
    const timer = setTimeout(() => {
      setStreamCharCount((prev) => Math.min(total, prev + step));
    }, 18);
    return () => clearTimeout(timer);
  }, [streamingIndex, streamCharCount, messages]);

  useEffect(() => {
    threadEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, shellBlocks, loadingAnswer, showDirectForm, streamCharCount]);

  useEffect(() => {
    if (!showDirectForm) {
      inputRef.current?.focus();
    }
  }, [showDirectForm]);

  const starterPrompts = profile?.starter_prompts?.length
    ? profile.starter_prompts
    : [
        'What is your primary tech stack?',
        'Tell me about Overlord Distributed Task Queue',
        'Tell me about Auth.API and your .NET projects',
      ];

  const promptPath = 'C:\\Users\\visitor\\divy-portfolio>';

  function executeCommand(rawText) {
    const trimmed = rawText.trim();
    if (!trimmed || loadingAnswer) return;

    setCmdHistory((prev) => [trimmed, ...prev.filter((item) => item !== trimmed)].slice(0, 30));
    setHistoryIdx(-1);

    const lower = trimmed.toLowerCase();
    if (lower === 'cls' || lower === 'clear') {
      setShellBlocks([]);
      setStreamingIndex(-1);
      onClearLocalThread();
      return;
    }

    if (lower === 'help' || lower === '?') {
      setShellBlocks((prev) => [
        ...prev,
        { id: Date.now(), afterCount: messages.length, command: trimmed, output: HELP_OUTPUT },
      ]);
      return;
    }

    if (lower === 'note' || lower === 'message') {
      setShowDirectForm(true);
      return;
    }

    const resolvedQuery = CMD_ALIASES[lower] || trimmed;
    onSendQuestion(resolvedQuery);
  }

  function handleSubmit(e) {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || loadingAnswer) return;
    setInput('');
    executeCommand(trimmed);
  }

  function handleKeyDown(e) {
    if (e.key === 'ArrowUp') {
      if (!cmdHistory.length) return;
      e.preventDefault();
      const nextIdx = Math.min(historyIdx + 1, cmdHistory.length - 1);
      setHistoryIdx(nextIdx);
      setInput(cmdHistory[nextIdx]);
    } else if (e.key === 'ArrowDown') {
      if (historyIdx < 0) return;
      e.preventDefault();
      const nextIdx = historyIdx - 1;
      setHistoryIdx(nextIdx);
      setInput(nextIdx < 0 ? '' : cmdHistory[nextIdx]);
    }
  }

  async function handleDirectSubmit(e) {
    e.preventDefault();
    if (!directQuestion.trim() || submittingDirect) return;
    setSubmittingDirect(true);
    setDirectStatus({ type: '', text: '' });
    try {
      await api.submitDirectQuestion({
        sessionId,
        visitorName: directName.trim() || 'Portfolio Visitor',
        visitorEmail: directEmail.trim(),
        question: directQuestion.trim(),
      });
      setDirectStatus({
        type: 'success',
        text: 'Saved to the owner inbox! Thanks for reaching out.',
      });
      setDirectQuestion('');
      setTimeout(() => {
        setShowDirectForm(false);
        setDirectStatus({ type: '', text: '' });
      }, 1800);
    } catch (err) {
      setDirectStatus({ type: 'error', text: err.message });
    } finally {
      setSubmittingDirect(false);
    }
  }

  const shellByIndex = shellBlocks.reduce((acc, blk) => {
    acc[blk.afterCount] = acc[blk.afterCount] || [];
    acc[blk.afterCount].push(blk);
    return acc;
  }, {});

  return (
    <div className="split-pane split-right cmd-terminal">
      <div className="qa-header cmd-titlebar">
        <div className="qa-header-title">
          <Terminal size={16} className="cmd-title-icon" />
          <div className="cmd-title-text">
            <h4>cmd.exe — {profile?.full_name?.split(' ')[0]?.toLowerCase() || 'divy'}-ai-agent</h4>
            <span className="engine-badge cmd-engine-badge">
              {aiMode === 'llm' ? 'AGENT: GEMINI_GROUNDED · CONTEXT_ON' : 'AGENT: PORTFOLIO_SHELL · CONTEXT_ON'}
            </span>
          </div>
        </div>
        <div className="qa-header-actions">
          <button
            type="button"
            className={`btn-ghost-sm cmd-header-btn ${showDirectForm ? 'active' : ''}`}
            onClick={() => setShowDirectForm((v) => !v)}
          >
            <Mail size={13} /> {showDirectForm ? 'Back to CMD' : 'Leave Direct Note'}
          </button>
          {(messages.length > 0 || shellBlocks.length > 0) && !showDirectForm && (
            <button
              type="button"
              className="btn-icon-sm cmd-header-btn"
              onClick={() => {
                setShellBlocks([]);
                setStreamingIndex(-1);
                onClearLocalThread();
              }}
              title="Clear terminal (cls)"
              aria-label="Clear terminal"
            >
              <Trash2 size={14} />
            </button>
          )}
        </div>
      </div>

      {showDirectForm ? (
        <form className="direct-form cmd-direct-form" onSubmit={handleDirectSubmit}>
          <div className="direct-form-intro">
            <h5>Send a direct question or inquiry</h5>
            <p>
              Questions submitted here are saved directly in the database for{' '}
              {profile?.full_name || 'the owner'} to review and reply to.
            </p>
          </div>
          <label>
            Your Name
            <input
              type="text"
              placeholder="e.g. Jordan Lee"
              value={directName}
              onChange={(e) => setDirectName(e.target.value)}
              required
            />
          </label>
          <label>
            Email (optional, for a reply)
            <input
              type="email"
              placeholder="jordan@company.com"
              value={directEmail}
              onChange={(e) => setDirectEmail(e.target.value)}
            />
          </label>
          <label>
            Question or Message
            <textarea
              rows={4}
              placeholder="Ask about availability, architecture consulting, a specific role..."
              value={directQuestion}
              onChange={(e) => setDirectQuestion(e.target.value)}
              required
            />
          </label>
          {directStatus.text && (
            <div className={`form-banner ${directStatus.type}`}>
              {directStatus.type === 'success' && <CheckCircle2 size={15} />}
              <span>{directStatus.text}</span>
            </div>
          )}
          <div className="direct-form-actions">
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setShowDirectForm(false)}
            >
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={submittingDirect}>
              <Send size={14} /> {submittingDirect ? 'Sending...' : 'Send to Inbox'}
            </button>
          </div>
        </form>
      ) : (
        <>
          <div
            className="qa-thread cmd-viewport"
            onClick={(e) => {
              if (!e.target.closest('button, a')) {
                inputRef.current?.focus();
              }
            }}
          >
            <div className="cmd-boot-banner">
              <div className="cmd-boot-line">
                {profile?.full_name?.split(' ')[0] || 'Divy'} Interactive AI Agent [Shell v2.0.26]
              </div>
              <div className="cmd-boot-muted">
                Ask any natural-language question with multi-turn follow-ups, or run <code>help</code> / <code>cls</code>.
              </div>
              <div className="cmd-quick-commands">
                {['help', 'whoami', 'projects', 'dotnet', 'skills', 'links'].map((cmd) => (
                  <button
                    key={cmd}
                    type="button"
                    className="cmd-shortcut-pill"
                    onClick={() => executeCommand(cmd)}
                    disabled={loadingAnswer}
                  >
                    &gt; {cmd}
                  </button>
                ))}
              </div>
            </div>

            {messages.length === 0 && shellBlocks.length === 0 && (
              <div className="cmd-starter-section">
                <div className="cmd-section-label">SUGGESTED QUERIES (CLICK OR TYPE):</div>
                <div className="cmd-starter-list">
                  {starterPrompts.map((prompt, idx) => (
                    <button
                      key={idx}
                      type="button"
                      className="cmd-starter-row"
                      onClick={() => executeCommand(prompt)}
                    >
                      <span className="cmd-prompt-tag">{promptPath}</span>
                      <span>{prompt}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {shellByIndex[0]?.map((blk) => (
              <div key={blk.id} className="cmd-entry">
                <div className="cmd-command-line">
                  <span className="cmd-prompt-tag">{promptPath}</span>
                  <span className="cmd-command-text">{blk.command}</span>
                </div>
                <div className="cmd-output-block">
                  <FormattedAnswer text={blk.output} />
                </div>
              </div>
            ))}

            {messages.map((msg, idx) => {
              const isStreamingThis = idx === streamingIndex;
              const visibleText = isStreamingThis
                ? msg.content.slice(0, streamCharCount)
                : msg.content;

              return (
                <div key={msg.id || idx}>
                  {msg.role === 'user' ? (
                    <div className="cmd-command-line">
                      <span className="cmd-prompt-tag">{promptPath}</span>
                      <span className="cmd-command-text">{msg.content}</span>
                    </div>
                  ) : (
                    <div className="cmd-output-block">
                      <FormattedAnswer text={visibleText} isStreaming={isStreamingThis} />
                      {!isStreamingThis && msg.citations?.length > 0 && (
                        <div className="citation-row">
                          {msg.citations.map((cit, cIdx) => (
                            <button
                              key={cIdx}
                              type="button"
                              className="citation-pill cmd-citation"
                              onClick={() => onCitationClick(cit)}
                              title="Highlight in profile panel"
                            >
                              [{cit.label}]
                            </button>
                          ))}
                        </div>
                      )}
                      {!isStreamingThis && msg.suggestDirectMessage && (
                        <button
                          type="button"
                          className="escalate-link cmd-escalate"
                          onClick={() => {
                            setDirectQuestion(
                              messages[idx - 1]?.role === 'user'
                                ? messages[idx - 1].content
                                : ''
                            );
                            setShowDirectForm(true);
                          }}
                        >
                          <Mail size={12} /> Not fully answered? Type &quot;note&quot; or click here to leave a direct note →
                        </button>
                      )}
                    </div>
                  )}

                  {shellByIndex[idx + 1]?.map((blk) => (
                    <div key={blk.id} className="cmd-entry">
                      <div className="cmd-command-line">
                        <span className="cmd-prompt-tag">{promptPath}</span>
                        <span className="cmd-command-text">{blk.command}</span>
                      </div>
                      <div className="cmd-output-block">
                        <FormattedAnswer text={blk.output} />
                      </div>
                    </div>
                  ))}
                </div>
              );
            })}

            {loadingAnswer && (
              <div className="cmd-loading-line">
                <span className="cmd-prompt-tag">agent&gt;</span>
                <span>Analyzing portfolio context</span>
                <span className="cmd-cursor-block" aria-hidden="true" />
              </div>
            )}

            <div ref={threadEndRef} />
          </div>

          <form className="qa-composer cmd-prompt-bar" onSubmit={handleSubmit}>
            <span className="cmd-input-prefix" aria-hidden="true">
              {promptPath}
            </span>
            <input
              ref={inputRef}
              type="text"
              className="cmd-input"
              placeholder="Ask anything naturally or type a command (help, whoami, projects)..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={loadingAnswer}
              autoComplete="off"
              spellCheck="false"
            />
            <button
              type="submit"
              className="btn-send cmd-run-btn"
              disabled={!input.trim() || loadingAnswer}
              aria-label="Run command"
              title="Run (Enter)"
            >
              <CornerDownLeft size={14} />
            </button>
          </form>
        </>
      )}
    </div>
  );
}
