import { useEffect, useState } from "react";

function App() {
  const [pokemon, setPokemon] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const [search, setSearch] = useState("");
  const [type, setType] = useState("");
  const [page, setPage] = useState(0);

  const [selected, setSelected] = useState(null);

  const [favorites, setFavorites] = useState(() => {
    try {
      const saved = localStorage.getItem("fav");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const toggleFavorite = (poke) => {
    const exists = favorites.some((p) => p.id === poke.id);

    let updated;
    if (exists) {
      updated = favorites.filter((p) => p.id !== poke.id);
    } else {
      updated = [...favorites, poke];
    }

    setFavorites(updated);
    localStorage.setItem("fav", JSON.stringify(updated));
  };

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError(null);

      try {
        const res = await fetch(
          `https://pokeapi.co/api/v2/pokemon?limit=20&offset=${page * 20}`
        );

        if (!res.ok) throw new Error("Network error");

        const data = await res.json();

        const list = await Promise.all(
          (data.results || []).map(async (item) => {
            try {
              const r = await fetch(item.url);
              if (!r.ok) return null;
              return await r.json();
            } catch {
              return null;
            }
          })
        );

        setPokemon(list.filter(Boolean));
      } catch (e) {
        setError("Failed to load Pokémon");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [page]);

  const filteredPokemon = (pokemon || [])
    .filter((p) =>
      p?.name?.toLowerCase().includes(search.toLowerCase())
    )
    .filter((p) => {
      if (!type) return true;
      if (!p || !p.types) return false;
      return p.types.some((t) => t.type.name === type);
    });

  return (
    <div style={{ padding: "20px" }}>
      <h1>Pokedex Lite</h1>

      <input
        type="text"
        placeholder="Search..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        style={{ padding: "8px", width: "180px" }}
      />

      <select
        value={type}
        onChange={(e) => setType(e.target.value)}
        style={{ padding: "8px", marginLeft: "10px" }}
      >
        <option value="">All</option>
        <option value="fire">Fire</option>
        <option value="water">Water</option>
        <option value="grass">Grass</option>
        <option value="electric">Electric</option>
      </select>

      {loading && <p>Loading...</p>}
      {error && <p style={{ color: "red" }}>{error}</p>}

      <p>Loaded: {pokemon.length}</p>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(140px, 1fr))",
          gap: "12px",
          marginTop: "20px",
        }}
      >
        {filteredPokemon.map((p) => (
          <div
            key={p.id}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = "translateY(-5px)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = "translateY(0)";
            }}
          >
            <img
              src={p?.sprites?.front_default}
              alt={p?.name}
            />

            <p style={{ textTransform: "capitalize", fontWeight: "bold" }}>
              {p.name}
            </p>

            <button onClick={() => setSelected(p)}>
              View
            </button>

            <br />

            <button onClick={() => toggleFavorite(p)}>
              {favorites.some((f) => f.id === p.id)
                ? "❤️"
                : "🤍"}
            </button>
          </div>
        ))}
      </div>

      <div style={{ marginTop: "20px" }}>
        <button
          onClick={() => setPage((prev) => prev - 1)}
          disabled={page === 0}
        >
          Prev
        </button>

        <button onClick={() => setPage((prev) => prev + 1)}>
          Next
        </button>
      </div>

      {selected && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.5)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <div style={{ background: "#fff", padding: "20px" }}>
            <h2 style={{ textTransform: "capitalize" }}>
              {selected.name}
            </h2>

            <img
              src={selected?.sprites?.front_default}
              alt={selected?.name}
            />

            <p>HP: {selected?.stats?.[0]?.base_stat}</p>
            <p>Attack: {selected?.stats?.[1]?.base_stat}</p>

            <button onClick={() => setSelected(null)}>
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;