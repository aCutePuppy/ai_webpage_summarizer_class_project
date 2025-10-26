import React, { useState, useEffect } from 'react';
import './SidePanel.css';

const SidePanel = () => {
  const [pageInfo, setPageInfo] = useState({
    title: '',
    url: '',
    text: '',
    favicon: '',
  });
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [summarizing, setSummarizing] = useState(false);
  const [summary, setSummary] = useState('');
  const [showApiKeyModal, setShowApiKeyModal] = useState(false);
  const [apiKey, setApiKey] = useState('');
  const [tempApiKey, setTempApiKey] = useState('');
  const [apiKeyError, setApiKeyError] = useState('');

  useEffect(() => {
    // Load API key from storage
    chrome.storage.sync.get(['openai_api_key'], (result) => {
      if (result.openai_api_key) {
        setApiKey(result.openai_api_key);
      }
    });

    // Get the active tab information when side panel opens
    loadPageContent();

    // Listen for tab updates
    const handleTabUpdate = (tabId, changeInfo, tab) => {
      if (changeInfo.status === 'complete') {
        setSummary(''); // Clear summary when page changes
        loadPageContent();
      }
    };

    chrome.tabs.onUpdated.addListener(handleTabUpdate);

    return () => {
      chrome.tabs.onUpdated.removeListener(handleTabUpdate);
    };
  }, []);

  const loadPageContent = () => {
    setLoading(true);
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (tabs[0]) {
        const tab = tabs[0];
        
        // Send message to content script to get page text
        chrome.tabs.sendMessage(
          tab.id,
          { action: 'getPageContent' },
          (response) => {
            if (chrome.runtime.lastError) {
              console.error('Error:', chrome.runtime.lastError);
              setLoading(false);
              return;
            }
            
            if (response) {
              setPageInfo({
                title: tab.title || 'No title',
                url: tab.url || '',
                text: response.text || 'No text content found',
                favicon: tab.favIconUrl || '',
              });
            }
            setLoading(false);
          }
        );
      }
    });
  };

  const handleSummarize = async () => {
    // Check if API key exists
    if (!apiKey) {
      setShowApiKeyModal(true);
      return;
    }

    setSummarizing(true);
    setSummary('');

    try {
      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: 'gpt-3.5-turbo',
          messages: [
            {
              role: 'system',
              content: 'You are a helpful assistant that summarizes web page content. Provide clear, concise summaries that capture the main points.',
            },
            {
              role: 'user',
              content: `Please summarize the following webpage content:\n\nTitle: ${pageInfo.title}\n\nContent: ${pageInfo.text}`,
            },
          ],
          max_tokens: 500,
          temperature: 0.7,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error?.message || 'Failed to generate summary');
      }

      const data = await response.json();
      const summaryText = data.choices[0]?.message?.content || 'No summary generated';
      setSummary(summaryText);
    } catch (error) {
      console.error('Error summarizing:', error);
      setSummary(`Error: ${error.message}`);
    } finally {
      setSummarizing(false);
    }
  };

  const handleSaveApiKey = () => {
    if (!tempApiKey.trim()) {
      setApiKeyError('Please enter a valid API key');
      return;
    }

    // Save to chrome storage
    chrome.storage.sync.set({ openai_api_key: tempApiKey.trim() }, () => {
      setApiKey(tempApiKey.trim());
      setShowApiKeyModal(false);
      setTempApiKey('');
      setApiKeyError('');
      // Automatically trigger summarization after saving key
      setTimeout(() => handleSummarize(), 100);
    });
  };

  const handleRemoveApiKey = () => {
    chrome.storage.sync.remove(['openai_api_key'], () => {
      setApiKey('');
      setSummary('');
    });
  };

  const handleCopy = () => {
    let contentToCopy = `Title: ${pageInfo.title}\n\nURL: ${pageInfo.url}\n\nContent:\n${pageInfo.text}`;
    
    if (summary) {
      contentToCopy += `\n\n--- AI Summary ---\n${summary}`;
    }
    
    navigator.clipboard.writeText(contentToCopy).then(
      () => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      },
      (err) => {
        console.error('Could not copy text: ', err);
      }
    );
  };

  if (loading) {
    return (
      <div className="sidepanel-container">
        <div className="loading-state">
          <div className="spinner"></div>
          <p>Loading page information...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="sidepanel-container">
      <header className="sidepanel-header">
        <div className="header-content">
          <h1 className="sidepanel-title">Page Summary</h1>
          {apiKey && (
            <button className="settings-button" onClick={handleRemoveApiKey} title="Remove API Key">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <path d="M8 2C7.46957 2 6.96086 2.21071 6.58579 2.58579C6.21071 2.96086 6 3.46957 6 4C6 4.53043 6.21071 5.03914 6.58579 5.41421C6.96086 5.78929 7.46957 6 8 6C8.53043 6 9.03914 5.78929 9.41421 5.41421C9.78929 5.03914 10 4.53043 10 4C10 3.46957 9.78929 2.96086 9.41421 2.58579C9.03914 2.21071 8.53043 2 8 2ZM8 7C7.46957 7 6.96086 7.21071 6.58579 7.58579C6.21071 7.96086 6 8.46957 6 9C6 9.53043 6.21071 10.0391 6.58579 10.4142C6.96086 10.7893 7.46957 11 8 11C8.53043 11 9.03914 10.7893 9.41421 10.4142C9.78929 10.0391 10 9.53043 10 9C10 8.46957 9.78929 7.96086 9.41421 7.58579C9.03914 7.21071 8.53043 7 8 7ZM8 12C7.46957 12 6.96086 12.2107 6.58579 12.5858C6.21071 12.9609 6 13.4696 6 14C6 14.5304 6.21071 15.0391 6.58579 15.4142C6.96086 15.7893 7.46957 16 8 16C8.53043 16 9.03914 15.7893 9.41421 15.4142C9.78929 15.0391 10 14.5304 10 14C10 13.4696 9.78929 12.9609 9.41421 12.5858C9.03914 12.2107 8.53043 12 8 12Z" fill="currentColor"/>
              </svg>
            </button>
          )}
        </div>
      </header>

      <div className="sidepanel-content">
        {/* Website Title with Favicon */}
        <section className="info-section">
          <label className="info-label">Title</label>
          <div className="title-container">
            {pageInfo.favicon && (
              <img
                src={pageInfo.favicon}
                alt="favicon"
                className="favicon"
                onError={(e) => {
                  e.target.style.display = 'none';
                }}
              />
            )}
            <h2 className="page-title">{pageInfo.title}</h2>
          </div>
        </section>

        {/* Website URL */}
        <section className="info-section">
          <label className="info-label">URL</label>
          <div className="url-container">
            <a
              href={pageInfo.url}
              target="_blank"
              rel="noopener noreferrer"
              className="page-url"
            >
              {pageInfo.url}
            </a>
          </div>
        </section>

        {/* Main Text Content */}
        <section className="info-section">
          <label className="info-label">Content</label>
          <div className="text-container">
            <p className="page-text">{pageInfo.text}</p>
          </div>
        </section>

        {/* AI Summary Section */}
        {summary && (
          <section className="info-section summary-section">
            <label className="info-label">
              <svg className="label-icon" width="16" height="16" viewBox="0 0 16 16" fill="none">
                <path d="M8 1L10.163 5.37604L15 6.12124L11.5 9.52792L12.326 14.3738L8 12.104L3.674 14.3738L4.5 9.52792L1 6.12124L5.837 5.37604L8 1Z" fill="currentColor"/>
              </svg>
              AI Summary
            </label>
            <div className="summary-container">
              <p className="summary-text">{summary}</p>
            </div>
          </section>
        )}

        {/* Action Buttons */}
        <div className="action-container">
          <button
            className={`summarize-button ${summarizing ? 'loading' : ''}`}
            onClick={handleSummarize}
            disabled={summarizing}
          >
            {summarizing ? (
              <>
                <div className="button-spinner"></div>
                Summarizing...
              </>
            ) : (
              <>
                <svg
                  className="button-icon"
                  width="20"
                  height="20"
                  viewBox="0 0 20 20"
                  fill="none"
                >
                  <path d="M10 2L12.5 7.5L18 8.5L14 12.5L15 18L10 15.5L5 18L6 12.5L2 8.5L7.5 7.5L10 2Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                Summarize
              </>
            )}
          </button>

          <button
            className={`copy-button ${copied ? 'copied' : ''}`}
            onClick={handleCopy}
          >
            {copied ? (
              <>
                <svg
                  className="button-icon"
                  width="20"
                  height="20"
                  viewBox="0 0 20 20"
                  fill="none"
                >
                  <path
                    d="M16.6667 5L7.50004 14.1667L3.33337 10"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                Copied!
              </>
            ) : (
              <>
                <svg
                  className="button-icon"
                  width="20"
                  height="20"
                  viewBox="0 0 20 20"
                  fill="none"
                >
                  <path
                    d="M13.3333 10.75V14.0833C13.3333 14.6138 13.1226 15.1226 12.7476 15.4976C12.3725 15.8726 11.8638 16.0833 11.3333 16.0833H5.91667C5.38623 16.0833 4.87742 15.8726 4.50235 15.4976C4.12728 15.1226 3.91667 14.6138 3.91667 14.0833V8.66667C3.91667 8.13623 4.12728 7.62742 4.50235 7.25235C4.87742 6.87728 5.38623 6.66667 5.91667 6.66667H9.25"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M11.3333 3.91667H16.0833V8.66667"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M8.33337 11.6667L16.0834 3.91667"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                Copy All
              </>
            )}
          </button>
        </div>
      </div>

      {/* API Key Modal */}
      {showApiKeyModal && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h2 className="modal-title">OpenAI API Key Required</h2>
              <button
                className="modal-close"
                onClick={() => {
                  setShowApiKeyModal(false);
                  setTempApiKey('');
                  setApiKeyError('');
                }}
              >
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                  <path
                    d="M18 6L6 18M6 6L18 18"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
            </div>
            <div className="modal-body">
              <p className="modal-description">
                To use AI summarization, please enter your OpenAI API key. Your key will be stored securely in your browser.
              </p>
              <a
                href="https://platform.openai.com/api-keys"
                target="_blank"
                rel="noopener noreferrer"
                className="api-key-link"
              >
                Get your API key from OpenAI →
              </a>
              <input
                type="password"
                className="api-key-input"
                placeholder="sk-..."
                value={tempApiKey}
                onChange={(e) => {
                  setTempApiKey(e.target.value);
                  setApiKeyError('');
                }}
                onKeyPress={(e) => {
                  if (e.key === 'Enter') {
                    handleSaveApiKey();
                  }
                }}
              />
              {apiKeyError && <p className="error-message">{apiKeyError}</p>}
            </div>
            <div className="modal-footer">
              <button
                className="modal-button secondary"
                onClick={() => {
                  setShowApiKeyModal(false);
                  setTempApiKey('');
                  setApiKeyError('');
                }}
              >
                Cancel
              </button>
              <button className="modal-button primary" onClick={handleSaveApiKey}>
                Save & Summarize
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SidePanel;

