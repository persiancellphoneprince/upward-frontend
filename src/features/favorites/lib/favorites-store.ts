import { useSyncExternalStore } from "react"

import { initialFavoriteCollections, initialFavorites } from "@/data/mock/dashboard"
import type { FavoriteItem } from "@/types/dashboard"

export interface SavedFavorite extends FavoriteItem {
  note?: string
}

interface FavoritesSnapshot {
  items: SavedFavorite[]
  collections: string[]
}

const STORAGE_KEY = "upward.favorites"

const defaultSnapshot: FavoritesSnapshot = {
  items: initialFavorites.map((f) =>
    f.jobId === "1"
      ? { ...f, note: "Подготовить портфолио и уточнить условия релокации" }
      : { ...f }
  ),
  collections: initialFavoriteCollections,
}

function load(): FavoritesSnapshot {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return defaultSnapshot
    const parsed = JSON.parse(raw) as Partial<FavoritesSnapshot>
    if (!Array.isArray(parsed.items) || !Array.isArray(parsed.collections)) return defaultSnapshot
    return {
      items: parsed.items,
      collections: parsed.collections.length > 0 ? parsed.collections : initialFavoriteCollections,
    }
  } catch {
    return defaultSnapshot
  }
}

let snapshot: FavoritesSnapshot = load()
const listeners = new Set<() => void>()

function commit(next: FavoritesSnapshot) {
  snapshot = next
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
  } catch {
    // ignore storage errors
  }
  listeners.forEach((l) => l())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) {
      snapshot = load()
      listener()
    }
  }
  window.addEventListener("storage", onStorage)
  return () => {
    listeners.delete(listener)
    window.removeEventListener("storage", onStorage)
  }
}

const getSnapshot = () => snapshot

function saveFavorite(jobId: string, collection: string, note: string) {
  const cleanNote = note.trim() || undefined
  const col = collection.trim() || snapshot.collections[0] || "Приоритетные"
  const collections = snapshot.collections.includes(col)
    ? snapshot.collections
    : [...snapshot.collections, col]

  const exists = snapshot.items.some((i) => i.jobId === jobId)
  const items = exists
    ? snapshot.items.map((i) => (i.jobId === jobId ? { ...i, collection: col, note: cleanNote } : i))
    : [{ jobId, collection: col, note: cleanNote }, ...snapshot.items]

  commit({ items, collections })
}

function updateNote(jobId: string, note: string) {
  const cleanNote = note.trim() || undefined
  commit({
    ...snapshot,
    items: snapshot.items.map((i) => (i.jobId === jobId ? { ...i, note: cleanNote } : i)),
  })
}

function removeFavorite(jobId: string) {
  commit({
    ...snapshot,
    items: snapshot.items.filter((i) => i.jobId !== jobId),
  })
}

function addCollection(name: string) {
  const trimmed = name.trim()
  if (!trimmed || snapshot.collections.includes(trimmed)) return
  commit({
    ...snapshot,
    collections: [...snapshot.collections, trimmed],
  })
}

export function useFavorites() {
  const state = useSyncExternalStore(subscribe, getSnapshot, getSnapshot)
  return {
    favorites: state.items,
    collections: state.collections,
    getFavorite: (jobId: string) => state.items.find((i) => i.jobId === jobId) ?? null,
    saveFavorite,
    updateNote,
    removeFavorite,
    addCollection,
  }
}
