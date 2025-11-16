export interface GitHubRepository {
  id: number
  name: string
  full_name: string
  description: string | null
  language: string | null
  stargazers_count: number
  forks_count: number
  open_issues_count: number
  owner: {
    login: string
    avatar_url: string
  }
  html_url: string
  created_at: string
  updated_at: string
  topics?: string[]
}

export interface GitHubIssue {
  id: number
  number: number
  title: string
  body: string | null
  state: "open" | "closed"
  user: {
    login: string
    avatar_url: string
  }
  labels: Array<{
    name: string
    color: string
  }>
  created_at: string
  updated_at: string
  html_url: string
  comments: number
  repository_url?: string
}

export interface SearchRepositoriesResponse {
  total_count: number
  incomplete_results: boolean
  items: GitHubRepository[]
}

const GITHUB_API_BASE = "https://api.github.com"
const INTERNAL_API_BASE = "/api/github"

export interface SearchIssuesResponse {
  total_count: number
  incomplete_results: boolean
  items: GitHubIssue[]
}

export async function searchRepositories(params: {
  language?: string
  sort?: "stars" | "forks" | "updated" | "created"
  order?: "asc" | "desc"
  per_page?: number
  page?: number
  query?: string
}): Promise<SearchRepositoriesResponse> {
  const {
    language,
    sort = "stars",
    order = "desc",
    per_page = 30,
    page = 1,
    query = "",
  } = params

  let searchQuery = query || "is:public"
  
  if (language && language !== "all") {
    const normalizedLanguage = normalizeLanguage(language)
    searchQuery += ` language:${normalizedLanguage}`
  }

  const isBrowser = typeof window !== "undefined"
  const url = new URL(
    isBrowser ? `${INTERNAL_API_BASE}/search` : `${GITHUB_API_BASE}/search/repositories`,
    isBrowser ? window.location.origin : undefined
  )
  url.searchParams.set("q", searchQuery)
  url.searchParams.set("sort", sort)
  url.searchParams.set("order", order)
  url.searchParams.set("per_page", per_page.toString())
  url.searchParams.set("page", page.toString())

  const response = await fetch(isBrowser ? `${INTERNAL_API_BASE}/search?${url.searchParams.toString()}` : url.toString())

  if (!response.ok) {
    let message = response.statusText
    try {
      const data = await response.json()
      if (data?.message) message = data.message
    } catch {}
    throw new Error(`GitHub API error (${response.status}): ${message}`)
  }

  return response.json()
}

export async function getRepositoryIssues(
  owner: string,
  repo: string,
  state: "open" | "closed" | "all" = "open",
  sort?: "created" | "updated" | "comments",
  direction?: "asc" | "desc"
): Promise<GitHubIssue[]> {
  const isBrowser = typeof window !== "undefined"
  const url = new URL(
    isBrowser ? `${INTERNAL_API_BASE}/repos/${owner}/${repo}/issues` : `${GITHUB_API_BASE}/repos/${owner}/${repo}/issues`,
    isBrowser ? window.location.origin : undefined
  )
  url.searchParams.set("state", state)
  url.searchParams.set("per_page", "100")
  if (sort) url.searchParams.set("sort", sort)
  if (direction) url.searchParams.set("direction", direction)

  const response = await fetch(isBrowser ? `${INTERNAL_API_BASE}/repos/${owner}/${repo}/issues?${url.searchParams.toString()}` : url.toString())

  if (!response.ok) {
    let message = response.statusText
    try {
      const data = await response.json()
      if (data?.message) message = data.message
    } catch {}
    throw new Error(`GitHub API error (${response.status}): ${message}`)
  }

  const data = await response.json()
  return Array.isArray(data) ? data.filter((item: any) => !("pull_request" in item)) : []
}

export async function getRepository(
  owner: string,
  repo: string
): Promise<GitHubRepository> {
  const isBrowser = typeof window !== "undefined"
  const url = isBrowser ? `${INTERNAL_API_BASE}/repos/${owner}/${repo}` : `${GITHUB_API_BASE}/repos/${owner}/${repo}`
  const response = await fetch(url)

  if (!response.ok) {
    let message = response.statusText
    try {
      const data = await response.json()
      if (data?.message) message = data.message
    } catch {}
    throw new Error(`GitHub API error (${response.status}): ${message}`)
  }

  return response.json()
}

function normalizeLanguage(language: string): string {
  const value = language.toLowerCase()
  switch (value) {
    case "cpp":
      return "C++"
    case "csharp":
      return "C#"
    default:
      return language
  }
}

export async function searchBugBountyRepositories(params: {
  language?: string
  sort?: "stars" | "forks" | "updated" | "created"
  order?: "asc" | "desc"
  per_page?: number
  page?: number
}): Promise<SearchRepositoriesResponse> {
  const {
    language,
    sort = "stars",
    order = "desc",
    per_page = 30,
    page = 1,
  } = params

  // Search for repositories with bug bounty indicators:
  // - Topics: bug-bounty, security, bounty
  // - Description keywords: bug bounty, security bounty, responsible disclosure
  let searchQuery = "is:public (topic:bug-bounty OR topic:bounty OR \"bug bounty\" OR \"security bounty\" OR \"bounty program\" OR \"responsible disclosure\")"
  
  if (language && language !== "all") {
    const normalizedLanguage = normalizeLanguage(language)
    searchQuery += ` language:${normalizedLanguage}`
  }

  const isBrowser = typeof window !== "undefined"
  const url = new URL(
    isBrowser ? `${INTERNAL_API_BASE}/search` : `${GITHUB_API_BASE}/search/repositories`,
    isBrowser ? window.location.origin : undefined
  )
  url.searchParams.set("q", searchQuery)
  url.searchParams.set("sort", sort)
  url.searchParams.set("order", order)
  url.searchParams.set("per_page", per_page.toString())
  url.searchParams.set("page", page.toString())

  const response = await fetch(isBrowser ? `${INTERNAL_API_BASE}/search?${url.searchParams.toString()}` : url.toString())

  if (!response.ok) {
    let message = response.statusText
    try {
      const data = await response.json()
      if (data?.message) message = data.message
    } catch {}
    throw new Error(`GitHub API error (${response.status}): ${message}`)
  }

  return response.json()
}

export async function searchBugBountyIssues(params: {
  sort?: "comments" | "created" | "updated"
  order?: "asc" | "desc"
  per_page?: number
  page?: number
  labels?: string[]
  org?: string
  repo?: string // owner/repo
  keywords?: string
  minComments?: number
  createdSince?: string // YYYY-MM-DD
  updatedSince?: string // YYYY-MM-DD
  language?: string
}): Promise<SearchIssuesResponse> {
  const {
    sort = "created",
    order = "desc",
    per_page = 30,
    page = 1,
    labels,
    org,
    repo,
    keywords,
    minComments,
    createdSince,
    updatedSince,
    language,
  } = params

  // Build base qualifiers
  const qualifiers: string[] = ["is:issue", "is:open"]

  // Labels: default common bounty labels if none provided
  const defaultLabels = ["bounty", "bug-bounty", "💎 Bounty"]
  const effectiveLabels = labels && labels.length > 0 ? labels : defaultLabels
  const labelPart = effectiveLabels
    .map((l) => `label:${JSON.stringify(l)}`) // JSON.stringify for safe quoting
    .join(" OR ")

  // Keywords in title/body
  const keywordPart = keywords && keywords.trim().length > 0 ? `${JSON.stringify(keywords.trim())} in:title,body` : ""

  // Repo / org filters
  if (repo && repo.includes("/")) qualifiers.push(`repo:${repo}`)
  if (org) qualifiers.push(`org:${org}`)

  // Comments and date ranges
  if (typeof minComments === "number" && minComments > 0) {
    qualifiers.push(`comments:>=${minComments}`)
  }
  if (createdSince) qualifiers.push(`created:>=${createdSince}`)
  if (updatedSince) qualifiers.push(`updated:>=${updatedSince}`)
  if (language && language !== "all") {
    const normalizedLanguage = normalizeLanguage(language)
    qualifiers.push(`language:${normalizedLanguage}`)
  }

  const parts: string[] = []
  if (labelPart) parts.push(`(${labelPart})`)
  if (keywordPart) parts.push(keywordPart)

  const qPrimary = `${qualifiers.join(" ")} ${parts.join(" ")}`.trim()
  const qFallback = `${qualifiers.join(" ")} bounty in:title,body`

  const isBrowser = typeof window !== "undefined"
  const buildUrl = (q: string) => new URL(
    isBrowser ? `${INTERNAL_API_BASE}/search/issues` : `${GITHUB_API_BASE}/search/issues`,
    isBrowser ? window.location.origin : undefined
  )

  const makeRequest = async (q: string) => {
    const url = buildUrl(q)
    url.searchParams.set("q", q)
    url.searchParams.set("sort", sort)
    url.searchParams.set("order", order)
    url.searchParams.set("per_page", per_page.toString())
    url.searchParams.set("page", page.toString())
    const res = await fetch(isBrowser ? `${INTERNAL_API_BASE}/search/issues?${url.searchParams.toString()}` : url.toString())
    if (!res.ok) {
      let message = res.statusText
      try {
        const data = await res.json()
        if (data?.message) message = data.message
      } catch {}
      throw new Error(`GitHub API error (${res.status}): ${message}`)
    }
    return (await res.json()) as SearchIssuesResponse
  }

  // Try primary query; if it yields no results and no explicit filters were provided, fallback to broader text search
  let data = await makeRequest(qPrimary)

  const hasExplicitFilters =
    (labels && labels.length > 0) ||
    !!org ||
    !!repo ||
    !!keywords ||
    (typeof minComments === "number" && minComments > 0) ||
    !!createdSince ||
    !!updatedSince

  if (!data?.items?.length && !hasExplicitFilters) {
    data = await makeRequest(qFallback)
  }

  // Filter out any PRs defensively if present
  data.items = Array.isArray(data.items) ? data.items.filter((item: any) => !("pull_request" in item)) : []
  return data
}

