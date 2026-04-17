'use client'

import Image from 'next/image'
import { useState, useEffect, useCallback, useRef } from 'react'

type Character = {
  id: number
  name: string
  img: string
  hint: string
  color: string
}

type GameRecord = {
  date: string
  score: number
  total: number
  playerName: string
}

type GameState = 'home' | 'playing' | 'feedback' | 'results'

const CHARACTERS: Character[] = [
  { id: 1,  name: 'Nick Wilde',        img: '/characters/nick.png',        hint: 'Soy un zorro muy astuto y divertido',                    color: '#a05a24' },
  { id: 2,  name: 'Judy Hopps',        img: '/characters/judy.png',        hint: 'Soy la primera coneja policía de Zootopia',               color: '#6a4e8a' },
  { id: 3,  name: 'Jefe Bogo',         img: '/characters/bogo.png',        hint: 'Soy el jefe búfalo de la policía',                        color: '#3d5c7a' },
  { id: 4,  name: 'Sr. Grande',        img: '/characters/mrbig.png',       hint: 'Soy el jefe más pequeño pero más poderoso',               color: '#4a6070' },
  { id: 5,  name: 'Flash',             img: '/characters/flash.png',       hint: 'Soy un perezoso muy, muy, muuuy lento',                   color: '#3d5e3a' },
  { id: 6,  name: 'Gazelle',           img: '/characters/gazelle.png',     hint: 'Soy la cantante más famosa de Zootopia',                  color: '#8a6040' },
  { id: 7,  name: 'Clawhauser',         img: '/characters/clawhauser.png',  hint: 'Soy el guepardo recepcionista de la policía',             color: '#8a6e20' },
  { id: 8,  name: 'Alcalde Lionheart', img: '/characters/lionheart.png',   hint: 'Soy el alcalde con una melena muy grande',                color: '#8a6e1a' },
  { id: 9,  name: 'Bellwether',        img: '/characters/bellwether.png',  hint: 'Soy la vicealcaldesa con lana muy blanca',                color: '#4a6a4a' },
  { id: 10, name: 'Yax',               img: '/characters/yax.png',         hint: 'Soy el yak del club naturista',                          color: '#4a3e30' },
  { id: 11, name: 'Finnick',           img: '/characters/finnick.png',     hint: 'Soy un zorrito pequeño, amigo de Nick',                  color: '#7a4a18' },
  { id: 12, name: 'Koslov',            img: '/characters/koslov.png',      hint: 'Soy el enorme oso polar guardaespaldas del Sr. Grande',   color: '#4a5a6a' },
  { id: 13, name: 'Duke Weaselton',    img: '/characters/weaselton.png',   hint: 'Soy la comadreja que vende DVDs piratas en la calle',     color: '#3a3040' },
  { id: 14, name: 'Fru Fru',           img: '/characters/frufru.png',      hint: 'Soy la hija pequeñita del Sr. Grande',                   color: '#7a4a5a' },
  { id: 15, name: 'Nangi',             img: '/characters/nangi.png',       hint: 'Soy la elefante profesora de yoga del spa',              color: '#4a6040' },
  { id: 16, name: 'Bonnie Hopps',      img: '/characters/bonnie.png',      hint: 'Soy la mamá coneja de Judy',                             color: '#6a4a7a' },
  { id: 17, name: 'Stu Hopps',         img: '/characters/stu.png',         hint: 'Soy el papá conejo de Judy, cultivador de moras',        color: '#4a6a3a' },
  { id: 18, name: 'Sra. Otterton',     img: '/characters/otterton.png',    hint: 'Soy la nutria que fue a buscar a su esposo desaparecido', color: '#3a5a5a' },
  { id: 19, name: 'Delgato',           img: '/characters/delgato.png',     hint: 'Soy el oficial león de la policía de Zootopia',          color: '#6a5030' },
  { id: 20, name: 'Peter Moosebridge', img: '/characters/moosebridge.png', hint: 'Soy el alce presentador de noticias en la televisión',   color: '#3a4a5a' },
]

/* ── utils ── */
function shuffle<T>(arr: T[]): T[] {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

function getWrongOptions(correct: Character, all: Character[]): Character[] {
  return shuffle(all.filter((c) => c.id !== correct.id)).slice(0, 3)
}

function saveRecord(record: GameRecord) {
  const existing: GameRecord[] = JSON.parse(localStorage.getItem('zootopia-records') ?? '[]')
  existing.unshift(record)
  localStorage.setItem('zootopia-records', JSON.stringify(existing.slice(0, 20)))
}

function loadRecords(): GameRecord[] {
  try {
    return JSON.parse(localStorage.getItem('zootopia-records') ?? '[]')
  } catch {
    return []
  }
}

function exportJSON(records: GameRecord[]) {
  const blob = new Blob([JSON.stringify(records, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = 'zootopia-records.json'
  a.click()
  URL.revokeObjectURL(url)
}

/* ── Root component ── */
export default function ZootopiaGame() {
  const [gameState, setGameState] = useState<GameState>('home')
  const [queue, setQueue]         = useState<Character[]>([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [options, setOptions]     = useState<Character[]>([])
  const [selected, setSelected]   = useState<Character | null>(null)
  const [score, setScore]         = useState(0)
  const [records, setRecords]     = useState<GameRecord[]>([])
  const [playerName, setPlayerName] = useState('Mi hijo')
  const [animKey, setAnimKey]     = useState(0)

  useEffect(() => {
    setRecords(loadRecords())
    const saved = localStorage.getItem('zootopia-player')
    if (saved) setPlayerName(saved)
  }, [])

  const startGame = useCallback(() => {
    const shuffled = shuffle(CHARACTERS).slice(0, 10)
    setQueue(shuffled)
    setCurrentIndex(0)
    setOptions(shuffle([shuffled[0], ...getWrongOptions(shuffled[0], CHARACTERS)]))
    setSelected(null)
    setScore(0)
    setAnimKey((k) => k + 1)
    setGameState('playing')
  }, [])

  const handleAnswer = useCallback(
    (choice: Character) => {
      if (gameState !== 'playing') return
      setSelected(choice)
      if (choice.id === queue[currentIndex].id) setScore((s) => s + 1)
      setGameState('feedback')
    },
    [gameState, queue, currentIndex],
  )

  const nextQuestion = useCallback(() => {
    const next = currentIndex + 1
    if (next >= queue.length) {
      saveRecord({
        date: new Date().toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit', year: 'numeric' }),
        score,
        total: queue.length,
        playerName,
      })
      setRecords(loadRecords())
      setGameState('results')
      return
    }
    const nextChar = queue[next]
    setCurrentIndex(next)
    setOptions(shuffle([nextChar, ...getWrongOptions(nextChar, CHARACTERS)]))
    setSelected(null)
    setAnimKey((k) => k + 1)
    setGameState('playing')
  }, [currentIndex, queue, score, playerName])

  const savePlayerName = useCallback((name: string) => {
    setPlayerName(name)
    localStorage.setItem('zootopia-player', name)
  }, [])

  const clearHistory = useCallback(() => {
    localStorage.removeItem('zootopia-records')
    setRecords([])
  }, [])

  if (gameState === 'home') {
    return <HomeScreen playerName={playerName} records={records} onStart={startGame} onNameChange={savePlayerName} onExport={() => exportJSON(records)} onClearHistory={clearHistory} />
  }

  if (gameState === 'results') {
    return <ResultsScreen score={score} total={queue.length} playerName={playerName} onPlayAgain={startGame} onHome={() => setGameState('home')} onClearHistory={clearHistory} />
  }

  const current   = queue[currentIndex]
  const isCorrect = selected?.id === current?.id

  return (
    <PlayScreen
      key={animKey}
      character={current}
      options={options}
      selected={selected}
      isCorrect={isCorrect}
      score={score}
      questionNumber={currentIndex + 1}
      total={queue.length}
      gameState={gameState}
      onAnswer={handleAnswer}
      onNext={nextQuestion}
    />
  )
}

/* ── Home screen ── */
function HomeScreen({ playerName, records, onStart, onNameChange, onExport, onClearHistory }: {
  playerName: string
  records: GameRecord[]
  onStart: () => void
  onNameChange: (name: string) => void
  onExport: () => void
  onClearHistory: () => void
}) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft]     = useState(playerName)
  const bestRecord = records.length ? records.reduce((a, b) => a.score >= b.score ? a : b) : null
  const best = bestRecord?.score ?? null

  return (
    <div className="flex flex-col items-center min-h-dvh px-4 pt-16 pb-6 gap-7">

      {/* Hero — solo texto */}
      <div className="flex flex-col items-center gap-2 animate-bounce-in">
        <div className="text-center">
          <h1 className="text-6xl font-black tracking-tight text-gold leading-none">Adivina</h1>
          <h2 className="text-3xl font-bold text-[#9a7a50] tracking-widest uppercase mt-2">Zootopia</h2>
        </div>
      </div>

      {/* Best score badge */}
      {best !== null ? (
        <div className="flex items-center gap-2 glass rounded-full px-4 py-1.5 text-sm text-[#9a7a50]">
          <span className="text-amber-500">🏆</span>
          Mejor puntuación: <span className="text-amber-400 font-black">{best}/{bestRecord?.total ?? 10}</span>
        </div>
      ) : null}

      {/* Player card */}
      <div className="glass rounded-2xl w-full max-w-sm p-4 flex flex-col gap-3">
        <p className="text-[#9a7a50] text-xs uppercase tracking-widest text-center font-semibold">Jugador</p>
        {editing ? (
          <div className="flex gap-2">
            <input
              className="flex-1 rounded-xl px-3 py-2.5 bg-white text-[#2a1a08] font-bold text-lg border border-stone-200 focus:outline-none focus:border-amber-400"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              maxLength={20}
              autoFocus
            />
            <button
              className="bg-amber-500 text-white font-black px-4 rounded-xl text-lg hover:bg-amber-400 transition-colors"
              onClick={() => { onNameChange(draft.trim() || playerName); setEditing(false) }}
            >
              ✓
            </button>
          </div>
        ) : (
          <button
            className="text-2xl font-black text-[#2a1a08] text-center hover:text-amber-600 transition-colors flex items-center justify-center gap-2"
            onClick={() => { setDraft(playerName); setEditing(true) }}
          >
            {playerName}
            <span className="text-base text-[#9a7a50]">✏️</span>
          </button>
        )}
      </div>

      {/* Play button */}
      <button
        onClick={onStart}
        className="w-full max-w-sm py-5 rounded-2xl font-black text-2xl text-blue-900 transition-all active:scale-95 shadow-lg shadow-yellow-900/30 hover:shadow-yellow-500/40"
        style={{ background: 'linear-gradient(135deg, #d4a03a, #c0783a)' }}
      >
        ¡ JUGAR ! 🎮
      </button>

      {/* Records */}
      {records.length > 0 ? (
        <div className="w-full max-w-sm flex flex-col gap-2">
          <div className="flex justify-between items-center">
            <span className="text-[#9a7a50] text-xs uppercase tracking-widest font-semibold">Historial</span>
            <div className="flex gap-3">
              <button onClick={onExport} className="text-xs text-[#9a7a50] hover:text-amber-600 underline transition-colors">
                Exportar JSON
              </button>
              <button onClick={onClearHistory} className="text-xs text-stone-300 hover:text-stone-500 underline transition-colors">
                Limpiar
              </button>
            </div>
          </div>
          <div className="flex flex-col gap-1.5">
            {records.slice(0, 5).map((r, i) => (
              <div key={i} className="glass rounded-xl px-4 py-2.5 flex justify-between items-center">
                <div className="flex flex-col">
                  <span className="text-[#2a1a08] text-sm font-semibold leading-tight">{r.playerName}</span>
                  <span className="text-[#9a7a50] text-xs">{r.date}</span>
                </div>
                <span className={`font-black text-lg ${r.score === r.total ? 'text-amber-500' : 'text-[#2a1a08]'}`}>
                  {r.score}/{r.total} {r.score === r.total ? '⭐' : ''}
                </span>
              </div>
            ))}
          </div>
        </div>
      ) : null}

    </div>
  )
}

/* ── Play screen ── */
function PlayScreen({ character, options, selected, isCorrect, score, questionNumber, total, gameState, onAnswer, onNext }: {
  character: Character
  options: Character[]
  selected: Character | null
  isCorrect: boolean
  score: number
  questionNumber: number
  total: number
  gameState: GameState
  onAnswer: (c: Character) => void
  onNext: () => void
}) {
  const isFeedback = gameState === 'feedback'
  const scoreRef   = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (isFeedback && isCorrect && scoreRef.current) {
      scoreRef.current.classList.add('pulse-ring')
      const t = setTimeout(() => scoreRef.current?.classList.remove('pulse-ring'), 700)
      return () => clearTimeout(t)
    }
  }, [isFeedback, isCorrect])

  return (
    <div className="flex flex-col items-center min-h-dvh px-4 py-5 gap-4">

      {/* Header */}
      <div className="w-full max-w-sm flex justify-between items-center">
        <div className="flex flex-col">
          <span className="text-[#9a7a50] text-xs uppercase tracking-widest">Pregunta</span>
          <span className="text-[#2a1a08] font-black text-lg leading-none">{questionNumber} <span className="text-[#9a7a50] font-normal text-sm">/ {total}</span></span>
        </div>
        <div
          ref={scoreRef}
          className="flex items-center gap-1.5 rounded-full px-4 py-1.5 font-black text-lg text-blue-900 transition-all"
          style={{ background: 'linear-gradient(135deg, #d4a03a, #c0783a)' }}
        >
          ⭐ {score}
        </div>
      </div>

      {/* Progress bar */}
      <div className="w-full max-w-sm h-1.5 bg-black/10 rounded-full overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{
            width: `${((questionNumber - 1) / total) * 100}%`,
            background: 'linear-gradient(90deg, #d4a03a, #c0783a)',
          }}
        />
      </div>

      {/* Character card */}
      <div
        className="glass w-full max-w-sm rounded-3xl p-5 flex flex-col items-center gap-3 shadow-xl animate-bounce-in"
        style={{ borderColor: character.color + '50', borderWidth: 1 }}
      >
        <div
          className="rounded-2xl flex items-center justify-center p-2"
          style={{ background: character.color + '22', width: 180, height: 180 }}
        >
          <div className="relative w-full h-full animate-float">
            <Image
              src={character.img}
              alt="¿Quién soy?"
              fill
              className="object-contain drop-shadow-2xl"
              sizes="164px"
              priority
              loading="eager"
            />
          </div>
        </div>

        <div className="text-center">
          <p className="text-[#9a7a50] text-xs uppercase tracking-widest mb-1">Pista</p>
          <p className="text-[#2a1a08]/80 text-sm italic leading-snug">"{character.hint}"</p>
        </div>
      </div>

      {/* Feedback banner */}
      {isFeedback ? (
        <div
          className={`w-full max-w-sm rounded-2xl py-3 px-4 text-center font-black text-lg animate-bounce-in ${
            isCorrect
              ? 'bg-emerald-100 text-emerald-700 border border-emerald-400'
              : 'bg-red-100 text-red-700 border border-red-400'
          }`}
        >
          {isCorrect ? '🎉 ¡Correcto!' : `❌ Era ${character.name}`}
        </div>
      ) : null}

      {/* Options */}
      <div className="w-full max-w-sm grid grid-cols-2 gap-3">
        {options.map((opt) => {
          let style: React.CSSProperties = {}
          let cls = 'bg-white border-stone-200 text-[#2a1a08] hover:border-amber-300 hover:bg-amber-50'

          if (isFeedback) {
            if (opt.id === character.id) {
              cls = 'bg-emerald-100 border-emerald-400 text-emerald-800 animate-pop'
            } else if (opt.id === selected?.id) {
              cls = 'bg-red-100 border-red-400 text-red-800 animate-shake'
            } else {
              cls = 'bg-stone-50 border-stone-100 text-stone-300'
            }
          } else {
            style = { borderColor: 'rgba(0,0,0,0.08)' }
          }

          return (
            <button
              key={opt.id}
              disabled={isFeedback}
              onClick={() => onAnswer(opt)}
              style={style}
              className={`${cls} border font-bold text-base py-4 px-3 rounded-2xl transition-all active:scale-95 text-center leading-tight`}
            >
              {opt.name}
            </button>
          )
        })}
      </div>

      {/* Next button */}
      {isFeedback ? (
        <button
          onClick={onNext}
          className="w-full max-w-sm py-4 rounded-2xl font-black text-xl text-blue-900 transition-all active:scale-95 shadow-lg animate-bounce-in"
          style={{ background: 'linear-gradient(135deg, #d4a03a, #c0783a)' }}
        >
          {questionNumber < total ? 'Siguiente →' : '¡Ver resultado! 🏆'}
        </button>
      ) : null}
    </div>
  )
}

/* ── Results screen ── */
function ResultsScreen({ score, total, playerName, onPlayAgain, onHome, onClearHistory }: {
  score: number
  total: number
  playerName: string
  onPlayAgain: () => void
  onHome: () => void
  onClearHistory: () => void
}) {
  const percent = score / total
  const medal   = percent === 1 ? '🏆' : percent >= 0.7 ? '🥇' : percent >= 0.4 ? '🥈' : '🥉'
  const message =
    percent === 1     ? '¡Perfecto! ¡Eres un experto de Zootopia!'
    : percent >= 0.7  ? '¡Muy bien! ¡Casi lo sabes todo!'
    : percent >= 0.4  ? '¡Bien! ¡Sigue practicando!'
    :                   '¡Ánimo! ¡La próxima vez mejor!'

  return (
    <div className="flex flex-col items-center min-h-dvh px-4 py-8 gap-6 justify-center">

      <div className="text-center flex flex-col items-center gap-3 animate-bounce-in">
        <div className="text-7xl animate-float">{medal}</div>
        <div>
          <p className="text-[#9a7a50] text-sm uppercase tracking-widest">Resultado de</p>
          <h2 className="text-3xl font-black text-[#2a1a08]">{playerName}</h2>
        </div>

        <div className="glass rounded-3xl px-10 py-6 flex flex-col items-center gap-1 mt-2">
          <span className="text-7xl font-black text-gold leading-none">{score}</span>
          <span className="text-[#9a7a50]">de {total} correctas</span>
        </div>

        <p className="text-[#2a1a08]/75 text-lg text-center max-w-xs leading-snug">{message}</p>
      </div>

      {/* Star row — nowrap, text-sm fits 20 stars in one line */}
      <div className="flex flex-nowrap justify-center gap-0.5 text-sm">
        {Array.from({ length: total }).map((_, i) => (
          <span key={i} style={{ opacity: i < score ? 1 : 0.18 }}>⭐</span>
        ))}
      </div>

      <div className="flex flex-col w-full max-w-sm gap-3 mt-2">
        <button
          onClick={onPlayAgain}
          className="py-5 rounded-2xl font-black text-2xl text-blue-900 transition-all active:scale-95"
          style={{ background: 'linear-gradient(135deg, #d4a03a, #c0783a)' }}
        >
          ¡Otra vez! 🎮
        </button>
        <button
          onClick={onHome}
          className="glass py-4 rounded-2xl font-bold text-xl text-[#2a1a08]/70 hover:text-[#2a1a08] transition-colors active:scale-95"
        >
          🏠 Inicio
        </button>

        {/* Hidden-ish clear history */}
        <button
          onClick={onClearHistory}
          className="text-xs text-stone-300 hover:text-stone-500 transition-colors py-2 mt-1"
        >
          Limpiar historial
        </button>
      </div>
    </div>
  )
}
