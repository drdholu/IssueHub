"use client"

import { useState, useEffect, useCallback } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { searchRepositories, type GitHubRepository } from "@/lib/github"
import { Star, GitFork, AlertCircle, Search, Loader2, Shield, ChevronRight } from "lucide-react"
import { ThemeToggle } from "@/components/theme-toggle"

const POPULAR_LANGUAGES = [
  "all",
  "javascript",
  "typescript",
  "python",
  "java",
  "go",
  "rust",
  "cpp",
  "c",
  "csharp",
  "php",
  "ruby",
  "swift",
  "kotlin",
  "dart",
  "html",
  "css",
  "scala",
  "r",
  "shell",
]

export default function HomePage() {
  const router = useRouter()
  const [repos, setRepos] = useState<GitHubRepository[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [language, setLanguage] = useState<string>("all")
  const [sort, setSort] = useState<"stars" | "forks" | "updated" | "created">("stars")
  const [order, setOrder] = useState<"asc" | "desc">("desc")
  const [searchQuery, setSearchQuery] = useState("")
  const [searchInput, setSearchInput] = useState("")

  const fetchRepositories = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await searchRepositories({
        language: language === "all" ? undefined : language,
        sort,
        order,
        query: searchQuery,
      })
      setRepos(data.items)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch repositories")
    } finally {
      setLoading(false)
    }
  }, [language, sort, order, searchQuery])

  useEffect(() => {
    fetchRepositories()
  }, [fetchRepositories])

  const handleSearch = () => {
    setSearchQuery(searchInput)
  }

  const handleRepoClick = (repo: GitHubRepository) => {
    router.push(`/repos/${repo.owner.login}/${repo.name}`)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-white via-gray-50 to-gray-100 dark:from-gray-950 dark:via-gray-900 dark:to-black">
      <div className="container mx-auto px-4 py-12">
        {/* Header */}
        <div className="mb-12">
          <div className="flex items-start justify-between mb-8">
            <div>
              <h1 className="text-5xl font-bold text-black dark:text-white mb-3">IssueHub</h1>
              <p className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl">
                Browse repositories, explore issues, and discover bug bounty opportunities.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <ThemeToggle />
              <Link href="/bounties">
                <Button className="gap-2 bg-black hover:bg-gray-900 text-white dark:bg-white dark:text-black dark:hover:bg-gray-100">
                  <Shield className="h-4 w-4" />
                  Bug Bounties
                </Button>
              </Link>
            </div>
          </div>
        </div>

        {/* Search and Filters */}
        <div className="mb-8 space-y-4">
          <div className="flex gap-2">
            <Input
              placeholder="Search repositories..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSearch()}
              className="flex-1 border-gray-300 dark:border-gray-700 dark:bg-gray-900 dark:text-white"
            />
            <Button onClick={handleSearch} className="gap-2 bg-black hover:bg-gray-900 text-white dark:bg-white dark:text-black dark:hover:bg-gray-100">
              <Search className="h-4 w-4" />
              Search
            </Button>
          </div>

          <div className="flex flex-wrap gap-4">
            <div className="flex items-center gap-2">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Language:</label>
              <Select value={language} onValueChange={setLanguage}>
                <SelectTrigger className="w-[180px] border-gray-300 dark:border-gray-700 dark:bg-gray-900 dark:text-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {POPULAR_LANGUAGES.map((lang) => (
                    <SelectItem key={lang} value={lang}>
                      {lang === "all" ? "All Languages" : lang.charAt(0).toUpperCase() + lang.slice(1)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center gap-2">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Sort by:</label>
              <Select value={sort} onValueChange={(value: any) => setSort(value)}>
                <SelectTrigger className="w-[180px] border-gray-300 dark:border-gray-700 dark:bg-gray-900 dark:text-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="stars">Stars</SelectItem>
                  <SelectItem value="forks">Forks</SelectItem>
                  <SelectItem value="updated">Updated</SelectItem>
                  <SelectItem value="created">Created</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center gap-2">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Order:</label>
              <Select value={order} onValueChange={(value: any) => setOrder(value)}>
                <SelectTrigger className="w-[120px] border-gray-300 dark:border-gray-700 dark:bg-gray-900 dark:text-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="desc">Descending</SelectItem>
                  <SelectItem value="asc">Ascending</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900 rounded-lg flex items-center gap-3">
            <AlertCircle className="h-5 w-5 text-red-600 dark:text-red-400 flex-shrink-0" />
            <p className="text-red-700 dark:text-red-400 text-sm">{error}</p>
          </div>
        )}

        {/* Loading */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <Loader2 className="h-10 w-10 animate-spin text-gray-800 dark:text-gray-200 mb-4" />
            <p className="text-gray-600 dark:text-gray-400">Loading repositories...</p>
          </div>
        ) : repos.length === 0 ? (
          <div className="text-center py-16">
            <div className="p-4 bg-gray-200 dark:bg-gray-800 rounded-full w-20 h-20 flex items-center justify-center mx-auto mb-4">
              <AlertCircle className="h-10 w-10 text-gray-600 dark:text-gray-400" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">No repositories found</h3>
            <p className="text-gray-600 dark:text-gray-400 max-w-md mx-auto">
              Try adjusting your search or filters to find what you're looking for.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {repos.map((repo) => (
              <Card
                key={repo.id}
                className="cursor-pointer hover:shadow-lg transition-all hover:border-gray-400 dark:hover:border-gray-600 bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-800 group"
                onClick={() => handleRepoClick(repo)}
              >
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1">
                      <CardTitle className="text-lg text-gray-900 dark:text-white group-hover:text-black dark:group-hover:text-gray-100 transition-colors">
                        {repo.name}
                      </CardTitle>
                      <CardDescription className="line-clamp-2 text-gray-600 dark:text-gray-400">
                        {repo.description || "No description"}
                      </CardDescription>
                    </div>
                    <img
                      src={repo.owner.avatar_url}
                      alt={repo.owner.login}
                      className="w-10 h-10 rounded-full flex-shrink-0"
                    />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2 mb-4">
                    {repo.language && (
                      <Badge variant="secondary" className="bg-gray-200 dark:bg-gray-800 text-gray-800 dark:text-gray-200">
                        {repo.language}
                      </Badge>
                    )}
                  </div>
                  <div className="flex items-center gap-4 text-sm text-gray-600 dark:text-gray-400">
                    <div className="flex items-center gap-1">
                      <Star className="h-4 w-4" />
                      <span>{repo.stargazers_count.toLocaleString()}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <GitFork className="h-4 w-4" />
                      <span>{repo.forks_count.toLocaleString()}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <AlertCircle className="h-4 w-4" />
                      <span>{repo.open_issues_count}</span>
                    </div>
                  </div>
                </CardContent>
                <CardFooter>
                  <Button className="w-full bg-gray-900 hover:bg-black text-white dark:bg-gray-100 dark:text-black dark:hover:bg-white gap-2">
                    View Issues
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
