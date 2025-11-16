"use client"

import { useEffect, useRef, useState, useTransition } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { Loader2 } from "lucide-react"

type SortKey = "created" | "updated" | "comments"
type OrderKey = "asc" | "desc"

export default function SortControls() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [isPending, startTransition] = useTransition()

  const currentSort = (searchParams.get("sort") as SortKey) || "created"
  const currentOrder = (searchParams.get("order") as OrderKey) || "desc"
  const [isCommentsSorting, setIsCommentsSorting] = useState(currentSort === "comments")
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const [isDebouncing, setIsDebouncing] = useState(false)

  const setParams = (next: Record<string, string>) => {
    const url = new URL(window.location.href)
    Object.entries(next).forEach(([k, v]) => {
      if (v) url.searchParams.set(k, v)
      else url.searchParams.delete(k)
    })
    router.replace(url.pathname + "?" + url.searchParams.toString())
  }

  // Keep local toggle in sync with URL (e.g., Back/Forward or external changes)
  useEffect(() => {
    setIsCommentsSorting(currentSort === "comments")
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentSort, currentOrder])

  useEffect(() => {
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current)
    }
  }, [])

  const toggleComments = () => {
    const next = !isCommentsSorting
    // Optimistically update the UI immediately
    setIsCommentsSorting(next)

    // Debounce the actual data reload (URL change) to avoid rapid refetches
    if (debounceRef.current) clearTimeout(debounceRef.current)
    setIsDebouncing(true)
    debounceRef.current = setTimeout(() => {
      setIsDebouncing(false)
      startTransition(() => {
        if (next) {
          // Turn on -> least commented
          setParams({ sort: "comments", order: "asc" })
        } else {
          // Turn off -> back to default
          setParams({ sort: "created", order: "desc" })
        }
      })
    }, 500)
  }

  // Simple pill toggle (black/white scheme)
  const knobClass =
    "h-4 w-4 rounded-full bg-white dark:bg-black shadow transform transition-transform"
  const trackOn =
    "bg-black dark:bg-white"
  const trackOff =
    "bg-gray-300 dark:bg-gray-700"

  return (
    <div className="flex items-center gap-3 min-h-6">
      <label className="text-sm font-medium text-gray-700 dark:text-gray-300 select-none">
        Show issues with less comments
      </label>
      <button
        type="button"
        role="switch"
        aria-checked={isCommentsSorting}
        onClick={toggleComments}
        className={`relative inline-flex h-6 w-10 items-center rounded-full transition-colors ${isCommentsSorting ? trackOn : trackOff}`}
      >
        <span
          className={`${knobClass} ${isCommentsSorting ? "translate-x-5" : "translate-x-1"}`}
        />
      </button>
      {(isPending || isDebouncing) && (
        <Loader2 className="h-4 w-4 animate-spin text-gray-500 dark:text-gray-400" />
      )}
    </div>
  )
}


