import fs from "node:fs";
import path from "node:path";
import { Marked } from "marked";
import { codeToHtml } from "shiki";

// Used for canonical links, link previews and the RSS feed.
const SITE = "https://www.ameyp.in";
const AUTHOR = "Amey Pandit";
const FEED_TITLE = `${AUTHOR}'s blog`;
const FEED_DESCRIPTION = "Notes on training models and running them in production.";

const VIRTUAL = "virtual:posts";

const escape = (text) =>
  text.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

const formatDate = (date) =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });

/* ---------------------------------------------------------------- Markdown */

const createMarked = (publicDir) =>
  new Marked({
    async: true,
    async walkTokens(token) {
      if (token.type !== "code") return;
      token.html = await codeToHtml(token.text, { lang: token.lang || "text", theme: "vesper" });
    },
    renderer: {
      code: (token) => token.html,
      paragraph({ tokens }) {
        const content = this.parser.parseInline(tokens);
        // A picture on its own line is a figure, which can't sit inside a paragraph.
        return tokens.length === 1 && tokens[0].type === "image" ? content : `<p>${content}</p>\n`;
      },
      image({ href, title, text }) {
        const file = path.join(publicDir, href);
        const caption = title ? `<figcaption>${escape(title)}</figcaption>` : "";
        // Drawings go straight into the page so that they can use its fonts.
        const picture =
          href.startsWith("/") && href.endsWith(".svg")
            ? fs
                .readFileSync(file, "utf8")
                .replace("<svg", `<svg role="img" aria-label="${escape(text)}"`)
            : `<img src="${escape(href)}" alt="${escape(text)}" loading="lazy" />`;
        return `<figure>${picture}${caption}</figure>\n`;
      },
    },
  });

const parsePost = async (file, marked) => {
  const source = fs.readFileSync(file, "utf8").replace(/\r\n/g, "\n");
  const match = source.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!match) throw new Error(`${file}: start the post with a --- block holding title, date and description`);
  const meta = Object.fromEntries(
    match[1]
      .split("\n")
      .filter((line) => line.includes(":"))
      .map((line) => {
        const at = line.indexOf(":");
        return [line.slice(0, at).trim(), line.slice(at + 1).trim().replace(/^(["'])(.*)\1$/, "$2")];
      })
  );
  for (const key of ["title", "date", "description"]) {
    if (!meta[key]) throw new Error(`${file}: "${key}" is missing`);
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(meta.date)) throw new Error(`${file}: write the date as YYYY-MM-DD`);

  const html = await marked.parse(match[2]);
  return {
    slug: path.basename(file, ".md"),
    title: meta.title,
    description: meta.description,
    date: meta.date,
    dateLabel: formatDate(meta.date),
    draft: meta.draft === "true",
    cover: meta.cover,
    minutes: Math.max(1, Math.round(match[2].split(/\s+/).length / 220)),
    html: html.replaceAll("<table>", '<div class="table" tabindex="0"><table>').replaceAll("</table>", "</table></div>"),
  };
};

/* ------------------------------------------------------------------- Pages */

const cornerWeb = (() => {
  const angles = [90, 108, 124, 141, 158, 180].map((deg) => (deg * Math.PI) / 180);
  const at = (angle, r) => `${(400 + Math.cos(angle) * r).toFixed(1)} ${(Math.sin(angle) * r).toFixed(1)}`;
  const spokes = angles.map((a) => `M400 0L${at(a, 420)}`);
  const rings = [60, 105, 160, 225, 300, 385].flatMap((r) =>
    angles.slice(1).map((a, i) => `M${at(angles[i], r)}Q${at((a + angles[i]) / 2, r * 0.86)} ${at(a, r)}`)
  );
  return `<svg viewBox="0 0 400 400" aria-hidden="true" class="pointer-events-none absolute right-0 top-0 w-24 sm:w-72">
    <path d="${[...spokes, ...rings].join("")}" fill="none" stroke="#14130f" stroke-width="2" />
  </svg>`;
})();

const byline = ({ date, dateLabel, minutes, draft }) =>
  `<time datetime="${date}">${dateLabel}</time>, ${minutes} min read${
    draft ? ' <span class="ml-2 bg-ink px-2 py-0.5 text-white">Draft</span>' : ""
  }`;

/** The cover grows from the list into the post where browsers support it. */
const cover = (post, className) =>
  `<img src="${escape(post.cover)}" alt="" class="${className}" style="view-transition-name: cover-${post.slug}" />`;

/** Reuses the home page's <head>, so fonts and icon are set in one place. */
const page = (home, { url, title, description, type, body }) => {
  const head = home
    .match(/<head>([\s\S]*?)<\/head>/)[1]
    .replace(/<title>[^<]*<\/title>/, "")
    .replace(/<meta\s+(name="description"|property="og:[^"]*")[^>]*>/g, "")
    .replace(/<link rel="canonical"[^>]*>/, "");
  return `<!DOCTYPE html>
<html lang="en">
  <head>${head}
    <title>${escape(title)}</title>
    <meta name="description" content="${escape(description)}" />
    <meta property="og:title" content="${escape(title)}" />
    <meta property="og:description" content="${escape(description)}" />
    <meta property="og:type" content="${type}" />
    <meta property="og:url" content="${SITE}${url}" />
    <link rel="canonical" href="${SITE}${url}" />
    <link rel="alternate" type="application/rss+xml" title="${escape(FEED_TITLE)}" href="/blog/rss.xml" />
    <link rel="stylesheet" href="/src/index.css" />
  </head>
  <body>
    <div id="nav" class="sticky top-0 z-20 min-h-[52px] bg-orb">
      <p class="shell py-3 font-bold"><a href="/">${AUTHOR}</a></p>
    </div>
    <main>${body}</main>
    <script type="module" src="/src/blog.jsx"></script>
  </body>
</html>`;
};

const postPage = (home, post) =>
  page(home, {
    url: `/blog/${post.slug}/`,
    title: `${post.title} | ${AUTHOR}`,
    description: post.description,
    type: "article",
    body: `
      <article>
        <header class="relative overflow-hidden border-b-4 border-ink bg-orb">
          ${post.cover ? "" : cornerWeb}
          <div class="shell relative pb-12 pt-16 sm:pt-24 lg:flex lg:min-h-[36rem] lg:flex-col lg:justify-center lg:py-20">
            <div class="${post.cover ? "lg:max-w-[52%]" : "max-w-4xl"}">
              <h1 class="shout -rotate-2 font-display text-[clamp(2.1rem,10.5vw,3.75rem)] leading-[1.05] text-white lg:text-[clamp(3.25rem,5.2vw,4.25rem)]">${escape(post.title)}</h1>
              <p class="mt-8 max-w-xl text-xl font-medium leading-snug">${escape(post.description)}</p>
              <p class="mt-5 font-bold">${byline(post)}</p>
            </div>
          </div>
          ${
            post.cover
              ? `<div class="cover border-t-4 border-ink lg:absolute lg:inset-y-0 lg:right-0 lg:w-[46%] lg:border-0 lg:bg-ink">
            ${cover(post, "h-72 w-full object-cover sm:h-96 lg:h-full")}
          </div>`
              : ""
          }
        </header>
        <div class="shell relative">
          <div id="thread" class="hidden sm:block"></div>
          <div class="post py-12 sm:py-16 sm:pl-36">${post.html}</div>
        </div>
      </article>
      <footer class="bg-leaf text-white">
        <p class="shell flex flex-wrap gap-x-8 gap-y-3 py-12 text-lg font-bold">
          <a class="text-link" href="/blog/">All posts</a>
          <a class="text-link" href="/#contact">Get in touch</a>
        </p>
      </footer>`,
  });

const listPage = (home, posts) =>
  page(home, {
    url: "/blog/",
    title: `Blog | ${AUTHOR}`,
    description: FEED_DESCRIPTION,
    type: "website",
    body: `
      <header class="relative overflow-hidden border-b-4 border-ink bg-orb">
        ${cornerWeb}
        <div class="shell relative pb-14 pt-20 sm:pb-20 sm:pt-28">
          <h1 class="font-display text-6xl leading-none sm:text-8xl">Blog</h1>
          <p class="mt-6 max-w-xl text-xl font-medium leading-snug">${escape(FEED_DESCRIPTION)}</p>
        </div>
      </header>
      <ul class="shell min-h-[45vh] space-y-10 py-12 sm:py-16">
        ${posts
          .map(
            (post) => `
        <li class="post-card">
          ${post.cover ? cover(post, "h-56 w-full border-b-4 border-ink object-cover md:h-full md:border-b-0 md:border-r-4") : ""}
          <div class="p-6 sm:p-9">
            <h2 class="font-display text-2xl leading-tight sm:text-4xl"><a href="/blog/${post.slug}/">${escape(post.title)}</a></h2>
            <p class="mt-4 text-lg leading-snug">${escape(post.description)}</p>
            <p class="mt-4 font-bold">${byline(post)}</p>
          </div>
        </li>`
          )
          .join("")}
      </ul>`,
  });

const feed = (posts) => `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>${escape(FEED_TITLE)}</title>
    <link>${SITE}/blog/</link>
    <description>${escape(FEED_DESCRIPTION)}</description>
${posts
  .map(
    (post) => `    <item>
      <title>${escape(post.title)}</title>
      <link>${SITE}/blog/${post.slug}/</link>
      <guid>${SITE}/blog/${post.slug}/</guid>
      <pubDate>${new Date(`${post.date}T00:00:00Z`).toUTCString()}</pubDate>
      <description>${escape(post.description)}</description>
    </item>`
  )
  .join("\n")}
  </channel>
</rss>
`;

/* ------------------------------------------------------------------ Plugin */

/**
 * Turns content/blog/*.md into static pages under /blog/, and lists them to the
 * home page through `virtual:posts`. Drafts only show up in `npm run dev`.
 */
const blog = () => {
  const root = process.cwd();
  const contentDir = path.join(root, "content/blog");
  const marked = createMarked(path.join(root, "public"));
  let posts = [];
  let pages = new Map();

  const load = async (withDrafts) => {
    const files = fs.existsSync(contentDir) ? fs.readdirSync(contentDir).filter((f) => f.endsWith(".md")) : [];
    const all = await Promise.all(files.map((f) => parsePost(path.join(contentDir, f), marked)));
    posts = all.filter((post) => withDrafts || !post.draft).sort((a, b) => b.date.localeCompare(a.date));
    const home = fs.readFileSync(path.join(root, "index.html"), "utf8");
    pages = new Map(posts.map((post) => [`blog/${post.slug}/index.html`, postPage(home, post)]));
    if (posts.length) pages.set("blog/index.html", listPage(home, posts));
  };

  return {
    name: "blog",
    enforce: "pre",

    async config(_, { command, isPreview }) {
      if (isPreview) return undefined;
      await load(command === "serve");
      if (command === "serve") return undefined;
      return { build: { rolldownOptions: { input: ["index.html", ...pages.keys()] } } };
    },

    resolveId(id) {
      if (id === VIRTUAL) return `\0${VIRTUAL}`;
      const relative = path.isAbsolute(id) ? path.relative(root, id) : id;
      return pages.has(relative) ? path.join(root, relative) : undefined;
    },

    load(id) {
      if (id === `\0${VIRTUAL}`) {
        return `export default ${JSON.stringify(posts.map(({ html, ...post }) => post))}`;
      }
      return pages.get(path.relative(root, id));
    },

    generateBundle() {
      if (posts.length) this.emitFile({ type: "asset", fileName: "blog/rss.xml", source: feed(posts) });
    },

    configureServer(server) {
      const refresh = async (file) => {
        if (!file.startsWith(contentDir)) return;
        try {
          await load(true);
        } catch (error) {
          server.config.logger.error(error.message);
          return;
        }
        const module = server.moduleGraph.getModuleById(`\0${VIRTUAL}`);
        if (module) server.moduleGraph.invalidateModule(module);
        server.ws.send({ type: "full-reload" });
      };
      server.watcher.add(contentDir);
      ["add", "change", "unlink"].forEach((event) => server.watcher.on(event, refresh));

      server.middlewares.use(async (req, res, next) => {
        const url = req.url.split("?")[0];
        if (url === "/blog/rss.xml") {
          res.setHeader("Content-Type", "application/rss+xml");
          res.end(feed(posts));
          return;
        }
        const html = pages.get(`${url.replace(/^\/|\/$/g, "")}/index.html`);
        if (!html) {
          next();
          return;
        }
        try {
          res.setHeader("Content-Type", "text/html");
          res.end(await server.transformIndexHtml(url, html));
        } catch (error) {
          next(error);
        }
      });
    },
  };
};

export default blog;
