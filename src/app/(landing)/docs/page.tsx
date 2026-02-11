import Link from "next/link";

function Logo() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="shrink-0">
      <path d="M12 2L2 7L12 12L22 7L12 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M2 17L12 22L22 17" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M2 12L12 17L22 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function DocsPage() {
  return (
    <div className="min-h-screen bg-white text-zinc-900 font-sans">
      {/* Navbar */}
      <nav className="fixed top-0 w-full z-50 border-b border-zinc-100 bg-white/80 backdrop-blur-xl">
        <div className="max-w-6xl mx-auto px-6 h-14 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="bg-zinc-900 text-white p-1 rounded-md"><Logo /></div>
            <span className="text-sm font-bold tracking-tight">Contextory</span>
          </Link>
          <div className="flex items-center gap-3">
            <Link href="/" className="text-[13px] font-medium text-zinc-500 hover:text-zinc-900 transition-colors">Home</Link>
            <Link href="/login" className="text-[13px] font-medium text-zinc-500 hover:text-zinc-900 transition-colors">Sign in</Link>
            <Link href="/dashboard" className="text-[13px] font-medium text-white bg-zinc-900 hover:bg-zinc-800 px-3 py-1.5 rounded-md transition-all">Open App</Link>
          </div>
        </div>
      </nav>

      <div className="max-w-4xl mx-auto px-6 pt-28 pb-24">
        {/* Header */}
        <div className="mb-16">
          <div className="inline-flex items-center gap-2 px-2 py-1 rounded-full bg-zinc-50 border border-zinc-100 text-zinc-500 text-[11px] font-medium uppercase tracking-wider mb-6">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
            Documentation
          </div>
          <h1 className="text-4xl font-semibold tracking-tight mb-4">MCP Setup Guide</h1>
          <p className="text-lg text-zinc-500 max-w-2xl">Connect Contextory to Claude, ChatGPT, or your own AI agents using the Model Context Protocol.</p>
        </div>

        {/* What is MCP */}
        <section className="mb-16">
          <h2 className="text-2xl font-semibold tracking-tight mb-4">What is MCP?</h2>
          <p className="text-zinc-600 leading-relaxed mb-4">
            The Model Context Protocol (MCP) is an open standard that lets AI assistants connect to external data sources and tools. Contextory includes a built-in MCP server that gives your AI full access to your workspaces, projects, objects, items, and contexts.
          </p>
          <p className="text-zinc-600 leading-relaxed">
            Instead of copy-pasting context into every conversation, your AI reads directly from Contextory — always up to date, always structured.
          </p>
        </section>

        {/* Prerequisites */}
        <section className="mb-16">
          <h2 className="text-2xl font-semibold tracking-tight mb-4">Prerequisites</h2>
          <ul className="space-y-3 text-zinc-600">
            <li className="flex gap-3">
              <span className="text-zinc-400 font-mono text-sm mt-0.5">1.</span>
              <span>Contextory running locally or deployed (default: <code className="bg-zinc-100 px-1.5 py-0.5 rounded text-sm">https://contextory.xyz</code>)</span>
            </li>
            <li className="flex gap-3">
              <span className="text-zinc-400 font-mono text-sm mt-0.5">2.</span>
              <span>Node.js installed (v18+)</span>
            </li>
            <li className="flex gap-3">
              <span className="text-zinc-400 font-mono text-sm mt-0.5">3.</span>
              <span>An API key from Contextory (Settings → API Keys, starts with <code className="bg-zinc-100 px-1.5 py-0.5 rounded text-sm">ctx_</code>)</span>
            </li>
          </ul>
        </section>

        {/* Build the MCP Server */}
        <section className="mb-16">
          <h2 className="text-2xl font-semibold tracking-tight mb-4">Build the MCP Server</h2>
          <p className="text-zinc-600 leading-relaxed mb-4">
            The MCP server lives inside the Contextory project. Build it first:
          </p>
          <div className="bg-zinc-900 text-zinc-100 rounded-xl p-5 font-mono text-sm overflow-x-auto">
            <div className="text-zinc-500 mb-1"># Navigate to the MCP server directory</div>
            <div><span className="text-emerald-400">cd</span> info-dashboard/mcp-server</div>
            <div className="mt-3 text-zinc-500"># Install dependencies</div>
            <div><span className="text-emerald-400">npm</span> install</div>
            <div className="mt-3 text-zinc-500"># Build</div>
            <div><span className="text-emerald-400">npm</span> run build</div>
          </div>
          <p className="text-sm text-zinc-500 mt-3">This compiles TypeScript to <code className="bg-zinc-100 px-1.5 py-0.5 rounded text-sm text-zinc-700">build/index.js</code>.</p>
        </section>

        {/* Claude Desktop */}
        <section className="mb-16">
          <h2 className="text-2xl font-semibold tracking-tight mb-4">Connect to Claude Desktop</h2>
          <p className="text-zinc-600 leading-relaxed mb-4">
            Add this to your Claude Desktop config file:
          </p>
          <ul className="text-sm text-zinc-500 mb-4 space-y-1">
            <li>macOS: <code className="bg-zinc-100 px-1.5 py-0.5 rounded text-zinc-700">~/Library/Application Support/Claude/claude_desktop_config.json</code></li>
            <li>Windows: <code className="bg-zinc-100 px-1.5 py-0.5 rounded text-zinc-700">%APPDATA%\Claude\claude_desktop_config.json</code></li>
          </ul>
          <div className="bg-zinc-900 text-zinc-100 rounded-xl p-5 font-mono text-sm overflow-x-auto">
            <pre>{`{
  "mcpServers": {
    "contextory": {
      "command": "node",
      "args": ["/absolute/path/to/mcp-server/build/index.js"],
      "env": {
        "CONTEXTORY_URL": "https://contextory.xyz",
        "CONTEXTORY_API_KEY": "ctx_your_api_key_here"
      }
    }
  }
}`}</pre>
          </div>
          <p className="text-sm text-zinc-500 mt-3">Replace the path and API key with your actual values. Restart Claude Desktop after saving.</p>
        </section>

        {/* Claude Code */}
        <section className="mb-16">
          <h2 className="text-2xl font-semibold tracking-tight mb-4">Connect to Claude Code (CLI)</h2>
          <p className="text-zinc-600 leading-relaxed mb-4">
            Add to your <code className="bg-zinc-100 px-1.5 py-0.5 rounded text-sm">~/.claude.json</code> or project-level <code className="bg-zinc-100 px-1.5 py-0.5 rounded text-sm">.mcp.json</code>:
          </p>
          <div className="bg-zinc-900 text-zinc-100 rounded-xl p-5 font-mono text-sm overflow-x-auto">
            <pre>{`{
  "mcpServers": {
    "contextory": {
      "command": "node",
      "args": ["/absolute/path/to/mcp-server/build/index.js"],
      "env": {
        "CONTEXTORY_URL": "https://contextory.xyz",
        "CONTEXTORY_API_KEY": "ctx_your_api_key_here"
      }
    }
  }
}`}</pre>
          </div>
        </section>

        {/* Environment Variables */}
        <section className="mb-16">
          <h2 className="text-2xl font-semibold tracking-tight mb-4">Environment Variables</h2>
          <div className="border border-zinc-200 rounded-xl overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-zinc-50 border-b border-zinc-200">
                <tr>
                  <th className="text-left px-4 py-3 font-semibold">Variable</th>
                  <th className="text-left px-4 py-3 font-semibold">Default</th>
                  <th className="text-left px-4 py-3 font-semibold">Description</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                <tr>
                  <td className="px-4 py-3 font-mono text-xs">CONTEXTORY_URL</td>
                  <td className="px-4 py-3 text-zinc-500">https://contextory.xyz</td>
                  <td className="px-4 py-3 text-zinc-600">Contextory URL. No user ID needed — your API key identifies your account</td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-mono text-xs">CONTEXTORY_API_KEY</td>
                  <td className="px-4 py-3 text-zinc-500">(required)</td>
                  <td className="px-4 py-3 text-zinc-600">Your personal API key (starts with <code className="bg-zinc-100 px-1 py-0.5 rounded">ctx_</code>). Create one in Settings → API Keys. This identifies your account</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* Available Tools */}
        <section className="mb-16">
          <h2 className="text-2xl font-semibold tracking-tight mb-4">Available Tools</h2>
          <p className="text-zinc-600 leading-relaxed mb-6">
            Once connected, your AI gets access to 40+ tools for full CRUD on all Contextory entities:
          </p>
          <div className="grid gap-4 sm:grid-cols-2">
            {[
              { name: "Workspaces", tools: "list, create, update, delete", desc: "Top-level containers" },
              { name: "Projects", tools: "list, create, update, delete", desc: "Organized under workspaces" },
              { name: "Objects", tools: "list, create, update, delete", desc: "Data schemas with typed fields" },
              { name: "Items", tools: "list, create, update, delete", desc: "Entries with markdown + properties" },
              { name: "Contexts", tools: "list, create, update, delete", desc: "Visual relationship graphs" },
              { name: "Markdown", tools: "get, update", desc: "Rich content for items/contexts" },
              { name: "Item Context", tools: "get, update, add node", desc: "AI-generated context trees" },
              { name: "Connections", tools: "list, create, update, delete", desc: "External integrations" },
            ].map((group) => (
              <div key={group.name} className="border border-zinc-200 rounded-xl p-4">
                <h3 className="font-semibold text-sm mb-1">{group.name}</h3>
                <p className="text-xs text-zinc-500 mb-2">{group.desc}</p>
                <p className="text-xs font-mono text-zinc-400">{group.tools}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Example Usage */}
        <section className="mb-16">
          <h2 className="text-2xl font-semibold tracking-tight mb-4">Example Usage</h2>
          <p className="text-zinc-600 leading-relaxed mb-4">
            Once connected, just talk to your AI naturally:
          </p>
          <div className="space-y-3">
            {[
              { prompt: "List all my workspaces", tool: "list_workspaces" },
              { prompt: "Create a project called 'Q1 Launch' in my Engineering workspace", tool: "create_project" },
              { prompt: "Show me all items in the Tasks object", tool: "list_items" },
              { prompt: "Add a context node about the auth decision", tool: "add_context_node" },
              { prompt: "What's the markdown content for this item?", tool: "get_markdown" },
            ].map((example) => (
              <div key={example.tool} className="flex items-start gap-4 bg-zinc-50 border border-zinc-100 rounded-xl p-4">
                <div className="flex-1">
                  <p className="text-sm font-medium text-zinc-900">&ldquo;{example.prompt}&rdquo;</p>
                </div>
                <code className="text-xs bg-zinc-200 px-2 py-1 rounded font-mono text-zinc-600 shrink-0">{example.tool}</code>
              </div>
            ))}
          </div>
        </section>

        {/* Troubleshooting */}
        <section className="mb-16">
          <h2 className="text-2xl font-semibold tracking-tight mb-4">Troubleshooting</h2>
          <div className="space-y-6">
            <div>
              <h3 className="font-semibold text-sm mb-2">Server not connecting</h3>
              <p className="text-sm text-zinc-600">Make sure Contextory is running and the <code className="bg-zinc-100 px-1 py-0.5 rounded">CONTEXTORY_URL</code> is reachable. Check that you ran <code className="bg-zinc-100 px-1 py-0.5 rounded">npm run build</code> in the mcp-server directory.</p>
            </div>
            <div>
              <h3 className="font-semibold text-sm mb-2">Authentication errors</h3>
              <p className="text-sm text-zinc-600">Verify your API key starts with <code className="bg-zinc-100 px-1 py-0.5 rounded">ctx_</code> and is active in Settings → API Keys. Write operations (create, update, delete) require authentication.</p>
            </div>
            <div>
              <h3 className="font-semibold text-sm mb-2">Tools not showing up</h3>
              <p className="text-sm text-zinc-600">Restart Claude Desktop / Claude Code after editing the config file. Ensure the path to <code className="bg-zinc-100 px-1 py-0.5 rounded">build/index.js</code> is an absolute path.</p>
            </div>
          </div>
        </section>

        {/* Footer */}
        <div className="border-t border-zinc-200 pt-8 flex items-center justify-between text-sm text-zinc-500">
          <Link href="/" className="hover:text-zinc-900 transition-colors">&larr; Back to home</Link>
          <Link href="/login" className="hover:text-zinc-900 transition-colors">Open Contextory &rarr;</Link>
        </div>
      </div>
    </div>
  );
}
