interface Params {
  params: {
    owner: string
    repo: string
  }
}

export async function GET(req: Request, { params }: Params) {
  const { owner, repo } = params
  const url = new URL(req.url)
  const state = url.searchParams.get("state") ?? "open"
  const per_page = url.searchParams.get("per_page") ?? "100"
  const sort = url.searchParams.get("sort") ?? undefined
  const direction = url.searchParams.get("direction") ?? undefined

  const gh = new URL(`https://api.github.com/repos/${owner}/${repo}/issues`)
  gh.searchParams.set("state", state)
  gh.searchParams.set("per_page", per_page)
  if (sort) gh.searchParams.set("sort", sort)
  if (direction) gh.searchParams.set("direction", direction)

  const headers: HeadersInit = {
    Accept: "application/vnd.github+json",
  }
  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`
  }

  const res = await fetch(gh.toString(), { headers })
  const data = await res.json()

  // Filter out pull requests server-side
  const issuesOnly = Array.isArray(data) ? data.filter((item) => !("pull_request" in item)) : []
  return new Response(JSON.stringify(issuesOnly), {
    status: res.status,
    headers: { "content-type": "application/json" },
  })
}


