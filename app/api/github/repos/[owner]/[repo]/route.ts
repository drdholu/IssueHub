interface Params {
  params: {
    owner: string
    repo: string
  }
}

export async function GET(_req: Request, { params }: Params) {
  const { owner, repo } = params
  const gh = `https://api.github.com/repos/${owner}/${repo}`

  const headers: HeadersInit = {
    Accept: "application/vnd.github+json",
  }
  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`
  }

  const res = await fetch(gh, { headers })
  const text = await res.text()
  return new Response(text, {
    status: res.status,
    headers: { "content-type": res.headers.get("content-type") || "application/json" },
  })
}


