import { useEffect, useMemo, useState } from "react";
import { api } from "../api";
import { useAuth } from "../context/AuthContext";
import CourseCard from "../components/CourseCard";

export default function Dashboard() {
  const { user } = useAuth();
  const userId = user?.userId;

  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const [category, setCategory] = useState("All");
  const [sortKey, setSortKey] = useState("match");
  const [onlyBookmarked, setOnlyBookmarked] = useState(false);

  useEffect(() => {
    async function load() {
      if (!userId) return;
      setLoading(true);
      setError(null);
      try {
        const res = await api.get(`/recommendations/${userId}`);
        setRecommendations(res.data.recommendations || []);
      } catch (err) {
        setError(err?.response?.data?.error || "Failed to load recommendations");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [userId]);

  const categories = useMemo(() => {
    const set = new Set(recommendations.map((r) => r.category).filter(Boolean));
    return ["All", ...Array.from(set)];
  }, [recommendations]);

  const filtered = useMemo(() => {
    let list = recommendations.slice();
    if (category !== "All") list = list.filter((r) => r.category === category);
    if (onlyBookmarked) list = list.filter((r) => r.bookmarked);

    list.sort((a, b) => {
      if (sortKey === "match") return b.matchPercentage - a.matchPercentage;
      if (sortKey === "confidence") return Number(b.confidence || 0) - Number(a.confidence || 0);
      if (sortKey === "popularity") return Number(b.popularity_score || 0) - Number(a.popularity_score || 0);
      return 0;
    });
    return list;
  }, [recommendations, category, sortKey, onlyBookmarked]);

  const onBookmark = async (courseId, nextBookmarked) => {
    try {
      await api.post(`/recommendations/${userId}/bookmark`, { courseId, bookmarked: nextBookmarked });
      setRecommendations((prev) =>
        prev.map((r) => (r.courseId === courseId ? { ...r, bookmarked: nextBookmarked } : r))
      );
    } catch (err) {
      // eslint-disable-next-line no-alert
      alert(err?.response?.data?.error || "Failed to update bookmark");
    }
  };

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h2>Recommendation Dashboard</h2>
          <p className="muted">
            Ranked using explainable hybrid recommendations (content + collaborative signals).
          </p>
        </div>

        <div className="filters">
          <label className="field small-field">
            Category
            <select value={category} onChange={(e) => setCategory(e.target.value)}>
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>

          <label className="field small-field">
            Sort
            <select value={sortKey} onChange={(e) => setSortKey(e.target.value)}>
              <option value="match">Match %</option>
              <option value="confidence">Confidence</option>
              <option value="popularity">Popularity</option>
            </select>
          </label>

          <label className="check-row">
            <input type="checkbox" checked={onlyBookmarked} onChange={(e) => setOnlyBookmarked(e.target.checked)} />
            Bookmarked only
          </label>
        </div>
      </div>

      {loading ? <div className="muted">Loading recommendations...</div> : null}
      {error ? <div className="alert alert-danger">{error}</div> : null}

      {!loading && !error ? (
        <div className="cards-grid">
          {filtered.map((course) => (
            <CourseCard key={course.courseId} course={course} onBookmark={onBookmark} />
          ))}
        </div>
      ) : null}
    </div>
  );
}

