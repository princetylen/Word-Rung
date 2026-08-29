import { useMemo, useState } from "react"
import {
  getPuzzle,
  hintFrom,
  isValidWord,
  puzzleNumber,
  todayKey,
  differsByOne,
} from "../../lib/ladder"
import {
  loadStats,
  recordDailySolve,
} from "../../lib/stats"

type Mode = "daily" | "practice"

type WordRungProps = {
  initialMode?: Mode
}

export function WordRung({
  initialMode = "daily",
}: WordRungProps) {
  const [mode, setMode] =
    useState<Mode>(initialMode)

  const [practiceSeed, setPracticeSeed] =
    useState(
      () =>
        "practice-" +
        Math.random()
          .toString(36)
          .slice(2)
    )

  const [stats, setStats] =
    useState(() => loadStats())

  const puzzle = useMemo(() => {
    return getPuzzle(
      mode === "daily"
        ? todayKey()
        : practiceSeed
    )
  }, [mode, practiceSeed])

  const [chain, setChain] =
    useState<string[]>([
      puzzle.start,
    ])

  const [guess, setGuess] =
    useState("")

  const [message, setMessage] =
    useState("")

  const [solved, setSolved] =
    useState(false)

  const current =
    chain[chain.length - 1]

  const moves =
    chain.length - 1

  function resetForPuzzle() {
    setChain([puzzle.start])
    setGuess("")
    setMessage("")
    setSolved(false)
  }

  function chooseDaily() {
    setMode("daily")

    setTimeout(() => {
      resetForPuzzle()
    }, 0)
  }

  function choosePractice() {
    setPracticeSeed(
      "practice-" +
        Math.random()
          .toString(36)
          .slice(2, 10)
    )

    setMode("practice")

    setTimeout(() => {
      resetForPuzzle()
    }, 0)
  }

  function submit() {
    const word =
      guess.trim().toUpperCase()

    if (word.length !== 4) {
      setMessage(
        "Your word must have four letters."
      )
      return
    }

    if (!isValidWord(word)) {
      setMessage(
        `"${word}" isn't in the word list.`
      )
      return
    }

    if (word === current) {
      setMessage(
        "Choose a different word."
      )
      return
    }

    if (
      !differsByOne(
        current,
        word
      )
    ) {
      setMessage(
        "Your new word must change exactly one letter from the previous word."
      )
      return
    }

    if (chain.includes(word)) {
      setMessage(
        "You've already used that word."
      )
      return
    }

    const nextChain = [
      ...chain,
      word,
    ]

    setChain(nextChain)
    setGuess("")
    setMessage("Nice move.")

    if (word === puzzle.target) {
      setSolved(true)
      setMessage(
        "Rung complete! 🎉"
      )

      if (mode === "daily") {
        const updatedStats =
          recordDailySolve(
            todayKey(),
            moves + 1,
            puzzle.par
          )

        setStats(updatedStats)
      }
    }
  }

  function undo() {
    if (
      chain.length <= 1 ||
      solved
    ) {
      return
    }

    setChain(
      chain.slice(0, -1)
    )

    setMessage("")
  }

  function hint() {
    const hint =
      hintFrom(
        current,
        puzzle.target
      )

    if (!hint) {
      setMessage(
        "No hint available."
      )
      return
    }

    setMessage(
      `💡 Hint: the ${
        hint.position + 1
      }${
        hint.position + 1 === 1
          ? "st"
          : hint.position + 1 === 2
            ? "nd"
            : hint.position + 1 === 3
              ? "rd"
              : "th"
      } letter should be "${hint.letter}".`
    )
  }

  function handleKey(key: string) {
    if (solved) {
      return
    }

    if (key === "ENTER") {
      submit()
      return
    }

    if (key === "DEL") {
      setGuess(
        (value) =>
          value.slice(0, -1)
      )
      return
    }

    if (/^[A-Z]$/.test(key)) {
      setGuess(
        (value) =>
          value.length < 4
            ? value + key
            : value
      )
    }
  }

  if (solved) {
    const rating =
      moves <= puzzle.par
        ? "Perfect ladder"
        : moves <= puzzle.par + 2
          ? "Nicely climbed"
          : "Solved"

    return (
      <main className="app">
        <header className="header">
          <div>
            <p className="eyebrow">
              WORD RUNG
            </p>

            <h1>
              Rung Complete
            </h1>
          </div>

          <div className="streak">
            🔥 {stats.streak}
          </div>
        </header>

        <section className="game">
          <div className="win-card">
            <p className="puzzle-label">
              {mode === "daily"
                ? `DAILY #${puzzleNumber(
                    todayKey()
                  )}`
                : "PRACTICE"}
            </p>

            <h2>
              {rating}
            </h2>

            <p>
              {moves} moves · Par{" "}
              {puzzle.par}
            </p>

            <div className="completed-chain">
              {chain.map(
                (word) => (
                  <span key={word}>
                    {word}
                  </span>
                )
              )}
            </div>

            <div className="controls">
              <button
                className="play-button"
                onClick={
                  choosePractice
                }
              >
                NEXT PRACTICE
              </button>

              <button
                className="secondary-button"
                onClick={
                  chooseDaily
                }
              >
                DAILY
              </button>
            </div>
          </div>
        </section>
      </main>
    )
  }

  return (
    <main className="app">
      <header className="header">
        <div>
          <p className="eyebrow">
            {mode === "daily"
              ? `DAILY #${puzzleNumber(
                  todayKey()
                )}`
              : "PRACTICE MODE"}
          </p>

          <h1>
            Word Rung
          </h1>
        </div>

        <div className="streak">
          🔥 {stats.streak}
        </div>
      </header>

      <nav className="mode-switch">
        <button
          className={
            mode === "daily"
              ? "mode active"
              : "mode"
          }
          onClick={
            chooseDaily
          }
        >
          Daily
        </button>

        <button
          className={
            mode === "practice"
              ? "mode active"
              : "mode"
          }
          onClick={
            choosePractice
          }
        >
          Practice
        </button>
      </nav>

      <section className="game">
        <div className="score-line">
          <span>
            Par {puzzle.par}
          </span>

          <span>
            Moves {moves}
          </span>
        </div>

        <div className="ladder">
          {chain.map(
            (word, index) => (
              <div
                key={`${word}-${index}`}
              >
                {index > 0 && (
                  <div className="arrow">
                    ↓
                  </div>
                )}

                <div className="word start">
                  {word}
                </div>
              </div>
            )
          )}

          <div className="arrow">
            ↓
          </div>

          <input
            className="word empty"
            value={guess}
            maxLength={4}
            autoFocus
            placeholder="_ _ _ _"
            onChange={(event) =>
              setGuess(
                event.target.value
                  .replace(
                    /[^a-zA-Z]/g,
                    ""
                  )
                  .toUpperCase()
              )
            }
            onKeyDown={(event) => {
              if (
                event.key ===
                "Enter"
              ) {
                submit()
              }
            }}
          />

          <div className="arrow">
            ↓
          </div>

          <div className="word target">
            {puzzle.target}
          </div>
        </div>

        <p className="instructions">
          Change the whole word by one
          letter at a time.
        </p>

        <p className="message">
          {message}
        </p>

        <div className="controls">
          <button
            className="secondary-button"
            onClick={undo}
          >
            UNDO
          </button>

          <button
            className="secondary-button"
            onClick={hint}
          >
            HINT
          </button>

          <button
            className="play-button"
            onClick={submit}
          >
            ENTER
          </button>
        </div>

        <div className="keyboard">
          {[
            "QWERTYUIOP",
            "ASDFGHJKL",
            "ZXCVBNM",
          ].map((row) => (
            <div
              className="keyboard-row"
              key={row}
            >
              {row
                .split("")
                .map((key) => (
                  <button
                    key={key}
                    onClick={() =>
                      handleKey(key)
                    }
                  >
                    {key}
                  </button>
                ))}
            </div>
          ))}

          <div className="keyboard-row">
            <button
              className="wide-key"
              onClick={() =>
                handleKey("DEL")
              }
            >
              DEL
            </button>

            <button
              className="wide-key"
              onClick={() =>
                handleKey("ENTER")
              }
            >
              ENTER
            </button>
          </div>
        </div>
      </section>

      <footer>
        <span>
          {mode === "daily"
            ? "Today's puzzle"
            : "Unlimited practice"}
        </span>

        <span>
          {moves} moves
        </span>
      </footer>
    </main>
  )
}