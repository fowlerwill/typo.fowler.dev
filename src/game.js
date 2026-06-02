/**
 * game.js — Typo game engine
 *
 * State machine: start → playing → results → (playing | victory)
 *
 * Input model:
 *   - Correct key  → mark char correct, advance cursor
 *   - Wrong key    → mark char error (stays there), increment wrongPresses
 *                    cursor does NOT advance until correct key is pressed
 *   - Backspace    → move cursor back one (reset char to pending), no accuracy penalty
 *   - WPM          → (charsTyped / 5) / minutesElapsed
 *   - Accuracy     → text.length / (text.length + wrongPresses) * 100
 */

import { LEVELS } from './levels.js'

// ─── Stars ────────────────────────────────────────────────────────────────────

function calcStars(wpm, accuracy, targetWPM) {
  if (accuracy >= 95 && wpm >= targetWPM) return 3
  if (accuracy >= 80) return 2
  return 1
}

function starsHtml(count) {
  return Array.from({ length: 3 }, (_, i) => {
    const filled = i < count
    const delay = `star-anim-${i + 1}`
    return `<span class="${delay}" style="font-size:2.5rem">${filled ? '⭐' : '☆'}</span>`
  }).join('')
}

// ─── Char rendering ───────────────────────────────────────────────────────────

function buildCharSpans(text, charStates, cursorPos) {
  return text
    .split('')
    .map((ch, i) => {
      const isSpace = ch === ' '
      let cls = 'char'
      if (i < cursorPos) {
        cls += charStates[i] === 'correct' ? ' char-correct' : ' char-error'
      } else if (i === cursorPos) {
        cls += ' char-current'
        if (isSpace) cls += ' char-space'
      } else {
        cls += ' char-pending'
        if (isSpace) cls += ' char-space'
      }
      // Render space as a middle-dot so the cursor on spaces is visible
      const display = isSpace ? '·' : ch
      return `<span class="${cls}" data-idx="${i}">${display}</span>`
    })
    .join('')
}

// ─── Screen builders ──────────────────────────────────────────────────────────

function screenStart() {
  return `
    <div class="min-h-screen bg-gradient-to-br from-indigo-50 via-base-100 to-purple-50 flex flex-col items-center justify-center p-6">
      <div class="text-center max-w-lg">
        <div class="mb-4">
          <span class="inline-block bg-indigo-100 text-indigo-600 text-xs font-semibold tracking-widest uppercase px-3 py-1 rounded-full">
            A typing game for kids
          </span>
        </div>
        <h1 class="text-9xl font-black text-indigo-600 tracking-tight mb-3" style="font-family:'Inter',sans-serif;letter-spacing:-0.04em">
          typo
        </h1>
        <p class="text-xl text-base-content/60 mb-10 leading-relaxed">
          Learn to type one key at a time.<br/>
          <span class="text-base-content/40 text-base">99 levels · WPM · accuracy</span>
        </p>
        <button id="btn-start"
          class="btn btn-primary btn-lg px-10 rounded-3xl text-lg shadow-lg hover:shadow-xl transition-all duration-200 hover:-translate-y-0.5">
          Start Typing →
        </button>
        <p class="text-xs text-base-content/30 mt-6">Progress resets on refresh · No account needed</p>
      </div>
    </div>
  `
}

function screenPlaying(level, text, charStates, cursorPos, wpm, accuracy) {
  const progress = Math.round((cursorPos / text.length) * 100)
  const { id, tier, tierName, hint, targetWPM } = level

  // tier colour accent
  const tierColours = [
    'badge-primary', 'badge-secondary', 'badge-accent',
    'badge-info', 'badge-success', 'badge-warning',
    'badge-error', 'badge-primary', 'badge-secondary',
    'badge-accent', 'badge-info',
  ]
  const tierBadge = tierColours[(tier - 1) % tierColours.length]

  const hintKeys = hint.split(/\s{2,}/).map(k =>
    `<kbd class="kbd kbd-sm rounded-lg">${k}</kbd>`
  ).join(' ')

  return `
    <div class="min-h-screen bg-base-200 flex flex-col p-4 md:p-6 gap-4">

      <!-- Top bar -->
      <div class="flex items-center justify-between">
        <span class="text-2xl font-black text-indigo-600" style="font-family:'Inter',sans-serif">typo</span>
        <div class="flex items-center gap-2">
          <span class="badge ${tierBadge} badge-lg rounded-xl font-semibold">
            Tier ${tier}: ${tierName}
          </span>
          <span class="level-badge">Level ${id} / 99</span>
        </div>
      </div>

      <!-- Key hint -->
      <div class="key-hint text-center text-xs text-base-content/40 leading-loose" style="min-height:2rem">
        ${hintKeys}
      </div>

      <!-- Text card -->
      <div class="card bg-base-100 rounded-3xl shadow-md flex-1 flex flex-col items-center justify-center p-6 md:p-10 min-h-0">
        <div id="text-display"
          class="font-mono text-xl md:text-2xl leading-loose text-center max-w-3xl w-full"
          style="word-break:break-word">
          ${buildCharSpans(text, charStates, cursorPos)}
        </div>
      </div>

      <!-- Stats row -->
      <div class="grid grid-cols-3 gap-3">
        <div class="card bg-base-100 rounded-2xl shadow-sm p-4 text-center">
          <div class="text-xs text-base-content/40 font-semibold uppercase tracking-widest mb-1">WPM</div>
          <div class="text-3xl font-black text-indigo-500" id="stat-wpm">${wpm}</div>
          <div class="text-xs text-base-content/30 mt-1">target ${targetWPM}</div>
        </div>
        <div class="card bg-base-100 rounded-2xl shadow-sm p-4 text-center">
          <div class="text-xs text-base-content/40 font-semibold uppercase tracking-widest mb-1">Accuracy</div>
          <div class="text-3xl font-black text-emerald-500" id="stat-acc">${accuracy}%</div>
          <div class="text-xs text-base-content/30 mt-1">3★ needs 95%</div>
        </div>
        <div class="card bg-base-100 rounded-2xl shadow-sm p-4 text-center">
          <div class="text-xs text-base-content/40 font-semibold uppercase tracking-widest mb-1">Progress</div>
          <div class="text-3xl font-black text-purple-500" id="stat-prog">${progress}%</div>
          <div class="text-xs text-base-content/30 mt-1">${cursorPos} / ${text.length}</div>
        </div>
      </div>

      <!-- Progress bar -->
      <div class="w-full bg-base-300 rounded-full h-3 overflow-hidden">
        <div id="prog-bar"
          class="h-3 rounded-full transition-all duration-150"
          style="width:${progress}%; background: linear-gradient(90deg,#6366f1,#a855f7)">
        </div>
      </div>

    </div>
  `
}

function screenResults(level, wpm, accuracy, stars, isLast) {
  const messages = [
    ['Keep going!', 'You finished! Every keystroke counts.'],
    ['Nice work!', 'Good typing! You\'re getting faster.'],
    ['Amazing!', 'Incredible! Perfect accuracy and great speed!'],
  ]
  const [title, subtitle] = messages[stars - 1]
  const nextLabel = isLast ? '🎉 Victory!' : 'Next Level →'

  return `
    <div class="min-h-screen bg-gradient-to-br from-indigo-50 via-base-100 to-purple-50
                flex items-center justify-center p-6">
      <div class="card bg-base-100 rounded-3xl shadow-xl w-full max-w-sm p-8 text-center result-card-anim">

        <!-- Logo -->
        <div class="text-sm font-black text-indigo-400 tracking-widest uppercase mb-6"
          style="font-family:'Inter',sans-serif">typo</div>

        <!-- Stars -->
        <div class="flex justify-center gap-1 mb-4">
          ${starsHtml(stars)}
        </div>

        <!-- Heading -->
        <h2 class="text-3xl font-black text-base-content mb-1">${title}</h2>
        <p class="text-base-content/50 text-sm mb-8">${subtitle}</p>

        <!-- Stats -->
        <div class="grid grid-cols-2 gap-3 mb-8">
          <div class="bg-indigo-50 rounded-2xl p-4">
            <div class="text-xs text-indigo-400 font-semibold uppercase tracking-wider mb-1">Speed</div>
            <div class="text-3xl font-black text-indigo-600">${wpm}</div>
            <div class="text-xs text-indigo-400">WPM · target ${level.targetWPM}</div>
          </div>
          <div class="bg-emerald-50 rounded-2xl p-4">
            <div class="text-xs text-emerald-400 font-semibold uppercase tracking-wider mb-1">Accuracy</div>
            <div class="text-3xl font-black text-emerald-600">${accuracy}%</div>
            <div class="text-xs text-emerald-400">3★ needs 95%</div>
          </div>
        </div>

        <!-- Buttons -->
        <div class="flex gap-3">
          <button id="btn-retry"
            class="btn btn-outline flex-1 rounded-2xl hover:btn-primary">
            ↩ Retry
          </button>
          <button id="btn-next"
            class="btn btn-primary flex-1 rounded-2xl shadow-md">
            ${nextLabel}
          </button>
        </div>

        <p class="text-xs text-base-content/30 mt-4">Level ${level.id} of 99</p>
      </div>
    </div>
  `
}

function screenVictory() {
  return `
    <div class="min-h-screen bg-gradient-to-br from-yellow-50 via-base-100 to-indigo-50
                flex items-center justify-center p-6">
      <div class="card bg-base-100 rounded-3xl shadow-xl w-full max-w-sm p-10 text-center result-card-anim">
        <div class="text-6xl mb-4">🏆</div>
        <h1 class="text-5xl font-black text-indigo-600 mb-2" style="font-family:'Inter',sans-serif">
          You did it!
        </h1>
        <p class="text-base-content/60 mb-8 text-lg">
          All 99 levels complete.<br/>
          You're a typing champion!
        </p>
        <div class="flex justify-center gap-1 mb-8">
          <span style="font-size:2rem">⭐</span>
          <span style="font-size:2rem">⭐</span>
          <span style="font-size:2rem">⭐</span>
        </div>
        <button id="btn-restart"
          class="btn btn-primary btn-lg w-full rounded-2xl shadow-md">
          Play Again 🎮
        </button>
      </div>
    </div>
  `
}

// ─── Game class ───────────────────────────────────────────────────────────────

export class Game {
  constructor(container) {
    this.container = container

    // Session state
    this.state = 'start'       // 'start' | 'playing' | 'results' | 'victory'
    this.levelIndex = 0        // 0–98 (index into LEVELS)
    this.unlockedUpTo = 0      // highest unlocked index in this session

    // Playing state
    this.text = ''
    this.cursorPos = 0
    this.charStates = []       // per-char: 'correct' | 'error' | 'pending'
    this.startTime = null      // timestamp of first valid keypress
    this.wrongPresses = 0      // wrong key presses (denominator for accuracy)
    this.charsTyped = 0        // correct chars advanced (for WPM)
    this.timerHandle = null

    // Last results
    this.lastWPM = 0
    this.lastAccuracy = 100
    this.lastStars = 1

    // Bind keydown
    this._onKey = this._handleKey.bind(this)
    document.addEventListener('keydown', this._onKey)
  }

  // ── Public API ──────────────────────────────────────────────────────────────

  start() {
    this._goStart()
  }

  // ── State transitions ───────────────────────────────────────────────────────

  _goStart() {
    this._clearTimer()
    this.state = 'start'
    this.container.innerHTML = screenStart()
    document.getElementById('btn-start').addEventListener('click', () => this._goLevel(0))
  }

  _goLevel(index) {
    this._clearTimer()
    this.levelIndex = index
    const level = LEVELS[index]

    this.text = level.generateText()
    this.cursorPos = 0
    this.charStates = new Array(this.text.length).fill('pending')
    this.startTime = null
    this.wrongPresses = 0
    this.charsTyped = 0
    this.state = 'playing'

    this._renderPlaying()

    // Tick WPM every 500ms
    this.timerHandle = setInterval(() => {
      if (this.state === 'playing') this._updateStats()
    }, 500)
  }

  _goResults() {
    this._clearTimer()
    this.state = 'results'

    const level = LEVELS[this.levelIndex]
    const wpm = this._calcWPM()
    const accuracy = this._calcAccuracy()
    const stars = calcStars(wpm, accuracy, level.targetWPM)
    const isLast = this.levelIndex === 98

    this.lastWPM = wpm
    this.lastAccuracy = accuracy
    this.lastStars = stars

    // Unlock next level
    if (this.levelIndex + 1 > this.unlockedUpTo) {
      this.unlockedUpTo = this.levelIndex + 1
    }

    this.container.innerHTML = screenResults(level, wpm, accuracy, stars, isLast)
    document.getElementById('btn-retry').addEventListener('click', () => this._goLevel(this.levelIndex))
    document.getElementById('btn-next').addEventListener('click', () => {
      if (isLast) {
        this._goVictory()
      } else {
        this._goLevel(this.levelIndex + 1)
      }
    })
  }

  _goVictory() {
    this._clearTimer()
    this.state = 'victory'
    this.container.innerHTML = screenVictory()
    document.getElementById('btn-restart').addEventListener('click', () => this._goStart())
  }

  // ── Input handling ──────────────────────────────────────────────────────────

  _handleKey(e) {
    if (this.state === 'start') {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault()
        this._goLevel(0)
      }
      return
    }

    if (this.state !== 'playing') return

    // Ignore modifier-only keys, function keys, etc.
    if (e.ctrlKey || e.metaKey || e.altKey) return
    if (e.key.startsWith('F') && e.key.length <= 3) return
    if (['Escape', 'Tab', 'CapsLock', 'Shift', 'Control', 'Alt', 'Meta',
         'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight',
         'Insert', 'Delete', 'Home', 'End', 'PageUp', 'PageDown',
         'PrintScreen', 'ScrollLock', 'Pause', 'ContextMenu'].includes(e.key)) return

    e.preventDefault()

    if (e.key === 'Backspace') {
      this._handleBackspace()
      return
    }

    // Only single printable characters
    if (e.key.length !== 1) return

    this._handleChar(e.key)
  }

  _handleChar(key) {
    // Start timer on first keypress
    if (this.startTime === null) {
      this.startTime = Date.now()
    }

    const expected = this.text[this.cursorPos]

    if (key === expected) {
      this.charStates[this.cursorPos] = 'correct'
      this.cursorPos++
      this.charsTyped++

      // Check completion
      if (this.cursorPos === this.text.length) {
        this._updateStats()
        // Small delay so the last char lights up before results screen
        setTimeout(() => this._goResults(), 300)
        return
      }
    } else {
      // Wrong key — mark error, stay on same position
      this.charStates[this.cursorPos] = 'error'
      this.wrongPresses++
    }

    this._updateCharDisplay()
    this._updateStats()
  }

  _handleBackspace() {
    if (this.cursorPos === 0) return
    this.cursorPos--
    this.charStates[this.cursorPos] = 'pending'
    this._updateCharDisplay()
    this._updateStats()
  }

  // ── Rendering (incremental updates during play) ─────────────────────────────

  _renderPlaying() {
    const level = LEVELS[this.levelIndex]
    this.container.innerHTML = screenPlaying(
      level,
      this.text,
      this.charStates,
      this.cursorPos,
      0,
      100,
    )
    this._scrollToCursor()
  }

  _updateCharDisplay() {
    const display = document.getElementById('text-display')
    if (!display) return
    display.innerHTML = buildCharSpans(this.text, this.charStates, this.cursorPos)
    this._scrollToCursor()
  }

  _updateStats() {
    const wpm = this._calcWPM()
    const accuracy = this._calcAccuracy()
    const progress = Math.round((this.cursorPos / this.text.length) * 100)

    const wpmEl = document.getElementById('stat-wpm')
    const accEl = document.getElementById('stat-acc')
    const progEl = document.getElementById('stat-prog')
    const barEl = document.getElementById('prog-bar')

    if (wpmEl) wpmEl.textContent = wpm
    if (accEl) accEl.textContent = accuracy + '%'
    if (progEl) progEl.textContent = progress + '%'
    if (barEl) barEl.style.width = progress + '%'

    // Update char count in progress sub-label
    const progSub = progEl?.nextElementSibling
    if (progSub) progSub.textContent = `${this.cursorPos} / ${this.text.length}`
  }

  _scrollToCursor() {
    const cursor = document.querySelector('.char-current')
    if (cursor) {
      cursor.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
    }
  }

  // ── Metrics ─────────────────────────────────────────────────────────────────

  _calcWPM() {
    if (!this.startTime || this.charsTyped === 0) return 0
    const elapsed = (Date.now() - this.startTime) / 60000 // minutes
    return Math.round((this.charsTyped / 5) / elapsed)
  }

  _calcAccuracy() {
    const total = this.charsTyped + this.wrongPresses
    if (total === 0) return 100
    return Math.round((this.charsTyped / total) * 100)
  }

  // ── Cleanup ─────────────────────────────────────────────────────────────────

  _clearTimer() {
    if (this.timerHandle) {
      clearInterval(this.timerHandle)
      this.timerHandle = null
    }
  }

  destroy() {
    this._clearTimer()
    document.removeEventListener('keydown', this._onKey)
  }
}
