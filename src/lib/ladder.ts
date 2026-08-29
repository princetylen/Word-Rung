import {
  WORD_SET,
  WORD_LIST,
} from "./words"

export type Puzzle = {
  id: string
  start: string
  target: string
  par: number
  solution: string[]
}

export type Hint = {
  word: string
  position: number
  letter: string
}

export function isValidWord(
  word: string
) {
  return WORD_SET.has(
    word.toUpperCase()
  )
}

export function differsByOne(
  a: string,
  b: string
) {
  if (a.length !== b.length) {
    return false
  }

  let differences = 0

  for (
    let i = 0;
    i < a.length;
    i++
  ) {
    if (a[i] !== b[i]) {
      differences++
    }
  }

  return differences === 1
}

export function neighbors(
  word: string
) {
  return WORD_LIST.filter(
    (candidate) =>
      differsByOne(
        word,
        candidate
      )
  )
}

export function shortestPath(
  from: string,
  to: string
): string[] | null {
  const start =
    from.toUpperCase()

  const target =
    to.toUpperCase()

  const queue: string[][] = [
    [start],
  ]

  const visited =
    new Set([start])

  while (queue.length > 0) {
    const path =
      queue.shift()!

    const current =
      path[path.length - 1]

    if (
      current === target
    ) {
      return path
    }

    for (
      const next of neighbors(
        current
      )
    ) {
      if (
        visited.has(next)
      ) {
        continue
      }

      visited.add(next)

      queue.push([
        ...path,
        next,
      ])
    }
  }

  return null
}

function seededRandom(
  seed: string
) {
  let hash = 0

  for (
    let i = 0;
    i < seed.length;
    i++
  ) {
    hash =
      (hash * 31 +
        seed.charCodeAt(i)) >>>
      0
  }

  return () => {
    hash += 0x6d2b79f5

    let t = hash

    t = Math.imul(
      t ^ (t >>> 15),
      t | 1
    )

    t ^=
      t +
      Math.imul(
        t ^ (t >>> 7),
        t | 61
      )

    return (
      ((t ^
        (t >>> 14)) >>>
        0) /
      4294967296
    )
  }
}

export function getPuzzle(
  seed: string
): Puzzle {
  const random =
    seededRandom(seed)

  const possibleStarts =
    WORD_LIST.filter(
      (word) =>
        neighbors(word)
          .length >= 2
    )

  for (
    let attempt = 0;
    attempt < 100;
    attempt++
  ) {
    const start =
      possibleStarts[
        Math.floor(
          random() *
            possibleStarts.length
        )
      ]

    const candidates =
      WORD_LIST
        .map((word) => ({
          word,
          solution:
            shortestPath(
              start,
              word
            ),
        }))
        .filter(
          (item) =>
            item.solution &&
            item.solution.length >=
              5 &&
            item.solution.length <=
              8
        )

    if (
      candidates.length === 0
    ) {
      continue
    }

    const chosen =
      candidates[
        Math.floor(
          random() *
            candidates.length
        )
      ]

    return {
      id: seed,
      start,
      target: chosen.word,
      solution:
        chosen.solution!,
      par:
        chosen.solution!
          .length - 1,
    }
  }

  return {
    id: seed,
    start: "PATH",
    target: "KISS",
    solution: [
      "PATH",
      "PITH",
      "PITS",
      "KITS",
      "KISS",
    ],
    par: 4,
  }
}

export function todayKey() {
  return new Date()
    .toISOString()
    .slice(0, 10)
}

export function puzzleNumber(
  key: string
) {
  const start =
    new Date(
      "2026-01-01T00:00:00Z"
    )

  const date =
    new Date(
      `${key}T00:00:00Z`
    )

  const difference =
    date.getTime() -
    start.getTime()

  return (
    Math.floor(
      difference / 86400000
    ) + 1
  )
}

export function hintFrom(
  current: string,
  target: string
): Hint | null {
  const solution =
    shortestPath(
      current,
      target
    )

  if (
    !solution ||
    solution.length < 2
  ) {
    return null
  }

  const next =
    solution[1]

  let position = -1

  for (
    let i = 0;
    i < current.length;
    i++
  ) {
    if (
      current[i] !==
      next[i]
    ) {
      position = i
      break
    }
  }

  if (position === -1) {
    return null
  }

  return {
    word: next,
    position,
    letter: next[position],
  }
}