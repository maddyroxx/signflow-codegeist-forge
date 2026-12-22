import React, { useEffect, useState } from 'react';
import { invoke, events } from '@forge/bridge';

const styles = {
  page: { fontFamily: '-apple-system, BlinkMacSystemFont, Segoe UI, sans-serif', color: '#172B4D', padding: 16, background: '#F7F8FA', minHeight: '100vh' },
  header: { display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 },
  mark: { width: 36, height: 36, borderRadius: 10, background: '#075985', color: '#fff', display: 'grid', placeItems: 'center', fontWeight: 800, fontSize: 18 },
  card: { background: '#fff', border: '1px solid #DFE1E6', borderRadius: 12, padding: 14, marginBottom: 12 },
  muted: { color: '#626F86', fontSize: 12 },
  button: { background: '#075985', color: '#fff', border: 0, borderRadius: 8, padding: '10px 14px', fontWeight: 600, cursor: 'pointer' },
  textarea: { width: '100%', boxSizing: 'border-box', minHeight: 100, border: '1px solid #B6C2CF', borderRadius: 8, padding: 10, font: 'inherit', resize: 'vertical' },
  pill: { display: 'inline-block', background: '#E9F2FF', color: '#0747A6', borderRadius: 20, padding: '4px 9px', fontSize: 11, fontWeight: 700 },
};

export default function App() {
  const [issue, setIssue] = useState(null);
  const [text, setText] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [translating, setTranslating] = useState(false);
  const [error, setError] = useState('');

  const loadIssue = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await invoke('getIssueContent');
      setIssue(data);
      setText(data.description || data.summary || '');
      setResult(null);
    } catch (err) {
      setError(err.message || 'Could not load this Jira issue.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadIssue();
    let subscription;
    events.on('JIRA_ISSUE_CHANGED', loadIssue).then((sub) => { subscription = sub; });
    return () => { if (subscription) subscription.unsubscribe(); };
  }, []);

  const translate = async () => {
    setTranslating(true);
    setError('');
    setResult(null);
    try {
      const data = await invoke('translateText', { text });
      setResult(data);
    } catch (err) {
      setError(err.message || 'Translation failed.');
    } finally {
      setTranslating(false);
    }
  };

  if (loading) return <div style={styles.page}>Loading Jira issue…</div>;

  return (
    <main style={styles.page}>
      <header style={styles.header}>
        <div style={styles.mark}>S</div>
        <div>
          <div style={{ fontSize: 18, fontWeight: 750 }}>SignFlow Accessibility</div>
          <div style={styles.muted}>Make Jira communication more accessible</div>
        </div>
      </header>

      {error && <div role="alert" style={{ ...styles.card, borderColor: '#DE350B', color: '#BF2600' }}>{error}</div>}

      {issue && <section style={styles.card}>
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, alignItems: 'center' }}>
          <strong>{issue.key} · {issue.issueType}</strong>
          <span style={styles.pill}>{issue.status}</span>
        </div>
        <h3 style={{ margin: '10px 0 6px', fontSize: 16 }}>{issue.summary}</h3>
        <p style={{ margin: 0, color: '#505F79', fontSize: 13, lineHeight: 1.5 }}>{issue.description}</p>
      </section>}

      <section style={styles.card}>
        <div style={{ fontWeight: 700, marginBottom: 6 }}>Text for ISL translation</div>
        <p style={{ ...styles.muted, marginTop: 0 }}>Review or edit the issue text before sending it to the SignFlow translation engine. Maximum 500 characters.</p>
        <textarea maxLength={500} value={text} onChange={(e) => setText(e.target.value)} style={styles.textarea} />
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 10, gap: 8 }}>
          <span style={styles.muted}>{text.length}/500 characters</span>
          <button style={styles.button} onClick={translate} disabled={translating || !text.trim()}>
            {translating ? 'Translating…' : 'Translate to ISL'}
          </button>
        </div>
      </section>

      {result && <section style={styles.card}>
        <div style={{ fontWeight: 700, marginBottom: 8 }}>SignFlow translation</div>
        {result.connected ? <>
          <div style={{ marginBottom: 10 }}><span style={styles.muted}>ISL text</span><div style={{ fontSize: 18, fontWeight: 700, marginTop: 4 }}>{result.isl_text || 'No ISL text returned'}</div></div>
          <div><span style={styles.muted}>Gloss sequence</span><div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 6 }}>{(result.gloss_tokens || []).map((token, i) => <span key={`${token}-${i}`} style={{ ...styles.pill, background: '#E3FCEF', color: '#006644' }}>{token}</span>)}</div></div>
          <p style={styles.muted}>Provider: {result.provider_used || 'SignFlow'} · Confidence: {result.confidence ?? 'N/A'}</p>
          <p style={styles.muted}>This panel displays the translation and gloss. Avatar playback can be connected once the backend's motion asset endpoint is publicly available.</p>
        </> : <p style={{ fontSize: 13, lineHeight: 1.5 }}>{result.message}</p>}
      </section>}
      <div style={{ ...styles.muted, textAlign: 'center', padding: 6 }}>Powered by SignFlow · Indian Sign Language accessibility</div>
    </main>
  );
}
