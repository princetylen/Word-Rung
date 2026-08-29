import { useState } from "react"
import { WordRung } from "./components/game/WordRung"
import { loadStats } from "./lib/stats"

type Screen = "home" | "game" | "stats"
type Mode = "daily" | "practice"

function App() {
  const [screen, setScreen] =
    useState<Screen>("home")

  const [mode, setMode] =
    useState<Mode>("daily")

  const [stats, setStats] =
    useState(() => loadStats())

  function startGame(selectedMode: Mode) {
    setMode(selectedMode)
    setScreen("game")
  }

  function openStats() {
    setStats(loadStats())
    setScreen("stats")
  }

  if (screen === "game") {
    return (
      <div className="game-screen">
        <button
          className="home-button"
          type="button"
          onClick={() => setScreen("home")}
        >
          ← HOME
        </button>

        <WordRung
          initialMode={mode}
        />
      </div>
    )
  }

  if (screen === "stats") {
    const winRate =
      stats.played > 0
        ? Math.round(
            (stats.solved /
              stats.played) *
              100
          )
        : 0

    return (
      <main className="app stats-screen">
        <section className="stats-content">

          <button
            className="home-button"
            type="button"
            onClick={() =>
              setScreen("home")
            }
          >
            ← HOME
          </button>

          <p className="eyebrow">
            WORD RUNG
          </p>

          <h1>
            Your Stats
          </h1>

          <div className="stats-grid">

            <div className="stat-card">
              <span className="stat-icon">
                🔥
              </span>

              <strong>
                {stats.streak}
              </strong>

              <span>
                Current Streak
              </span>
            </div>

            <div className="stat-card">
              <span className="stat-icon">
                🏆
              </span>

              <strong>
                {stats.best}
              </strong>

              <span>
                Best Streak
              </span>
            </div>

            <div className="stat-card">
              <span className="stat-icon">
                🎮
              </span>

              <strong>
                {stats.played}
              </strong>

              <span>
                Played
              </span>
            </div>

            <div className="stat-card">
              <span className="stat-icon">
                ✓
              </span>

              <strong>
                {stats.solved}
              </strong>

              <span>
                Solved
              </span>
            </div>

            <div className="stat-card">
              <span className="stat-icon">
                ⭐
              </span>

              <strong>
                {stats.perfect}
              </strong>

              <span>
                Perfect
              </span>
            </div>

            <div className="stat-card">
              <span className="stat-icon">
                %
              </span>

              <strong>
                {winRate}%
              </strong>

              <span>
                Win Rate
              </span>
            </div>

          </div>

        </section>

        <footer>
          <span>
            WORD RUNG
          </span>

          <span>
            Keep climbing.
          </span>
        </footer>
      </main>
    )
  }

  return (
    <main className="app home-screen">
      <section className="home-content">

        <p className="eyebrow">
          WORD RUNG
        </p>

        <h1>
          Word Rung
        </h1>

        <p className="home-tagline">
          Change one letter at a time.
        </p>

        <div className="home-buttons">

          <button
            className="play-button"
            type="button"
            onClick={() =>
              startGame("daily")
            }
          >
            DAILY
          </button>

          <button
            className="secondary-button"
            type="button"
            onClick={() =>
              startGame("practice")
            }
          >
            PRACTICE
          </button>

          <button
            className="secondary-button"
            type="button"
            onClick={openStats}
          >
            STATS
          </button>

        </div>

        <div className="how-to">
          <h2>
            How to Play
          </h2>

          <p>
            Start with the first word.
          </p>

          <p>
            Change one letter to make
            another valid four-letter word.
          </p>

          <p>
            Keep going until you reach
            the target word.
          </p>
        </div>

      </section>

      <footer>
        <span>
          WORD RUNG
        </span>

        <span>
          Find the path.
        </span>
      </footer>

    </main>
  )
}

export default App