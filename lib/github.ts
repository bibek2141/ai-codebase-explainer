export function parseRepoUrl(url: string) {
  const match = url.match(/github\.com\/([^/]+)\/([^/\s]+)/);
  if (!match) return null;
  return { owner: match[1], repo: match[2].replace(/\.git$/, "") };
}

export async function fetchRepoContext(owner: string, repo: string) {
  const headers = { Accept: "application/vnd.github+json" };

  const repoRes = await fetch(`https://api.github.com/repos/${owner}/${repo}`, { headers });
  if (!repoRes.ok) throw new Error("Repository not found or private");
  const repoData = await repoRes.json();
  const branch = repoData.default_branch;

  const treeRes = await fetch(
    `https://api.github.com/repos/${owner}/${repo}/git/trees/${branch}?recursive=1`,
    { headers }
  );
  const treeData = await treeRes.json();
  const files: string[] = (treeData.tree ?? [])
    .filter((f: { type: string }) => f.type === "blob")
    .map((f: { path: string }) => f.path)
    .filter((p: string) => !p.includes("node_modules") && !p.startsWith("."))
    .slice(0, 200);

  const keyFiles = ["README.md", "package.json", "requirements.txt", "Cargo.toml", "go.mod"];
  const contents: string[] = [];
  for (const path of keyFiles) {
    if (!files.includes(path)) continue;
    const res = await fetch(
      `https://raw.githubusercontent.com/${owner}/${repo}/${branch}/${path}`
    );
    if (res.ok) {
      const text = await res.text();
      contents.push(`--- ${path} ---\n${text.slice(0, 4000)}`);
    }
  }

  return {
    description: repoData.description ?? "",
    language: repoData.language ?? "",
    stars: repoData.stargazers_count,
    files,
    contents: contents.join("\n\n"),
  };
}