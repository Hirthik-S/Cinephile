import { useState, useEffect, useRef } from "react";

const API_KEY = import.meta.env.VITE_TMDB_API_KEY || "8265bd1679663a7ea12ac168da84d2e8";
const BASE_URL = "https://api.themoviedb.org/3";
const IMG_BASE = "https://image.tmdb.org/t/p/w500";

export default function SearchPanel({ onClose, onAddWatched, onAddPlanned, watchedIds, plannedIds }) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [trending, setTrending] = useState([]);
  const debounceRef = useRef(null);

  useEffect(() => {
    fetchTrending();
  }, []);

  const fetchTrending = async () => {
    try {
      const res = await fetch(`${BASE_URL}/trending/movie/week?api_key=${API_KEY}`);
      const data = await res.json();
      setTrending(data.results?.slice(0, 8) || []);
    } catch {}
  };

  useEffect(() => {
    if (!query.trim()) { setResults([]); return; }
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => searchMovies(query), 400);
  }, [query]);

  const searchMovies = async (q) => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`${BASE_URL}/search/movie?api_key=${API_KEY}&query=${encodeURIComponent(q)}&include_adult=false`);
      const data = await res.json();
      if (data.results) setResults(data.results.slice(0, 15));
      else setError("No results found.");
    } catch {
      setError("Failed to fetch. Check API key.");
    }
    setLoading(false);
  };

  const formatMovie = (m) => ({
    id: m.id,
    title: m.title,
    year: m.release_date?.slice(0, 4) || "N/A",
    poster: m.poster_path ? `${IMG_BASE}${m.poster_path}` : null,
    rating: m.vote_average?.toFixed(1) || "N/A",
    overview: m.overview,
    genres: m.genre_ids,
  });

  const displayMovies = query.trim() ? results : trending;

  return (
    <div className="search-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="search-panel">
        <div className="search-header">
          <h2>Search Movies</h2>
          <button className="close-btn" onClick={onClose}>✕</button>
        </div>

        <div className="search-input-wrap">
          <span className="search-icon">🔍</span>
          <input
            autoFocus
            className="search-input"
            placeholder="Search TMDB for any movie..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          {query && <button className="clear-btn" onClick={() => setQuery("")}>✕</button>}
        </div>

        {!query && <p className="trending-label">🔥 Trending This Week</p>}
        {error && <p className="search-error">{error}</p>}

        <div className="search-results">
          {loading && (
            <div className="search-loading">
              <div className="spinner" />
              <span>Searching...</span>
            </div>
          )}
          {!loading && displayMovies.map((m) => {
            const movie = formatMovie(m);
            const isWatched = watchedIds.includes(movie.id);
            const isPlanned = plannedIds.includes(movie.id);
            return (
              <div key={movie.id} className="search-result-item">
                <div className="result-poster">
                  {movie.poster ? (
                    <img src={movie.poster} alt={movie.title} />
                  ) : (
                    <div className="no-poster">🎞</div>
                  )}
                </div>
                <div className="result-info">
                  <h4 className="result-title">{movie.title}</h4>
                  <div className="result-meta">
                    <span className="result-year">{movie.year}</span>
                    {movie.rating !== "N/A" && (
                      <span className="result-rating">⭐ {movie.rating}</span>
                    )}
                  </div>
                  {movie.overview && (
                    <p className="result-overview">{movie.overview.slice(0, 100)}...</p>
                  )}
                </div>
                <div className="result-actions">
                  {isWatched ? (
                    <span className="status-badge watched-badge">✓ Watched</span>
                  ) : isPlanned ? (
                    <span className="status-badge planned-badge">📌 Listed</span>
                  ) : (
                    <>
                      <button className="btn-watched" onClick={() => onAddWatched(movie)}>
                        ✓ Watched
                      </button>
                      <button className="btn-plan" onClick={() => onAddPlanned(movie)}>
                        + Watchlist
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })}
          {!loading && !query && displayMovies.length === 0 && (
            <p className="no-results">Could not load trending movies.</p>
          )}
          {!loading && query && displayMovies.length === 0 && !error && (
            <p className="no-results">No movies found for "{query}"</p>
          )}
        </div>
      </div>
    </div>
  );
}
