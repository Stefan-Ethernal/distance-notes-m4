import { type SubmitEvent, useCallback, useEffect, useRef, useState } from 'react';
import { ApiError, type Conversion, convert, fetchLatest } from './api';
import { mergeHistory } from './history';

const timeFormat = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeStyle: 'short' });

const messageOf = (error: unknown): string =>
  error instanceof ApiError ? error.message : 'Something went wrong. Please try again.';

export function App() {
  const [km, setKm] = useState('');
  const [result, setResult] = useState<Conversion>();
  const [error, setError] = useState<string>();
  const [isConverting, setIsConverting] = useState(false);
  const [history, setHistory] = useState<Conversion[]>([]);
  const [historyStatus, setHistoryStatus] = useState<'loading' | 'ready' | 'failed'>('loading');
  const input = useRef<HTMLInputElement>(null);

  const loadHistory = useCallback(async () => {
    setHistoryStatus('loading');
    try {
      const latest = await fetchLatest();
      setHistory((current) => mergeHistory(current, latest));
      setHistoryStatus('ready');
    } catch {
      setHistoryStatus('failed');
    }
  }, []);

  useEffect(() => {
    void loadHistory();
  }, [loadHistory]);

  async function handleSubmit(event: SubmitEvent) {
    event.preventDefault();
    if (isConverting) {
      return;
    }
    setIsConverting(true);
    setError(undefined);
    try {
      const conversion = await convert(km.trim());
      setResult(conversion);
      setHistory((current) => mergeHistory([conversion], current));
    } catch (failure) {
      setResult(undefined);
      setError(messageOf(failure));
      input.current?.focus();
    } finally {
      setIsConverting(false);
    }
  }

  return (
    <main>
      <header>
        <h1>Distance Notes</h1>
        <p>Convert kilometres to miles. Your last 10 conversions stay here.</p>
      </header>

      <form className="card" onSubmit={handleSubmit} noValidate>
        <label htmlFor="km">Kilometres</label>
        <div className="row">
          <input
            ref={input}
            id="km"
            type="text"
            inputMode="decimal"
            autoComplete="off"
            value={km}
            onChange={(event) => setKm(event.target.value)}
            aria-invalid={error !== undefined}
            aria-describedby={error ? 'km-hint km-error' : 'km-hint'}
          />
          <button type="submit" aria-disabled={isConverting}>
            Convert
          </button>
        </div>
        <p id="km-hint" className="muted">
          For example 12.5, up to 999999.99
        </p>
        <p id="km-error" className="error" role="alert">
          {error}
        </p>
        <output htmlFor="km">
          {result && (
            <>
              <span>{result.km} km =</span> <strong>{result.miles} miles</strong>
            </>
          )}
        </output>
      </form>

      <section className="card" aria-labelledby="history-title">
        <h2 id="history-title">Last conversions</h2>
        {historyStatus === 'loading' && history.length === 0 && <p className="muted">Loading…</p>}
        {historyStatus === 'failed' && (
          <p className="error" role="alert">
            The last conversions could not be loaded.{' '}
            <button type="button" className="link" onClick={loadHistory}>
              Try again
            </button>
          </p>
        )}
        {historyStatus === 'ready' && history.length === 0 && (
          <p className="muted">No conversions yet. Your first one will appear here.</p>
        )}
        {history.length > 0 && (
          <ol>
            {history.map((conversion) => (
              <li key={conversion.id}>
                <span>
                  {conversion.km} km = <strong>{conversion.miles} miles</strong>
                </span>
                <time dateTime={conversion.createdAt}>
                  {timeFormat.format(new Date(conversion.createdAt))}
                </time>
              </li>
            ))}
          </ol>
        )}
      </section>
    </main>
  );
}
