import Head from "next/head";
import { useCallback, useEffect, useRef, useState } from "react";

const THRESHOLD = 110;
function clientId() {
  try {
    let id = localStorage.getItem("coy-uid");
    if (!id) {
      id = Math.random().toString(36).slice(2) + Date.now().toString(36);
      localStorage.setItem("coy-uid", id);
    }
    return id;
  } catch {
    return "default";
  }
}
const api = (url, opts = {}) =>
  fetch(url, {
    cache: "no-store",
    ...opts,
    headers: { ...(opts.headers || {}), "x-user-id": clientId() },
  }).then((r) => r.json());

async function resetDemo() {
  try {
    const r = await fetch("/api/reset", {
      method: "POST",
      cache: "no-store",
      headers: { "x-user-id": clientId() },
    });
    if (!r.ok) throw new Error("reset failed");
    location.reload();
  } catch {
    alert("Could not reset. Please try again.");
  }
}

function Card({ p, style, children, ...rest }) {
  return (
    <div className="card" style={style} {...rest}>
      <img src={p.photo} alt={p.name} draggable={false} />
      <div className="info">
        <h2>
          {p.name}, {p.age}
        </h2>
        <p className="place">{p.place}</p>
        <p className="bio">{p.bio}</p>
        <div className="tags">
          {p.interests.map((i) => (
            <span key={i}>{i}</span>
          ))}
        </div>
      </div>
      {children}
    </div>
  );
}

function Deck({ profiles, onSwipe }) {
  const top = profiles[0],
    next = profiles[1];
  const [drag, setDrag] = useState({ x: 0, y: 0 });
  const [fly, setFly] = useState(null);
  const start = useRef(null);

  const commit = useCallback(
    (action) => {
      if (fly || !top) return;
      setFly(action);
      setTimeout(() => {
        onSwipe(top, action);
        setFly(null);
        setDrag({ x: 0, y: 0 });
      }, 280);
    },
    [fly, top, onSwipe],
  );

  useEffect(() => {
    const k = (e) => {
      if (e.key === "ArrowRight") commit("like");
      if (e.key === "ArrowLeft") commit("pass");
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [commit]);

  if (!top)
    return (
      <div className="empty">
        <h2>You're all caught up</h2>
        <p>No more profiles for now. Check your matches or come back later.</p>
        <button className="ghost" onClick={resetDemo}>
          Reset demo data
        </button>
      </div>
    );

  const x = fly ? (fly === "like" ? 700 : -700) : drag.x;
  const dir = Math.max(-1, Math.min(1, x / THRESHOLD));
  const dragging = start.current && !fly;

  return (
    <div className="deck">
      <div className="stage">
        {next && (
          <Card
            key={next.id}
            p={next}
            style={{ transform: `scale(${0.94 + Math.abs(dir) * 0.06})`, opacity: 0.9 }}
          />
        )}
        <Card
          key={top.id}
          p={top}
          style={{
            transform: `translate(${x}px, ${fly ? 0 : drag.y}px) rotate(${x / 18}deg)`,
            transition: dragging ? "none" : "transform .28s ease",
            touchAction: "none",
          }}
          onPointerDown={(e) => {
            if (fly) return;
            start.current = { x: e.clientX, y: e.clientY };
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerMove={(e) => {
            if (!start.current) return;
            setDrag({ x: e.clientX - start.current.x, y: (e.clientY - start.current.y) * 0.3 });
          }}
          onPointerUp={() => {
            if (!start.current) return;
            start.current = null;
            Math.abs(drag.x) > THRESHOLD
              ? commit(drag.x > 0 ? "like" : "pass")
              : setDrag({ x: 0, y: 0 });
          }}
        >
          <div className="stamp like" style={{ opacity: Math.max(0, dir) }}>
            LIKE
          </div>
          <div className="stamp pass" style={{ opacity: Math.max(0, -dir) }}>
            PASS
          </div>
        </Card>
      </div>
      <div className="actions">
        <button className="round pass" aria-label="Pass" onClick={() => commit("pass")}>
          &#10005;
        </button>
        <button className="round like" aria-label="Like" onClick={() => commit("like")}>
          &#9829;
        </button>
      </div>
    </div>
  );
}

function Discover({ onMatch }) {
  const [feed, setFeed] = useState(null);
  useEffect(() => {
    api("/api/feed").then(setFeed);
  }, []);

  const onSwipe = async (p, action) => {
    setFeed((f) => f.filter((x) => x.id !== p.id));
    const r = await api("/api/swipe", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ profileId: p.id, action }),
    });
    if (r.match) onMatch(r.profile);
  };

  if (!feed) return <p className="loading">Loading...</p>;
  return <Deck profiles={feed} onSwipe={onSwipe} />;
}

function Matches() {
  const [list, setList] = useState(null);
  useEffect(() => {
    api("/api/matches").then(setList);
  }, []);
  if (!list) return <p className="loading">Loading...</p>;
  if (!list.length)
    return (
      <div className="empty">
        <h2>No matches yet</h2>
        <p>When you and someone else like each other, they show up here.</p>
      </div>
    );
  return (
    <div className="matches">
      {list.map((m) => (
        <div className="mrow" key={m.id}>
          <img src={m.photo} alt={m.name} />
          <div>
            <b>
              {m.name}, {m.age}
            </b>
            <span>{m.place}</span>
          </div>
        </div>
      ))}
    </div>
  );
}

export default function App() {
  const [tab, setTab] = useState("discover");
  const [match, setMatch] = useState(null);
  return (
    <>
      <Head>
        <title>Coy</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>
      <main className="app">
        <header>
          <span>coy</span>
          <button className="resetbtn" onClick={resetDemo}>
            &#8635; Reset
          </button>
        </header>
        <section className="body">
          {tab === "home" && null}
          {tab === "discover" && <Discover onMatch={setMatch} />}
          {tab === "matches" && <Matches />}
        </section>
        <nav>
          {["home", "discover", "matches"].map((t) => (
            <button key={t} className={tab === t ? "on" : ""} onClick={() => setTab(t)}>
              {t[0].toUpperCase() + t.slice(1)}
            </button>
          ))}
        </nav>
        {match && (
          <div className="overlay">
            <h1>It's a match!</h1>
            <img src={match.photo} alt={match.name} />
            <p>You and {match.name} liked each other.</p>
            <button
              className="primary"
              onClick={() => {
                setMatch(null);
                setTab("matches");
              }}
            >
              View matches
            </button>
            <button className="ghost" onClick={() => setMatch(null)}>
              Keep swiping
            </button>
          </div>
        )}
      </main>
    </>
  );
}
