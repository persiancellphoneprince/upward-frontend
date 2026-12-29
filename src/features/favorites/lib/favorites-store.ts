import { useSyncExternalStore } from "react"

import { getCurrentAuthUser, onAuthChange } from "@/features/auth/lib/auth-store"
import { ApiError, apiRequest, getErrorMessage } from "@/lib/api-client"
import type { FavoriteItem } from "@/types/dashboard"

export interface SavedFavorite extends FavoriteItem {
  note?: string
}

interface FavoritesState {
  items: SavedFavorite[]
  collections: string[]
  loading: boolean
  loaded: boolean
  error: string | null
}

const DEFAULT_COLLECTION = "Приоритетные"

let state: FavoritesState = {
  items: [],
  collections: [DEFAULT_COLLECTION],
  loading: false,
  loaded: false,
  error: null,
}

const listeners = new Set<() => void>()

function setState(patch: Partial<FavoritesState>) {
  state = { ...state, ...patch }
  listeners.forEach((l) => l())
}

export async function refreshFavorites(): Promise<void> {
  const user = getCurrentAuthUser()
  if (!user || user.role !== "seeker") {
    setState({
      items: [],
      collections: [DEFAULT_COLLECTION],
      loading: false,
      loaded: false,
      error: null,
    })
    return
  }

  setState({ loading: true, error: null })
  try {
    const res = await apiRequest<{ items: SavedFavorite[]; collections: string[] }>(
      "/api/me/favorites",
      { method: "GET" }
    )
    const items = Array.isArray(res?.items) ? res.items : []
    const cols =
      Array.isArray(res?.collections) && res.collections.length > 0
        ? res.collections
        : [DEFAULT_COLLECTION]
    setState({ items, collections: cols, loading: false, loaded: true, error: null })
  } catch (err) {
    if (err instanceof ApiError && (err.status === 401 || err.status === 403)) {
      setState({
        items: [],
        collections: [DEFAULT_COLLECTION],
        loading: false,
        loaded: true,
        error: null,
      })
      return
    }
    setState({
      loading: false,
      loaded: true,
      error: getErrorMessage(err, "Не удалось загрузить избранное."),
    })
  }
}

onAuthChange((user) => {
  if (user?.role === "seeker") {
    void refreshFavorites()
  } else {
    setState({
      items: [],
      collections: [DEFAULT_COLLECTION],
      loading: false,
      loaded: false,
      error: null,
    })
  }
})

function ensureLoaded() {
  const user = getCurrentAuthUser()
  if (user?.role === "seeker" && !state.loaded && !state.loading) {
    void refreshFavorites()
  }
}

function subscribe(listener: () => void) {
  ensureLoaded()
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

const getSnapshot = () => state

async function saveFavorite(jobId: string, collection: string, note: string): Promise<void> {
  const col = collection.trim() || state.collections[0] || DEFAULT_COLLECTION
  const cleanNote = note.trim()
  const res = await apiRequest<{ favorite: SavedFavorite }>(
    `/api/me/favorites/${encodeURIComponent(jobId)}`,
    {
      method: "PUT",
      body: {
        collection: col,
        ...(cleanNote ? { note: cleanNote } : {}),
      },
    }
  )
  const fav = res?.favorite ?? { jobId, collection: col, note: cleanNote || undefined }
  const collections = state.collections.includes(fav.collection)
    ? state.collections
    : [...state.collections, fav.collection]
  const exists = state.items.some((i) => i.jobId === jobId)
  const items = exists
    ? state.items.map((i) => (i.jobId === jobId ? fav : i))
    : [fav, ...state.items]
  setState({ items, collections })
}

async function updateNote(jobId: string, note: string): Promise<void> {
  const res = await apiRequest<{ favorite: SavedFavorite }>(
    `/api/me/favorites/${encodeURIComponent(jobId)}/note`,
    {
      method: "PATCH",
      body: { note: note.trim() },
    }
  )
  const updated = res?.favorite
  setState({
    items: state.items.map((i) =>
      i.jobId === jobId ? (updated ?? { ...i, note: note.trim() || undefined }) : i
    ),
  })
}

async function removeFavorite(jobId: string): Promise<void> {
  await apiRequest<void>(`/api/me/favorites/${encodeURIComponent(jobId)}`, {
    method: "DELETE",
  })
  setState({ items: state.items.filter((i) => i.jobId !== jobId) })
}

async function addCollection(name: string): Promise<void> {
  const trimmed = name.trim()
  if (!trimmed || state.collections.includes(trimmed)) return
  const res = await apiRequest<{ name: string }>("/api/me/favorite-collections", {
    method: "POST",
    body: { name: trimmed },
  })
  const added = res?.name || trimmed
  if (!state.collections.includes(added)) {
    setState({ collections: [...state.collections, added] })
  }
}

export function useFavorites() {
  const s = useSyncExternalStore(subscribe, getSnapshot, getSnapshot)
  return {
    favorites: s.items,
    collections: s.collections,
    loading: s.loading,
    loaded: s.loaded,
    error: s.error,
    refreshFavorites,
    getFavorite: (jobId: string) => s.items.find((i) => i.jobId === jobId) ?? null,
    saveFavorite,
    updateNote,
    removeFavorite,
    addCollection,
  }
}
