import { notFound } from "next/navigation"
import Link from "next/link"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { getRepository, getRepositoryIssues, type GitHubRepository, type GitHubIssue } from "@/lib/github"
import { ArrowLeft, Star, GitFork, AlertCircle, ExternalLink, Calendar, MessageSquare } from "lucide-react"
import SortControls from "./SortControls"
import { ThemeToggle } from "@/components/theme-toggle"

interface PageProps {
  params: Promise<{
    owner: string
    repo: string
  }>
  searchParams?: Promise<Record<string, string | string[] | undefined>>
}

export default async function RepoIssuesPage({ params, searchParams }: PageProps) {
  const { owner, repo } = await params
  const sp = (await searchParams) || {}
  const sortParam = (Array.isArray(sp.sort) ? sp.sort[0] : sp.sort) as "created" | "updated" | "comments" | undefined
  const orderParam = (Array.isArray(sp.order) ? sp.order[0] : sp.order) as "asc" | "desc" | undefined

  let repository: GitHubRepository
  let issues: GitHubIssue[]

  try {
    [repository, issues] = await Promise.all([
      getRepository(owner, repo),
      getRepositoryIssues(owner, repo, "open", sortParam ?? "created", orderParam ?? "desc"),
    ])
  } catch (error) {
    notFound()
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-white via-gray-50 to-gray-100 dark:from-gray-950 dark:via-gray-900 dark:to-black">
      <div className="container mx-auto px-4 py-12">
        <div className="flex items-center justify-between mb-6">
          <Link href="/">
            <Button variant="ghost" className="text-gray-700 dark:text-gray-300 hover:text-black dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Repositories
            </Button>
          </Link>
          <ThemeToggle />
        </div>

        {/* Repository Header Card */}
        <Card className="mb-8 bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-800">
          <CardHeader>
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <CardTitle className="text-3xl text-gray-900 dark:text-white">{repository.name}</CardTitle>
                  <Badge className="bg-gray-200 dark:bg-gray-800 text-gray-800 dark:text-gray-200">
                    {repository.language || "N/A"}
                  </Badge>
                </div>
                <CardDescription className="text-base text-gray-600 dark:text-gray-400 mb-4">
                  {repository.description || "No description"}
                </CardDescription>
                <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600 dark:text-gray-400">
                  <div className="flex items-center gap-1">
                    <Star className="h-4 w-4" />
                    <span>{repository.stargazers_count.toLocaleString()} stars</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <GitFork className="h-4 w-4" />
                    <span>{repository.forks_count.toLocaleString()} forks</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <AlertCircle className="h-4 w-4" />
                    <span>{repository.open_issues_count} open issues</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Calendar className="h-4 w-4" />
                    <span>Updated {new Date(repository.updated_at).toLocaleDateString()}</span>
                  </div>
                </div>
              </div>
              <img
                src={repository.owner.avatar_url}
                alt={repository.owner.login}
                className="w-16 h-16 rounded-full flex-shrink-0"
              />
            </div>
          </CardHeader>
          <CardContent>
            <a
              href={repository.html_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex"
            >
              <Button className="bg-black hover:bg-gray-900 text-white dark:bg-white dark:text-black dark:hover:bg-gray-100 gap-2">
                View on GitHub
                <ExternalLink className="h-4 w-4" />
              </Button>
            </a>
          </CardContent>
        </Card>

        {/* Issues Section */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Open Issues</h2>
              <p className="text-gray-600 dark:text-gray-400">
                {issues.length} open issue{issues.length !== 1 ? "s" : ""}
              </p>
            </div>
            <SortControls />
          </div>
        </div>

        {/* Issues List */}
        {issues.length === 0 ? (
          <Card className="bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-800">
            <CardContent className="py-12 text-center">
              <AlertCircle className="h-12 w-12 mx-auto mb-4 text-gray-400 dark:text-gray-600" />
              <p className="text-gray-600 dark:text-gray-400">No open issues found.</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {issues.map((issue) => (
              <Card
                key={issue.id}
                className="hover:shadow-lg transition-all bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-800 hover:border-gray-400 dark:hover:border-gray-600 border-l-4 border-l-black dark:border-l-white"
              >
                <CardHeader>
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <CardTitle className="text-xl text-gray-900 dark:text-white">
                          <a
                            href={issue.html_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="hover:underline hover:text-gray-700 dark:hover:text-gray-300 transition-colors"
                          >
                            #{issue.number} {issue.title}
                          </a>
                        </CardTitle>
                        <Badge className="bg-gray-200 dark:bg-gray-800 text-gray-800 dark:text-gray-200">
                          {issue.state}
                        </Badge>
                      </div>
                      {issue.body && (
                        <CardDescription className="line-clamp-3 mt-2 text-gray-600 dark:text-gray-400">
                          {issue.body}
                        </CardDescription>
                      )}
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600 dark:text-gray-400 mb-4">
                    <div className="flex items-center gap-1">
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
                  {issue.labels.length > 0 && (
                    <div className="flex flex-wrap gap-2 mb-4">
                      {issue.labels.map((label) => (
                        <Badge
                          key={label.name}
                          variant="outline"
                          className="border-gray-300 dark:border-gray-700"
                          style={{
                            borderColor: label.color ? `#${label.color}40` : undefined,
                            color: label.color ? `#${label.color}` : undefined,
                          }}
                        >
                          {label.name}
                        </Badge>
                      ))}
                    </div>
                  )}
                  <div className="flex gap-2">
                    <a
                      href={issue.html_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex"
                    >
                      <Button variant="outline" size="sm" className="border-gray-300 dark:border-gray-700 text-gray-900 dark:text-white hover:bg-gray-100 dark:hover:bg-gray-800">
                        View Issue
                        <ExternalLink className="h-4 w-4 ml-2" />
                      </Button>
                    </a>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
