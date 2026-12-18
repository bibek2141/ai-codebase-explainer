"use client";

import { useCompletion } from "@ai-sdk/react";
import { useState } from "react";
import ReactMarkdown from "react-markdown";

export default function Home() {
  const [repoUrl, setRepoUrl] = useState("");
  const { completion, complete, isLoading, error } = useCompletion({
    api: "/api/explain",
    streamProtocol: "text",
  });

  return (
    <main className="mx-auto min-h-screen max-w-3xl p-8">
      <h1 className="text-4xl font-bold">AI Codebase Explainer</h1>
      <p className="mt-2 text-zinc-400">
        Paste a GitHub repo URL and get a streamed architecture explanation.
      </p>
      <form
        className="mt-8 flex gap-3"
        onSubmit={(e) => {
          e.preventDefault();
          complete(repoUrl);
        }}
      >
        <input
          value={repoUrl}
          onChange={(e) => setRepoUrl(e.target.value)}
          placeholder="https://github.com/bibek2141/job-tracker"
          required
          className="flex-1 rounded-lg border border-zinc-800 bg-zinc-900 px-4 py-2 outline-none focus:border-emerald-400"
        />
        <button
          type="submit"
          disabled={isLoading}
          className="cursor-pointer rounded-full bg-emerald-400 px-5 py-2 font-medium text-zinc-950 hover:bg-emerald-300 transition disabled:opacity-50"
        >
          {isLoading ? "Explaining..." : "Explain"}
        </button>
      </form>
      {error && <p className="mt-6 text-red-400">{error.message}</p>}
      {completion && (
        <div className="prose prose-invert mt-8 max-w-none rounded-xl border border-zinc-800 p-6">
          <ReactMarkdown>{completion}</ReactMarkdown>
        </div>
      )}
    </main>
  );
}
