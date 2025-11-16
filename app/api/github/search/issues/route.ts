export async function GET(req: Request) {
  const url = new URL(req.url)
  const q = url.searchParams.get("q") ?? ""
  const sort = url.searchParams.get("sort") ?? "created" // comments|created|updated
  const order = url.searchParams.get("order") ?? "desc"
  const per_page = url.searchParams.get("per_page") ?? "30"
  const page = url.searchParams.get("page") ?? "1"

  const gh = new URL("https://api.github.com/search/issues")
  gh.searchParams.set("q", q)
  gh.searchParams.set("sort", sort)
  gh.searchParams.set("order", order)
  gh.searchParams.set("per_page", per_page)
  gh.searchParams.set("page", page)

  const headers: HeadersInit = {
    Accept: "application/vnd.github+json",
  }
  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`
  }

  const res = await fetch(gh.toString(), { headers })
  const text = await res.text()
  return new Response(text, {
    status: res.status,
    headers: { "content-type": res.headers.get("content-type") || "application/json" },
  })
}


