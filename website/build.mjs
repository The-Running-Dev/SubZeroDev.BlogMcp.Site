// Builds the static site into dist/.
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { defineTheme, renderMasthead } from "subzerodev-platform-ui-masthead";
import { darkTheme, ecosystem, ecosystemLabel } from "subzerodev-platform-ui-masthead/presets/subzerodev";

const address = "https://blog-mcp.subzerodev.com/";
const overview = "Blog MCP: an MCP server that gives an AI agent, or you, checked tools for publishing a Docusaurus blog kept in git.";

const theme = defineTheme({ ...darkTheme.tokens, spaceInlineInset: "0" });
if (!theme.ok) throw new Error(JSON.stringify(theme.errors));

const main = (path) => `https://subzerodev.com/${path}`;
const masthead = renderMasthead({
  brand: { text: "SubZeroDev", href: main("") },
  meta: "Professional uncertainty since 2026.",
  slogan: "Well… Why not?",
  ecosystem,
  labels: { ecosystem: ecosystemLabel, localNav: "Site navigation" },
  localNav: [
    ["", "Effortless Action"], ["ecosystem/", "The Echo System"], ["in-the-wild/", "In the Wild"],
    ["contamination/", "Contamination"], ["testimonials/", "Testimonials"], ["consulting/", "Consulting"],
    ["investors/", "For Investors"], ["contact/", "Contact"],
  ].map(([path, label]) => ({ href: main(path), label })),
  theme: theme.value,
});
if (!masthead.ok) throw new Error(JSON.stringify(masthead.errors));

const css = masthead.value.css + readFileSync(new URL("site.css", import.meta.url), "utf8");
const icon = "data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" fill="#111113"/><text x="16" y="23" text-anchor="middle" font-family="ui-monospace, monospace" font-size="22" fill="#F3F1EC">0</text></svg>');

const escape = (text) => text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
const link = (href, text) => `<a class="link" href="${href}">${escape(text)}</a>`;
const list = (items) => `<ul>${items.map((item) => `<li>${item}</li>`).join("")}</ul>`;

const footer = [
  [main(""), "SubZeroDev.com"],
  ["https://blog.subzerodev.com/", "Journal"],
  ["https://portfolio.subzerodev.com/", "Portfolio"],
  ["https://github.com/The-Running-Dev?tab=repositories", "Projects"],
  [main("contact/"), "Get in Touch"],
];

const tabs = [["index.html", "Overview"], ["setup.html", "Set Up"], ["using.html", "Using It"]];

function page({ title, description, content, current }) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escape(title)}</title>
<meta name="description" content="${escape(description)}">
<meta name="theme-color" content="#111113">
<link rel="canonical" href="${address}${current === "index.html" ? "" : current}">
<meta property="og:type" content="website">
<meta property="og:title" content="${escape(title)}">
<meta property="og:description" content="${escape(description)}">
<meta property="og:url" content="${address}">
<meta property="og:image" content="${address}screenshots/posts.png">
<link rel="icon" href="${icon}">
<style>${css}</style>
</head>
<body>
<div class="page">
${masthead.value.html}
<p class="section-title">Blog MCP</p>
<nav class="section-tabs" aria-label="Pages">${tabs.map(([file, label]) => `<a href="${file}"${current === file ? ' aria-current="page"' : ""}>${label}</a>`).join("")}</nav>
<main class="stack">${content}</main>
<hr class="rule">
<footer class="bar"><p>Trust us… It&#x27;ll be fine. Or not.</p><nav aria-label="Footer links">${footer.map(([href, text]) => link(href, text)).join("")}</nav></footer>
</div>
</body>
</html>
`;
}

const source = "https://github.com/The-Running-Dev/SubZeroDev.Journal/tree/main/tools/blog-mcp";

const part = (heading, items, extra = "") => `<section class="tool stack"><h2>${heading}</h2>${list(items.map(escape))}${extra}</section>`;
const text = (heading, paragraph, extra = "") => `<section class="tool stack"><h2>${heading}</h2><p>${escape(paragraph)}</p>${extra}</section>`;
const shot = (file, width, height, alt, caption) => `<figure class="shot"><a href="screenshots/${file}"><img src="screenshots/${file}" width="${width}" height="${height}" loading="lazy" alt="${escape(alt)}"></a><figcaption class="note">${escape(caption)}</figcaption></figure>`;
const table = (rows) => `<table><tbody>${rows.map(([key, value]) => `<tr><th scope="row">${escape(key)}</th><td>${escape(value)}</td></tr>`).join("")}</tbody></table>`;
const code = (value) => `<pre><code>${escape(value)}</code></pre>`;
const actions = `<p class="cta"><a class="button" href="setup.html">Set It Up</a>${link(source, "Source and full reference")}</p>`;
const size = (file) => { const png = readFileSync(new URL(`screenshots/${file}`, import.meta.url)); return [png.readUInt32BE(16), png.readUInt32BE(20)]; };

const overviewPage = `<h1>Publishing Steps as Tools, Not as Instructions to Remember</h1>
<p>Blog MCP is a server for the Model Context Protocol. It turns the fixed parts of publishing a blog, such as front matter, tags, git and pull requests, into tools an AI agent can call. A web page does the same job for a person.</p>
${actions}
<p class="note">It is built around one Docusaurus blog kept in git. It expects that layout: posts in docs/blog/ with tags.yml and authors.yml.</p>
${shot("posts.png", ...size("posts.png"), "The web page listing four sample posts with date, title, slug, tags, and Edit and Delete buttons", "The post list. All posts in these pictures are made-up samples.")}
${part("What It Does", [
  "Writes and updates posts, adding new tags and authors along with the post.",
  "Checks front matter, slugs, dates, the excerpt marker, leftover template text, tags and hub pages.",
  "Creates branches, stages and commits. Writes are limited to a list of allowed paths.",
  "Pushes, opens a pull request and turns on GitHub auto-merge, only when you allow it.",
  "Watches checks and the deploy, and reports a published address only after the deploy succeeds.",
])}
${part("Ways to Use It", [
  "From an MCP client on your computer, over stdio.",
  "Over HTTP with a bearer token, or with OAuth sign-in for remote connectors.",
  "From the web page: compose a post, or paste a whole Markdown file.",
  "On a timer: hold an open pull request and merge it at a set time.",
  "From a folder: drop a finished Markdown file in and it is published.",
])}
<section class="tool stack"><h2>Compose in the Browser</h2>
<p>One form runs branch, write, commit, push and pull request. Auto-Merge is ticked by default; untick it to review the pull request first.</p>
${shot("compose.png", ...size("compose.png"), "The Compose form with slug, title, description, date, tags, author and body fields", "The Compose view.")}</section>
${part("What It Will Not Do", [
  "There is no tool for force-push, hard reset, clean or rebase.",
  "There is no tool that merges a pull request directly. GitHub auto-merge is the only route.",
  "Pushing to the base branch directly is refused.",
  "The container does not build the site. The full build stays with your CI.",
])}
<section class="tool stack">${actions}</section>`;

const setupPage = `<h1>Set Up</h1>
<p>You need Docker, git, and a git repository laid out like the blog this was built for. Publishing also needs a GitHub token.</p>
<section class="tool stack"><h2>Build the Image</h2>${code(`git clone https://github.com/The-Running-Dev/SubZeroDev.Journal.git
cd SubZeroDev.Journal
docker build -t subzerodev-blog-mcp tools/blog-mcp`)}</section>
<section class="tool stack"><h2>Add It to an MCP Client</h2>
<p>This starts the server over stdio. On first start it clones your blog into a Docker volume; your own checkout is not touched.</p>
${code(`{
  "mcpServers": {
    "blog-publish": {
      "command": "docker",
      "args": [
        "run", "-i", "--rm",
        "-v", "blog-workspace:/workspace",
        "-e", "BLOG_MCP_CLONE_URL=<your blog repository URL>",
        "-e", "BLOG_MCP_GIT_USER_NAME=<commit name>",
        "-e", "BLOG_MCP_GIT_USER_EMAIL=<commit email>",
        "subzerodev-blog-mcp"
      ]
    }
  }
}`)}</section>
<section class="tool stack"><h2>Run the Web Page</h2>
<p>First make a password hash. Then start the server with the hash and a token.</p>
${code(`docker run --rm --entrypoint node subzerodev-blog-mcp \\
  -e "console.log(require('/app/dist/serve/auth.js').hashPassword(process.argv[1]))" '<password>'

export BLOG_MCP_UI_PASSWORD_HASH='<the hash>'
export BLOG_MCP_HTTP_TOKEN='<a long random string>'

docker run --rm -p 127.0.0.1:8765:8765 \\
  -v blog-workspace:/workspace \\
  -e BLOG_MCP_CLONE_URL='<your blog repository URL>' \\
  -e BLOG_MCP_GIT_USER_NAME='<commit name>' \\
  -e BLOG_MCP_GIT_USER_EMAIL='<commit email>' \\
  -e BLOG_MCP_HTTP_HOST=0.0.0.0 \\
  -e BLOG_MCP_HTTP_TOKEN -e BLOG_MCP_UI_PASSWORD_HASH -e GH_TOKEN \\
  subzerodev-blog-mcp serve`)}
<p>Open http://localhost:8765 and sign in. These commands are for a Unix-style shell.</p></section>
<section class="tool stack"><h2>Turn Things On</h2>${table([
  ["BLOG_MCP_READ_ONLY=1", "Removes every writing tool."],
  ["BLOG_MCP_ALLOW_REMOTE=1", "Adds push, pull request and auto-merge. Needs GH_TOKEN."],
  ["BLOG_MCP_ALLOW_SCHEDULER=1", "Adds timed publishing. Needs remote."],
  ["BLOG_MCP_ALLOW_WATCHER=1", "Publishes files from a watched folder. Needs remote and BLOG_MCP_WATCH_DIR."],
  ["BLOG_MCP_ALLOW_MONITOR=0", "Removes the check and deploy tools."],
])}</section>
${part("Before You Expose It", [
  "A signed-in web user can always write and publish. The read-only and remote settings do not limit the web page.",
  "Without a token the HTTP endpoint is open to anyone who can reach it.",
  "Give a third-party client the separate read-only token (BLOG_MCP_HTTP_READONLY_TOKEN), not your main one.",
  "Use a GitHub token limited to the one repository, with contents and pull request access.",
  "Run one server per workspace volume.",
])}`;

const usingPage = `<h1>Using It</h1>
<p>Ask your agent to publish a post and it works through the tools. By default it has 35: reading, checking, local writing, local git and monitoring. Remote publishing and the scheduler add 10. Read-only leaves 21.</p>
<section class="tool stack"><h2>A Typical Publish</h2>${table([
  ["1. Prepare", "blog_prepare_publish_branch starts a branch from the latest base."],
  ["2. Write", "blog_create_post or blog_update_post writes the post and lists every file it changed."],
  ["3. Check", "blog_validate_posts, blog_validate_hubs and blog_preflight."],
  ["4. Commit", "blog_stage, then blog_commit."],
  ["5. Publish", "blog_push, blog_create_pr, blog_auto_merge."],
  ["6. Confirm", "blog_verify_published_url waits for the deploy, then loads the page."],
])}
<p class="note">Step 5 needs remote publishing turned on.</p></section>
${part("In the Web Page", [
  "Posts: every post, with Edit and Delete. Delete opens a pull request that removes the post.",
  "Compose: fill in the form or paste a Markdown file.",
  "Log, Branches and Repo Health: the state of the server's copy of the blog.",
  "PR Status: follow a pull request.",
])}
${part("Drop a File", [
  "The file needs a title, description, slug and at least one tag.",
  "A finished file moves to processed/. A rejected one moves to failed/ with a note saying why.",
  "Auto-merge is on unless BLOG_MCP_WATCH_AUTO_MERGE=0.",
])}
${part("When Something Stops", [
  "Uncommitted changes are never discarded on restart.",
  "A scheduled post with a merge conflict or a moved branch is marked for attention and is not retried.",
  "A tool that finds a problem in your post says what it is, as a normal result and not a crash.",
])}
<section class="tool stack">${actions}</section>`;

const out = new URL("dist/", import.meta.url);
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
cpSync(new URL("screenshots/", import.meta.url), new URL("screenshots/", out), { recursive: true });
const write = (file, title, content) => writeFileSync(new URL(file, out), page({ title, description: overview, content, current: file }));
write("index.html", "SubZeroDev | Blog MCP", overviewPage);
write("setup.html", "SubZeroDev | Set Up Blog MCP", setupPage);
write("using.html", "SubZeroDev | Using Blog MCP", usingPage);
