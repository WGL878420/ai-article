import * as fs from 'fs'
import * as path from 'path'

let wordSet: Set<string> | null = null

function loadWords(): Set<string> {
  if (wordSet) return wordSet
  wordSet = new Set()
  // __dirname is dist/services/, go up to project root then into src/data/
  const filePath = path.resolve(__dirname, '../../src/data/sensitive-words.txt')
  try {
    const text = fs.readFileSync(filePath, 'utf-8')
    text.split('\n').forEach(line => {
      const w = line.trim()
      if (w && !w.startsWith('#')) wordSet!.add(w.toLowerCase())
    })
  } catch (err) {
    console.warn('[Sensitive] Failed to load sensitive words file:', err)
  }
  return wordSet
}

export interface CheckResult {
  word: string
  index: number
  length: number
}

export function checkSensitive(text: string): CheckResult[] {
  const words = loadWords()
  const results: CheckResult[] = []
  const lower = text.toLowerCase()

  for (const word of words) {
    let start = 0
    while (start < lower.length) {
      const idx = lower.indexOf(word, start)
      if (idx === -1) break
      results.push({ word, index: idx, length: word.length })
      start = idx + 1
    }
  }

  // Sort by position in text
  results.sort((a, b) => a.index - b.index)
  return results
}

export function replaceAll(text: string, replacements: Map<string, string>): string {
  let result = text
  for (const [from, to] of replacements) {
    const escaped = from.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    result = result.replace(new RegExp(escaped, 'gi'), to)
  }
  return result
}
