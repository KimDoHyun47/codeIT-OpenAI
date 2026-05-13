import { useEffect, useState } from 'react';

const API_BASE = 'http://localhost:3001';

/** 이력 API — 실패 시 null (UI는 조용히 유지) */
async function fetchReviewHistoryRows() {
  try {
    const res = await fetch(`${API_BASE}/api/reviews/history`);
    if (!res.ok) return null;
    const data = await res.json();
    return Array.isArray(data) ? data : [];
  } catch {
    return null;
  }
}

export default function ReviewAnalyzePage() {
  const [reviewText, setReviewText] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);

  useEffect(() => {
    let cancelled = false;
    fetchReviewHistoryRows().then((rows) => {
      if (!cancelled && rows != null) setHistory(rows);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const analyze = async () => {
    const trimmed = reviewText.trim();
    if (trimmed.length < 10) {
      setError('리뷰는 공백 제외 10자 이상 입력해 주세요.');
      return;
    }

    setError('');
    setResult(null);
    setLoading(true);

    try {
      const res = await fetch(`${API_BASE}/api/reviews/analyze`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reviewText: trimmed }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setError(data.error || `요청 실패 (${res.status})`);
        return;
      }

      setResult(data);
      fetchReviewHistoryRows().then((rows) => {
        if (rows != null) setHistory(rows);
      });
    } catch (e) {
      setError(e.message || '네트워크 오류입니다. 백엔드가 실행 중인지 확인해 주세요.');
    } finally {
      setLoading(false);
    }
  };

  const sentimentColor = (label) => {
    if (label === 'positive') return 'var(--ok, #16a34a)';
    if (label === 'negative') return 'var(--bad, #dc2626)';
    return 'var(--text)';
  };

  return (
    <div
      style={{
        padding: 24,
        maxWidth: 720,
        margin: '0 auto',
        textAlign: 'left',
        boxSizing: 'border-box',
      }}
    >
      <h2 style={{ marginBottom: 8 }}>리뷰 분석</h2>
      <p style={{ marginBottom: 20, color: 'var(--text)', fontSize: 15 }}>
        리뷰 텍스트를 입력하면 감성·키워드·개선 제안을 받을 수 있습니다. (백엔드{' '}
        <code style={{ fontSize: 14 }}>{API_BASE}</code>)
      </p>

      <label htmlFor="review" style={{ display: 'block', marginBottom: 8, color: 'var(--text-h)', fontWeight: 500 }}>
        리뷰 내용
      </label>
      <textarea
        id="review"
        rows={6}
        value={reviewText}
        onChange={(e) => setReviewText(e.target.value)}
        disabled={loading}
        placeholder="예: 음식은 맛있었는데 대기 시간이 길었고 직원 응대는 친절했습니다."
        style={{
          width: '100%',
          padding: 12,
          fontSize: 15,
          lineHeight: 1.5,
          boxSizing: 'border-box',
          borderRadius: 8,
          border: '1px solid var(--border)',
          background: 'var(--bg)',
          color: 'var(--text-h)',
          fontFamily: 'inherit',
        }}
      />
      <div style={{ marginTop: 8, fontSize: 13, color: 'var(--text)' }}>
        {reviewText.trim().length}자 · 최소 10자 필요
      </div>

      <div style={{ marginTop: 16, display: 'flex', gap: 10, flexWrap: 'wrap' }}>
        <button
          type="button"
          onClick={analyze}
          disabled={loading || reviewText.trim().length < 10}
          style={{
            padding: '10px 22px',
            fontSize: 15,
            borderRadius: 8,
            border: '1px solid var(--accent-border)',
            background: 'var(--accent-bg)',
            color: 'var(--text-h)',
            cursor: loading ? 'wait' : 'pointer',
            fontWeight: 500,
          }}
        >
          {loading ? '분석 중…' : '분석 요청'}
        </button>
      </div>

      {error && (
        <p
          role="alert"
          style={{
            marginTop: 16,
            padding: 12,
            borderRadius: 8,
            background: 'rgba(220, 38, 38, 0.12)',
            color: 'var(--text-h)',
            border: '1px solid rgba(220, 38, 38, 0.35)',
          }}
        >
          {error}
        </p>
      )}

      {result && (
        <section
          style={{
            marginTop: 28,
            padding: 20,
            borderRadius: 10,
            border: '1px solid var(--border)',
            background: 'var(--code-bg)',
            boxShadow: 'var(--shadow)',
          }}
        >
          <h3 style={{ marginTop: 0, marginBottom: 16 }}>분석 결과</h3>

          {result.analysisId && (
            <p style={{ fontSize: 13, color: 'var(--text)', marginBottom: 12 }}>
              분석 ID: <code>{String(result.analysisId)}</code> · 처리 시간{' '}
              {result.processingTime != null ? `${result.processingTime}ms` : '-'}
            </p>
          )}

          {result.sentiment && (
            <div style={{ marginBottom: 16 }}>
              <strong style={{ color: 'var(--text-h)' }}>감성</strong>
              <div style={{ marginTop: 6 }}>
                <span
                  style={{
                    fontWeight: 600,
                    color: sentimentColor(result.sentiment.label),
                    textTransform: 'capitalize',
                  }}
                >
                  {result.sentiment.label}
                </span>
                {result.sentiment.score != null && (
                  <span style={{ marginLeft: 8, color: 'var(--text)' }}>
                    점수 {Number(result.sentiment.score).toFixed(2)}
                  </span>
                )}
              </div>
              {result.sentiment.summary && (
                <p style={{ margin: '8px 0 0', color: 'var(--text)', fontSize: 15 }}>{result.sentiment.summary}</p>
              )}
            </div>
          )}

          {Array.isArray(result.keywords) && result.keywords.length > 0 && (
            <div style={{ marginBottom: 16 }}>
              <strong style={{ color: 'var(--text-h)' }}>키워드</strong>
              <ul style={{ margin: '8px 0 0', paddingLeft: 20, color: 'var(--text)' }}>
                {result.keywords.map((k) => (
                  <li key={k}>{k}</li>
                ))}
              </ul>
            </div>
          )}

          {Array.isArray(result.categories) && result.categories.length > 0 && (
            <div style={{ marginBottom: 16 }}>
              <strong style={{ color: 'var(--text-h)' }}>카테고리</strong>
              <p style={{ margin: '8px 0 0', color: 'var(--text)' }}>{result.categories.join(', ')}</p>
            </div>
          )}

          {Array.isArray(result.suggestions) && result.suggestions.length > 0 && (
            <div>
              <strong style={{ color: 'var(--text-h)' }}>개선 제안</strong>
              <ol style={{ margin: '8px 0 0', paddingLeft: 22, color: 'var(--text)' }}>
                {result.suggestions.map((s, i) => (
                  <li key={i} style={{ marginBottom: 6 }}>
                    {s}
                  </li>
                ))}
              </ol>
            </div>
          )}
        </section>
      )}

      {history.length > 0 && (
        <section style={{ marginTop: 32 }}>
          <h3 style={{ marginBottom: 12 }}>최근 분석 이력</h3>
          <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
            {history.map((row) => (
              <li
                key={row._id}
                style={{
                  padding: '12px 14px',
                  marginBottom: 8,
                  borderRadius: 8,
                  border: '1px solid var(--border)',
                  background: 'var(--bg)',
                  fontSize: 14,
                }}
              >
                <div style={{ color: 'var(--text-h)', marginBottom: 4 }}>
                  {(row.reviewText || '').slice(0, 120)}
                  {(row.reviewText || '').length > 120 ? '…' : ''}
                </div>
                <div style={{ color: 'var(--text)', fontSize: 13 }}>
                  감성: <span style={{ fontWeight: 600 }}>{row.sentiment?.label ?? '-'}</span>
                  {row.processingTime != null && ` · ${row.processingTime}ms`}
                  {row.createdAt && ` · ${new Date(row.createdAt).toLocaleString('ko-KR')}`}
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
