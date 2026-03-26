import { useState, useEffect } from "react";
import SearchPanel from "./SearchPanel";
import MovieCard from "./MovieCard";
import MovieModal from "./MovieModal";

const TABS = ["All", "Watched", "Plan to Watch"];

export default function Dashboard({ user, onLogout }) {
  const [activeTab, setActiveTab] = useState("All");
  const [showSearch, setShowSearch] = useState(false);
  const [selectedMovie, setSelectedMovie] = useState(null);
  const [lists, setLists] = useState({ watched: [], planned: [] });
  const [notification, setNotification] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");

  const storageKey = `cinelist_data_${user.email}`;

  useEffect(() => {
    const saved = localStorage.getItem(storageKey);
    if (saved) setLists(JSON.parse(saved));
  }, [storageKey]);

  const saveToStorage = (newLists) => {
    localStorage.setItem(storageKey, JSON.stringify(newLists));
    setLists(newLists);
  };

  const showNotif = (msg) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 2500);
  };

  const addToWatched = (movie) => {
    const alreadyWatched = lists.watched.find((m) => m.id === movie.id);
    if (alreadyWatched) { showNotif("Already in Watched list!"); return; }
    const newPlanned = lists.planned.filter((m) => m.id !== movie.id);
    const newLists = {
      watched: [{ ...movie, addedAt: new Date().toISOString() }, ...lists.watched],
      planned: newPlanned,
    };
    saveToStorage(newLists);
    showNotif(`"${movie.title}" added to Watched! 🎬`);
  };

  const addToPlanned = (movie) => {
    const alreadyPlanned = lists.planned.find((m) => m.id === movie.id);
    const alreadyWatched = lists.watched.find((m) => m.id === movie.id);
    if (alreadyPlanned) { showNotif("Already in your watchlist!"); return; }
    if (alreadyWatched) { showNotif("You already watched this!"); return; }
    const newLists = {
      ...lists,
      planned: [{ ...movie, addedAt: new Date().toISOString() }, ...lists.planned],
    };
    saveToStorage(newLists);
    showNotif(`"${movie.title}" added to Watchlist! 📌`);
  };

  const removeFromList = (movieId, listType) => {
    const newLists = {
      ...lists,
      [listType]: lists[listType].filter((m) => m.id !== movieId),
    };
    saveToStorage(newLists);
    showNotif("Removed from list.");
  };

  const markAsWatched = (movie) => {
    addToWatched(movie);
  };

  const getDisplayList = () => {
    const all = [
      ...lists.watched.map((m) => ({ ...m, listType: "watched" })),
      ...lists.planned.map((m) => ({ ...m, listType: "planned" })),
    ];
    all.sort((a, b) => new Date(b.addedAt) - new Date(a.addedAt));

    let filtered = all;
    if (activeTab === "Watched") filtered = lists.watched.map((m) => ({ ...m, listType: "watched" }));
    if (activeTab === "Plan to Watch") filtered = lists.planned.map((m) => ({ ...m, listType: "planned" }));

    if (searchQuery) {
      filtered = filtered.filter((m) =>
        m.title.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    return filtered;
  };

  const displayList = getDisplayList();

  return (
    <div className="dashboard">
      {/* Navbar */}
      <nav className="navbar">
        <div className="nav-brand">
          <span>🎬</span>
          <span className="nav-logo-text">CineList</span>
        </div>
        <div className="nav-center">
          <input
            className="nav-search"
            placeholder="Search your lists..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <div className="nav-right">
          <button className="btn-add-movie" onClick={() => setShowSearch(true)}>
            + Add Movie
          </button>
          <div className="nav-user">
            <span className="user-avatar">{user.username[0].toUpperCase()}</span>
            <span className="user-name">{user.username}</span>
          </div>
          <button className="btn-logout" onClick={onLogout}>Logout</button>
        </div>
      </nav>

      {/* Stats Bar */}
      <div className="stats-bar">
        <div className="stat-item">
          <span className="stat-number">{lists.watched.length}</span>
          <span className="stat-label">Films Watched</span>
        </div>
        <div className="stat-divider" />
        <div className="stat-item">
          <span className="stat-number">{lists.planned.length}</span>
          <span className="stat-label">On Watchlist</span>
        </div>
        <div className="stat-divider" />
        <div className="stat-item">
          <span className="stat-number">{lists.watched.length + lists.planned.length}</span>
          <span className="stat-label">Total Movies</span>
        </div>
      </div>

      {/* Tabs */}
      <div className="tabs-row">
        {TABS.map((tab) => (
          <button
            key={tab}
            className={`tab-pill ${activeTab === tab ? "active" : ""}`}
            onClick={() => setActiveTab(tab)}
          >
            {tab}
            {tab === "Watched" && lists.watched.length > 0 && (
              <span className="tab-count">{lists.watched.length}</span>
            )}
            {tab === "Plan to Watch" && lists.planned.length > 0 && (
              <span className="tab-count">{lists.planned.length}</span>
            )}
          </button>
        ))}
      </div>

      {/* Movie Grid */}
      <div className="movies-grid-container">
        {displayList.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">
              {activeTab === "Watched" ? "🎥" : activeTab === "Plan to Watch" ? "📋" : "🍿"}
            </div>
            <h3>
              {activeTab === "Watched"
                ? "No watched movies yet"
                : activeTab === "Plan to Watch"
                ? "Your watchlist is empty"
                : "Start building your film universe"}
            </h3>
            <p>Click "+ Add Movie" to search and add films</p>
            <button className="btn-add-movie" onClick={() => setShowSearch(true)}>
              + Add Movie
            </button>
          </div>
        ) : (
          <div className="movies-grid">
            {displayList.map((movie) => (
              <MovieCard
                key={`${movie.id}-${movie.listType}`}
                movie={movie}
                onView={() => setSelectedMovie(movie)}
                onRemove={() => removeFromList(movie.id, movie.listType)}
                onMarkWatched={movie.listType === "planned" ? () => markAsWatched(movie) : null}
              />
            ))}
          </div>
        )}
      </div>

      {/* Search Panel */}
      {showSearch && (
        <SearchPanel
          onClose={() => setShowSearch(false)}
          onAddWatched={addToWatched}
          onAddPlanned={addToPlanned}
          watchedIds={lists.watched.map((m) => m.id)}
          plannedIds={lists.planned.map((m) => m.id)}
        />
      )}

      {/* Movie Modal */}
      {selectedMovie && (
        <MovieModal
          movie={selectedMovie}
          onClose={() => setSelectedMovie(null)}
          onMarkWatched={
            selectedMovie.listType === "planned"
              ? () => { markAsWatched(selectedMovie); setSelectedMovie(null); }
              : null
          }
          onRemove={() => {
            removeFromList(selectedMovie.id, selectedMovie.listType);
            setSelectedMovie(null);
          }}
        />
      )}

      {/* Notification */}
      {notification && <div className="notification">{notification}</div>}
    </div>
  );
}
