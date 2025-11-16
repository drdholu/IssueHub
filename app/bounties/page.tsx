"use client"

import { useState, useEffect, useCallback } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { searchBugBountyIssues, type GitHubIssue } from "@/lib/github"
import { AlertCircle, Loader2, Shield, ArrowLeft, Calendar, MessageSquare, Filter, ChevronDown } from "lucide-react"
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

export default function BugBountiesPage() {
  const router = useRouter()
  const [issues, setIssues] = useState<GitHubIssue[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [showFilters, setShowFilters] = useState(true)

  // Filters
  const defaultLabelChoices = ["bounty", "bug-bounty", "💎 Bounty"]
  const [selectedLabels, setSelectedLabels] = useState<string[]>([...defaultLabelChoices])
  const [keywords, setKeywords] = useState<string>("")
  const [org, setOrg] = useState<string>("")
  const [repo, setRepo] = useState<string>("")
  const [minComments, setMinComments] = useState<string>("")
  const [createdSince, setCreatedSince] = useState<string>("")
  const [updatedSince, setUpdatedSince] = useState<string>("")
  const [sort, setSort] = useState<"comments" | "created" | "updated">("created")
  const [order, setOrder] = useState<"asc" | "desc">("desc")
  const [language, setLanguage] = useState<string>("all")

  const fetchBugBounties = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await searchBugBountyIssues({
        sort,
        order,
        labels: selectedLabels,
        keywords: keywords.trim() || undefined,
        org: org.trim() || undefined,
        repo: repo.trim() || undefined,
        minComments: minComments ? Number(minComments) : undefined,
        createdSince: createdSince || undefined,
        updatedSince: updatedSince || undefined,
        language: language === "all" ? undefined : language,
      })
      setIssues(data.items)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch bug bounty issues")
    } finally {
      setLoading(false)
    }
  }, [sort, order, selectedLabels, keywords, org, repo, minComments, createdSince, updatedSince, language])

  useEffect(() => {
    fetchBugBounties()
  }, [])

  const toggleLabel = (label: string) => {
    setSelectedLabels((prev) =>
      prev.includes(label) ? prev.filter((l) => l !== label) : [...prev, label]
    )
  }

  const clearFilters = () => {
    setSelectedLabels([...defaultLabelChoices])
    setKeywords("")
    setOrg("")
    setRepo("")
    setMinComments("")
    setCreatedSince("")
    setUpdatedSince("")
    setSort("created")
    setOrder("desc")
    setLanguage("all")
  }

  const parseOwnerRepo = (repository_url?: string): { owner: string; repo: string } | null => {
    if (!repository_url) return null
    try {
      const path = new URL(repository_url).pathname.split("/").filter(Boolean)
      const owner = path[path.length - 2]
      const repo = path[path.length - 1]
      if (owner && repo) return { owner, repo }
    } catch {}
    return null
  }

  const goToRepoIssues = (issue: GitHubIssue) => {
    const or = parseOwnerRepo(issue.repository_url)
    if (or) router.push(`/repos/${or.owner}/${or.repo}`)
  }

  const activeFiltersCount = [
    selectedLabels.length !== defaultLabelChoices.length || !selectedLabels.every(l => defaultLabelChoices.includes(l)) ? 1 : 0,
    keywords ? 1 : 0,
    org ? 1 : 0,
    repo ? 1 : 0,
    minComments ? 1 : 0,
    createdSince ? 1 : 0,
    updatedSince ? 1 : 0,
    sort !== "created" || order !== "desc" ? 1 : 0,
    language !== "all" ? 1 : 0,
  ].reduce((a, b) => a + b, 0)

  return (
    <div className="min-h-screen bg-gradient-to-br from-white via-gray-50 to-gray-100 dark:from-gray-950 dark:via-gray-900 dark:to-black">
      <div className="container mx-auto px-4 py-12">
        {/* Header */}
        <div className="mb-12">
          <div className="flex items-center justify-between mb-6">
            <Link href="/">
              <Button variant="ghost" size="sm" className="text-gray-700 dark:text-gray-300 hover:text-black dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back
              </Button>
            </Link>
            <ThemeToggle />
          </div>
          
          <div className="flex items-start gap-4">
            <div className="p-3 bg-gray-900 dark:bg-white rounded-lg shadow-lg">
              <Shield className="h-8 w-8 text-white dark:text-black" />
            </div>
            <div className="flex-1">
              <h1 className="text-5xl font-bold text-black dark:text-white mb-2">Bug Bounties</h1>
              <p className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl">
                Discover GitHub issues tagged with bounty labels. Find opportunities to contribute and earn rewards.{" "}
                <a 
                  className="text-gray-900 dark:text-white font-medium underline decoration-gray-300 hover:decoration-gray-500 transition-colors" 
                  href="https://github.com/calcom/cal.com/issues/11340" 
                  target="_blank" 
                  rel="noreferrer"
                >
                  See example
                </a>
              </p>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="mb-8">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="w-full flex items-center justify-between p-4 bg-white dark:bg-gray-900 rounded-lg shadow-sm hover:shadow-md transition-shadow border border-gray-200 dark:border-gray-800 mb-4"
          >
            <div className="flex items-center gap-3">
              <Filter className="h-5 w-5 text-gray-900 dark:text-white" />
              <span className="font-semibold text-gray-900 dark:text-white">Filters</span>
              {activeFiltersCount > 0 && (
                <Badge className="bg-gray-900 dark:bg-white text-white dark:text-black ml-2">
                  {activeFiltersCount}
                </Badge>
              )}
            </div>
            <ChevronDown className={`h-5 w-5 text-gray-500 transition-transform ${showFilters ? "rotate-180" : ""}`} />
          </button>

          {showFilters && (
            <div className="bg-white dark:bg-gray-900 rounded-lg shadow-sm border border-gray-200 dark:border-gray-800 p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {/* Labels */}
                <div>
                  <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-3">Labels</label>
                  <div className="flex flex-wrap gap-2">
                    {defaultLabelChoices.map((label) => {
                      const active = selectedLabels.includes(label)
                      return (
                        <button
                          key={label}
                          onClick={() => toggleLabel(label)}
                          className={`px-3 py-1.5 rounded-full text-sm font-medium transition-all ${
                            active
                              ? "bg-gray-900 text-white dark:bg-white dark:text-black shadow-md"
                              : "bg-gray-200 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-700"
                          }`}
                        >
                          {label}
                        </button>
                      )
                    })}
                  </div>
                </div>

                {/* Keywords */}
                <div>
                  <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-3">Keywords</label>
                  <Input
                    placeholder="e.g. security, critical"
                    value={keywords}
                    onChange={(e) => setKeywords(e.target.value)}
                    className="border-gray-300 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                  />
                </div>

                {/* Organization */}
                <div>
                  <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-3">Organization</label>
                  <Input
                    placeholder="e.g. vercel"
                    value={org}
                    onChange={(e) => setOrg(e.target.value)}
                    className="border-gray-300 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                  />
                </div>

                {/* Repository */}
                <div>
                  <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-3">Repository</label>
                  <Input
                    placeholder="e.g. calcom/cal.com"
                    value={repo}
                    onChange={(e) => setRepo(e.target.value)}
                    className="border-gray-300 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                  />
                </div>

                {/* Min Comments */}
                <div>
                  <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-3">Min comments</label>
                  <Input
                    type="number"
                    min={0}
                    placeholder="e.g. 2"
                    value={minComments}
                    onChange={(e) => setMinComments(e.target.value)}
                    className="border-gray-300 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                  />
                </div>

                {/* Created Since */}
                <div>
                  <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-3">Created since</label>
                  <Input
                    type="date"
                    value={createdSince}
                    onChange={(e) => setCreatedSince(e.target.value)}
                    className="border-gray-300 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                  />
                </div>

                {/* Updated Since */}
                <div>
                  <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-3">Updated since</label>
                  <Input
                    type="date"
                    value={updatedSince}
                    onChange={(e) => setUpdatedSince(e.target.value)}
                    className="border-gray-300 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                  />
                </div>

                {/* Sort */}
                <div>
                  <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-3">Sort by</label>
                  <Select value={sort} onValueChange={(v: any) => setSort(v)}>
                    <SelectTrigger className="border-gray-300 dark:border-gray-700 dark:bg-gray-800 dark:text-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="created">Created</SelectItem>
                      <SelectItem value="updated">Updated</SelectItem>
                      <SelectItem value="comments">Comments</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Order */}
                <div>
                  <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-3">Order</label>
                  <Select value={order} onValueChange={(v: any) => setOrder(v)}>
                    <SelectTrigger className="border-gray-300 dark:border-gray-700 dark:bg-gray-800 dark:text-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="desc">Descending</SelectItem>
                      <SelectItem value="asc">Ascending</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Language */}
                <div>
                  <label className="block text-sm font-semibold text-gray-900 dark:text-white mb-3">Language</label>
                  <Select value={language} onValueChange={setLanguage}>
                    <SelectTrigger className="border-gray-300 dark:border-gray-700 dark:bg-gray-800 dark:text-white">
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
              </div>

              {/* Filter Buttons */}
              <div className="mt-6 flex gap-3">
                <Button onClick={fetchBugBounties} className="bg-gray-900 hover:bg-black text-white dark:bg-white dark:text-black dark:hover:bg-gray-100 shadow-md">
                  Apply filters
                </Button>
                <Button onClick={clearFilters} variant="outline" className="border-gray-300 dark:border-gray-700 text-gray-900 dark:text-white hover:bg-gray-100 dark:hover:bg-gray-800">
                  Clear all
                </Button>
              </div>
            </div>
          )}
        </div>

        {/* Error */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900 rounded-lg flex items-start gap-3">
            <AlertCircle className="h-5 w-5 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" />
            <p className="text-red-700 dark:text-red-400 text-sm">{error}</p>
          </div>
        )}

        {/* Loading */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <Loader2 className="h-10 w-10 animate-spin text-gray-800 dark:text-gray-200 mb-4" />
            <p className="text-gray-600 dark:text-gray-400">Searching bounties...</p>
          </div>
        ) : issues.length === 0 ? (
          <div className="text-center py-16">
            <div className="p-4 bg-gray-200 dark:bg-gray-800 rounded-full w-20 h-20 flex items-center justify-center mx-auto mb-4">
              <Shield className="h-10 w-10 text-gray-600 dark:text-gray-400" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">No bounties found</h3>
            <p className="text-gray-600 dark:text-gray-400 max-w-md mx-auto">
              Try adjusting your filters or check back later for new opportunities.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-4">
              Found <span className="text-gray-900 dark:text-white font-semibold">{issues.length}</span> bounty issue{issues.length !== 1 ? "s" : ""}
            </div>
            
            {issues.map((issue) => {
              const or = parseOwnerRepo(issue.repository_url)
              return (
                <Card 
                  key={issue.id} 
                  className="hover:shadow-lg transition-all border-l-4 border-l-gray-900 dark:border-l-white bg-white dark:bg-gray-900 hover:bg-gray-50 dark:hover:bg-gray-800 border-gray-200 dark:border-gray-800"
                >
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <a 
                            href={issue.html_url} 
                            target="_blank" 
                            rel="noreferrer" 
                            className="text-lg font-bold text-gray-900 dark:text-white hover:text-gray-700 dark:hover:text-gray-300 transition-colors"
                          >
                            #{issue.number} {issue.title}
                          </a>
                        </div>
                        <div className="flex flex-wrap gap-2 items-center">
                          <Badge className="bg-gray-900 dark:bg-white text-white dark:text-black">
                            Open
                          </Badge>
                          {or && (
                            <Badge variant="outline" className="border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-300">
                              {or.owner}/{or.repo}
                            </Badge>
                          )}
                        </div>
                        {issue.body && (
                          <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2 mt-2">
                            {issue.body}
                          </p>
                        )}
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600 dark:text-gray-400 mb-4">
                      <div className="flex items-center gap-2">
                        <img
                          src={issue.user.avatar_url}
                          alt={issue.user.login}
                          className="w-5 h-5 rounded-full"
                        />
                        <span className="font-medium text-gray-900 dark:text-white">{issue.user.login}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Calendar className="h-4 w-4" />
                        <span>{new Date(issue.created_at).toLocaleDateString()}</span>
                      </div>
                      {issue.comments > 0 && (
                        <div className="flex items-center gap-1">
                          <MessageSquare className="h-4 w-4" />
                          <span>{issue.comments} comment{issue.comments !== 1 ? "s" : ""}</span>
                        </div>
                      )}
                    </div>
                    
                    {issue.labels?.length > 0 && (
                      <div className="flex flex-wrap gap-2 mb-4">
                        {issue.labels.map((label: any) => (
                          <Badge
                            key={label.name}
                            variant="outline"
                            className="border-gray-300 dark:border-gray-700"
                            style={label.color ? { borderColor: `#${label.color}30`, color: `#${label.color}` } : undefined}
                          >
                            {label.name}
                          </Badge>
                        ))}
                      </div>
                    )}

                    <div className="flex gap-2">
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className="border-gray-300 dark:border-gray-700 text-gray-900 dark:text-white hover:bg-gray-100 dark:hover:bg-gray-800"
                        asChild
                      >
                        <a href={issue.html_url} target="_blank" rel="noreferrer">
                          Open on GitHub
                        </a>
                      </Button>
                      {or && (
                        <Button 
                          variant="outline" 
                          size="sm" 
                          onClick={() => goToRepoIssues(issue)}
                          className="border-gray-300 dark:border-gray-700 text-gray-900 dark:text-white hover:bg-gray-100 dark:hover:bg-gray-800"
                        >
                          View repo
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
