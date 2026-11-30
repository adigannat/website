// Interactive system walkthroughs: an inline SVG diagram plus ordered steps.
// Without JavaScript the steps read as a list; src/ts/walkthrough.ts turns them into a stepper
// that highlights the nodes for each step. Colours come from CSS tokens, so both themes work.

type Point = [number, number];

type DiagramNode = {
	id: string;
	x: number;
	y: number;
	w: number;
	h: number;
	title: string;
	sub?: string[];
	steps: number[];
	badge?: number;
	kind?: "store" | "support";
};

type Diagram = {
	id: string;
	width: number;
	height: number;
	label: string;
	lanes?: Array<{ x: number; y: number; w: number; h: number; label: string }>;
	nodes: DiagramNode[];
	edges: Array<{ points: Point[]; soft?: boolean }>;
};

export type Walkthrough = {
	diagram: Diagram;
	steps: Array<{ title: string; text: string }>;
	caption: string;
};

function esc(value: string): string {
	return value
		.replace(/&/g, "&amp;")
		.replace(/</g, "&lt;")
		.replace(/>/g, "&gt;")
		.replace(/"/g, "&quot;");
}

function renderNode(node: DiagramNode): string {
	const sub = node.sub ?? [];
	const blockHeight = 16 + sub.length * 15;
	const top = node.y + (node.h - blockHeight) / 2 + 12;
	const cx = node.x + node.w / 2;
	const kind = node.kind ? ` dg-node--${node.kind}` : "";
	const lines = [
		`<text class="dg-title" x="${cx}" y="${top}" text-anchor="middle">${esc(node.title)}</text>`,
		...sub.map(
			(line, i) =>
				`<text class="dg-sub" x="${cx}" y="${top + 16 + i * 15}" text-anchor="middle">${esc(line)}</text>`,
		),
	];
	// The badge sits on the corner, outside the title's line, so long titles never run under it.
	const bx = node.x - 3;
	const by = node.y - 3;
	const badge =
		node.badge !== undefined
			? `<g class="dg-badge" aria-hidden="true"><circle cx="${bx}" cy="${by}" r="9.5"/><text x="${bx}" y="${by}" text-anchor="middle" dominant-baseline="central">${node.badge}</text></g>`
			: "";
	return `<g class="dg-node${kind}" data-steps="${node.steps.join(" ")}"><rect x="${node.x}" y="${node.y}" width="${node.w}" height="${node.h}" rx="7"/>${lines.join("")}${badge}</g>`;
}

export function renderDiagramSvg(diagram: Diagram): string {
	const marker = `${diagram.id}-arrow`;
	const lanes = (diagram.lanes ?? [])
		.map(
			(lane) =>
				`<rect class="dg-lane" x="${lane.x}" y="${lane.y}" width="${lane.w}" height="${lane.h}" rx="10"/><text class="dg-lane-label" x="${lane.x + 16}" y="${lane.y + 22}">${esc(lane.label)}</text>`,
		)
		.join("");
	// An edge lights up with the step of the node its arrow points into.
	const edges = diagram.edges
		.map((edge) => {
			const steps = targetOf(diagram.nodes, edge.points)?.steps ?? [];
			return `<polyline class="dg-edge${edge.soft ? " dg-edge--soft" : ""}" points="${edge.points.map((p) => p.join(",")).join(" ")}" marker-end="url(#${marker})" data-steps="${steps.join(" ")}"/>`;
		})
		.join("");
	const nodes = diagram.nodes.map(renderNode).join("");
	const arrow = (id: string, cls: string) =>
		`<marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path class="${cls}" d="M0,0 L10,5 L0,10 z"/></marker>`;
	return `<svg viewBox="0 0 ${diagram.width} ${diagram.height}" role="img" aria-labelledby="${diagram.id}-title" xmlns="http://www.w3.org/2000/svg"><title id="${diagram.id}-title">${esc(diagram.label)}</title><defs>${arrow(marker, "dg-arrow")}${arrow(`${marker}-on`, "dg-arrow dg-arrow--on")}</defs>${lanes}${edges}${nodes}</svg>`;
}

function targetOf(
	nodes: DiagramNode[],
	points: Point[],
): DiagramNode | undefined {
	const [x, y] = points[points.length - 1];
	return nodes.find(
		(n) =>
			x >= n.x - 3 && x <= n.x + n.w + 3 && y >= n.y - 3 && y <= n.y + n.h + 3,
	);
}

export function renderWalkthrough(
	walk: Walkthrough,
	options: { headingLevel?: 3 | 4; wide?: boolean; split?: boolean } = {},
): string {
	const h = `h${options.headingLevel ?? 3}`;
	const steps = walk.steps
		.map(
			(step, i) =>
				`<li class="walk__step" data-step="${i + 1}"><span class="walk__num" aria-hidden="true">${i + 1}</span><${h}>${esc(step.title)}</${h}><p>${esc(step.text)}</p></li>`,
		)
		.join("");
	return `<figure class="walk${options.wide ? " wide" : ""}${options.split ? " walk--split" : ""}" data-walk aria-label="${esc(walk.diagram.label)}">
          <div class="walk__canvas" role="region" tabindex="0" aria-label="Diagram, scrolls sideways on small screens">${renderDiagramSvg(walk.diagram)}</div>
          <p class="walk__hint">Scroll the diagram sideways to see all of it.</p>
          <ol class="walk__steps">${steps}</ol>
          <figcaption class="walk__caption">${esc(walk.caption)}</figcaption>
        </figure>`;
}

export const walkthroughs: Record<string, Walkthrough> = {
	whatsapp: {
		caption:
			"I designed this workflow at La Capitale so conversation capture could run independently of the assistant.",
		diagram: {
			id: "dg-whatsapp",
			width: 720,
			height: 432,
			label:
				"Design for the WhatsApp assistant, with a capture lane from WhatsApp through a FastAPI webhook, ingest and media workers into PostgreSQL and S3, and an assist lane from breakdown detection through listing retrieval and a model router to a drafted reply.",
			lanes: [
				{ x: 8, y: 8, w: 704, h: 214, label: "Capture" },
				{ x: 8, y: 236, w: 704, h: 188, label: "Assist" },
			],
			nodes: [
				{
					id: "wa",
					x: 24,
					y: 44,
					w: 150,
					h: 64,
					title: "WhatsApp Cloud API",
					sub: ["agents' own numbers", "coexistence mode"],
					steps: [1],
					badge: 1,
				},
				{
					id: "hook",
					x: 200,
					y: 44,
					w: 150,
					h: 64,
					title: "FastAPI webhook",
					sub: ["signature check", "queues on SQS"],
					steps: [2],
					badge: 2,
				},
				{
					id: "ingest",
					x: 376,
					y: 44,
					w: 150,
					h: 64,
					title: "Ingest workers",
					sub: ["upsert by message ID", "and agent number"],
					steps: [3],
					badge: 3,
				},
				{
					id: "pg",
					x: 552,
					y: 44,
					w: 144,
					h: 64,
					title: "PostgreSQL",
					sub: ["threads, messages", "and labels"],
					steps: [3],
					kind: "store",
				},
				{
					id: "media",
					x: 376,
					y: 142,
					w: 150,
					h: 64,
					title: "Media workers",
					sub: ["retry, refresh links", "SHA-256 checksum"],
					steps: [4],
					badge: 4,
				},
				{
					id: "s3",
					x: 552,
					y: 142,
					w: 144,
					h: 64,
					title: "Amazon S3",
					sub: ["encrypted media", "and data lake"],
					steps: [4],
					kind: "store",
				},
				{
					id: "trigger",
					x: 24,
					y: 272,
					w: 150,
					h: 64,
					title: "Breakdown trigger",
					sub: ["/assist, 20-min silence,", "repeats, sentiment"],
					steps: [5],
					badge: 5,
				},
				{
					id: "retrieve",
					x: 200,
					y: 272,
					w: 150,
					h: 64,
					title: "Listing retrieval",
					sub: ["filter, broaden,", "rerank top 15"],
					steps: [6],
					badge: 6,
				},
				{
					id: "router",
					x: 376,
					y: 272,
					w: 150,
					h: 64,
					title: "Model router",
					sub: ["small model first,", "escalate once"],
					steps: [7],
					badge: 7,
				},
				{
					id: "reply",
					x: 552,
					y: 272,
					w: 144,
					h: 64,
					title: "Draft or reply",
					sub: ["agent sends it;", "/bot off any time"],
					steps: [7],
				},
				{
					id: "listings",
					x: 200,
					y: 356,
					w: 150,
					h: 52,
					title: "Listings and deals",
					sub: ["pgvector, HNSW"],
					steps: [6],
					kind: "store",
				},
				{
					id: "budget",
					x: 376,
					y: 356,
					w: 150,
					h: 52,
					title: "Budget guard",
					sub: ["alert at 70%, hard cap"],
					steps: [7],
					kind: "support",
				},
			],
			edges: [
				{
					points: [
						[174, 76],
						[198, 76],
					],
				},
				{
					points: [
						[350, 76],
						[374, 76],
					],
				},
				{
					points: [
						[526, 76],
						[550, 76],
					],
				},
				{
					points: [
						[275, 108],
						[275, 174],
						[374, 174],
					],
				},
				{
					points: [
						[526, 174],
						[550, 174],
					],
				},
				{
					points: [
						[99, 108],
						[99, 270],
					],
					soft: true,
				},
				{
					points: [
						[174, 304],
						[198, 304],
					],
				},
				{
					points: [
						[350, 304],
						[374, 304],
					],
				},
				{
					points: [
						[526, 304],
						[550, 304],
					],
				},
				{
					points: [
						[275, 356],
						[275, 338],
					],
					soft: true,
				},
				{
					points: [
						[451, 356],
						[451, 338],
					],
					soft: true,
				},
			],
		},
		steps: [
			{
				title: "A client messages an agent",
				text: "With Cloud API coexistence, agents would keep using WhatsApp on their own numbers and the system would receive messages as webhooks.",
			},
			{
				title: "The webhook verifies and queues it",
				text: "The FastAPI webhook would check the request's signature, put the message on an SQS queue and acknowledge it immediately, so slower steps could run separately.",
			},
			{
				title: "Ingest handles repeat deliveries",
				text: "Workers would upsert by WhatsApp message ID and agent number, then acknowledge the queue item after storing the message. A repeat delivery would update the same row.",
			},
			{
				title: "Media is saved with the conversation",
				text: "Media workers would fetch photos, PDFs and voice notes by media ID, retry downloads, refresh expired links, record a checksum and store the files encrypted in S3.",
			},
			{
				title: "The assistant notices a stall",
				text: "The assistant would step in when the agent typed /assist, the client waited more than 20 minutes, a question repeated or the tone turned negative.",
			},
			{
				title: "Search for matching listings",
				text: "The assistant would filter listings by the client's requirements, broaden the search if too few matched, re-rank the top 15 with pgvector and pass the best three to the model with reason codes. With no match, it would ask one clarifying question.",
			},
			{
				title: "A small model drafts the reply",
				text: "A low-cost model would draft in the agent's style, with one escalation if too few listings matched. The agent would send the draft. Automatic replies would be limited to scheduling, within each agent's budget.",
			},
		],
	},
	lakehouse: {
		caption:
			"One governed source of truth on AWS, sized at about USD 80 a month with no BI licence fees.",
		diagram: {
			id: "dg-lakehouse",
			width: 720,
			height: 236,
			label:
				"Lakehouse architecture: Excel files become bronze Parquet, then Spark curation with Great Expectations checks, then Iceberg tables on S3 queried by Athena, Superset with row-level security, and dashboards embedded in the CRM.",
			nodes: [
				{
					id: "excel",
					x: 16,
					y: 24,
					w: 120,
					h: 64,
					title: "Excel files",
					sub: ["sales and", "project data"],
					steps: [1],
					badge: 1,
				},
				{
					id: "bronze",
					x: 156,
					y: 24,
					w: 124,
					h: 64,
					title: "Bronze Parquet",
					sub: ["Pandas ingest,", "column mapping"],
					steps: [1],
				},
				{
					id: "silver",
					x: 300,
					y: 24,
					w: 136,
					h: 64,
					title: "Silver layer",
					sub: ["Spark curation,", "Great Expectations"],
					steps: [2],
					badge: 2,
				},
				{
					id: "iceberg",
					x: 456,
					y: 24,
					w: 124,
					h: 64,
					title: "Iceberg on S3",
					sub: ["Glue Data Catalog,", "Terraform"],
					steps: [3],
					badge: 3,
					kind: "store",
				},
				{
					id: "athena",
					x: 600,
					y: 24,
					w: 104,
					h: 64,
					title: "Athena",
					sub: ["SQL and", "smoke tests"],
					steps: [4],
					badge: 4,
				},
				{
					id: "slack",
					x: 16,
					y: 150,
					w: 120,
					h: 64,
					title: "Slack alert",
					sub: ["on any", "failed check"],
					steps: [2],
					kind: "support",
				},
				{
					id: "gh",
					x: 300,
					y: 150,
					w: 136,
					h: 64,
					title: "GitHub Actions",
					sub: ["dashboards", "as YAML"],
					steps: [5],
					kind: "support",
				},
				{
					id: "superset",
					x: 456,
					y: 150,
					w: 124,
					h: 64,
					title: "Superset 5.0",
					sub: ["row-level security,", "deck.gl maps"],
					steps: [5],
					badge: 5,
				},
				{
					id: "crm",
					x: 600,
					y: 150,
					w: 104,
					h: 64,
					title: "CRM",
					sub: ["embedded,", "guest tokens"],
					steps: [6],
					badge: 6,
				},
			],
			edges: [
				{
					points: [
						[136, 56],
						[154, 56],
					],
				},
				{
					points: [
						[280, 56],
						[298, 56],
					],
				},
				{
					points: [
						[436, 56],
						[454, 56],
					],
				},
				{
					points: [
						[580, 56],
						[598, 56],
					],
				},
				{
					points: [
						[652, 88],
						[652, 118],
						[518, 118],
						[518, 148],
					],
				},
				{
					points: [
						[580, 182],
						[598, 182],
					],
				},
				{
					points: [
						[436, 182],
						[454, 182],
					],
					soft: true,
				},
				{
					points: [
						[368, 88],
						[368, 118],
						[76, 118],
						[76, 148],
					],
					soft: true,
				},
			],
		},
		steps: [
			{
				title: "Excel files land as Parquet",
				text: "A Pandas step converts the sales and project spreadsheets into Parquet, and a generated column mapping keeps inconsistent headers aligned.",
			},
			{
				title: "Spark curates, Great Expectations checks",
				text: "The silver layer is built with Spark and validated before publishing. A failed check alerts the team in Slack and nothing reaches a dashboard.",
			},
			{
				title: "Iceberg tables publish to S3",
				text: "Validated data is written as partitioned Apache Iceberg tables, registered in the Glue Data Catalog and defined in Terraform.",
			},
			{
				title: "Athena queries and smoke-tests",
				text: "Athena reads the Iceberg tables directly. After every run, smoke tests count recent rows and compare the schema with the one recorded at publish time.",
			},
			{
				title: "Superset applies row-level security",
				text: "Each agent and manager sees only their own projects, with deck.gl maps of the emirates and Dubai's districts. Dashboards live in Git as YAML and deploy through GitHub Actions.",
			},
			{
				title: "The CRM embeds the dashboards",
				text: "Short-lived guest tokens and a role that can only view dashboards, with SQL Lab switched off. Only the CRM's own site may frame them.",
			},
		],
	},
	icarus: {
		caption:
			"Business rules sit below the transport layer, and the database enforces tenant isolation even if application code gets it wrong.",
		diagram: {
			id: "dg-icarus",
			width: 720,
			height: 412,
			label:
				"Icarus request path: brokerage and fulfilment teams and AI assistants reach thin adapters, then pure domain policy, then a data layer of authorised commands writing to PostgreSQL with forced row-level security, plus an outbox processed by PGMQ for external delivery.",
			nodes: [
				{
					id: "people",
					x: 40,
					y: 16,
					w: 300,
					h: 58,
					title: "Brokerage and fulfilment teams",
					sub: ["web app, installable PWA, guided work"],
					steps: [1],
					badge: 1,
				},
				{
					id: "ai",
					x: 380,
					y: 16,
					w: 300,
					h: 58,
					title: "AI assistants",
					sub: ["MCP over OAuth, per-user consent"],
					steps: [1],
				},
				{
					id: "adapters",
					x: 40,
					y: 102,
					w: 640,
					h: 54,
					title: "Thin adapters",
					sub: ["Next.js routes, /api/v1, Server Actions and MCP tools"],
					steps: [2],
					badge: 2,
				},
				{
					id: "domain",
					x: 40,
					y: 182,
					w: 640,
					h: 54,
					title: "Domain policy",
					sub: ["pure TypeScript rules, no I/O"],
					steps: [3],
					badge: 3,
				},
				{
					id: "data",
					x: 40,
					y: 262,
					w: 420,
					h: 60,
					title: "Data layer",
					sub: [
						"authorised commands and queries,",
						"one tenant transaction each",
					],
					steps: [4],
					badge: 4,
				},
				{
					id: "outbox",
					x: 500,
					y: 262,
					w: 180,
					h: 60,
					title: "Outbox and PGMQ",
					sub: ["written in the", "same transaction"],
					steps: [5],
					badge: 5,
				},
				{
					id: "pg",
					x: 40,
					y: 344,
					w: 420,
					h: 60,
					title: "PostgreSQL",
					sub: [
						"forced row-level security,",
						"encrypted contacts with blind indexes",
					],
					steps: [4],
					kind: "store",
				},
				{
					id: "delivery",
					x: 500,
					y: 344,
					w: 180,
					h: 60,
					title: "External delivery",
					sub: ["email, feeds, webhooks,", "retried and visible"],
					steps: [5],
				},
			],
			edges: [
				{
					points: [
						[190, 74],
						[190, 100],
					],
				},
				{
					points: [
						[530, 74],
						[530, 100],
					],
				},
				{
					points: [
						[360, 156],
						[360, 180],
					],
				},
				{
					points: [
						[250, 236],
						[250, 260],
					],
				},
				{
					points: [
						[460, 292],
						[498, 292],
					],
				},
				{
					points: [
						[250, 322],
						[250, 342],
					],
				},
				{
					points: [
						[590, 322],
						[590, 342],
					],
				},
			],
		},
		steps: [
			{
				title: "A request arrives",
				text: "From a person in the web app, or from an AI assistant connected through the MCP server, each with its own authenticated identity.",
			},
			{
				title: "A thin adapter checks its shape",
				text: "Routes, API handlers, Server Actions and MCP tools only validate input and call a command. No business rule lives here.",
			},
			{
				title: "Domain policy decides",
				text: "Pure TypeScript rules, with no database or network access, decide what is allowed and what happens next.",
			},
			{
				title: "One transaction does the work",
				text: "The command authorises the user, claims an idempotency key, checks the record version and writes state, events and an outbox entry together, inside a tenant transaction that PostgreSQL row-level security enforces.",
			},
			{
				title: "The outbox delivers, with retries",
				text: "A PGMQ job sends email, feed updates and webhooks after the transaction commits. Failures retry and stay visible; nothing is fire-and-forget.",
			},
		],
	},
};
