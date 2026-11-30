// Icarus's industry packages: what each looks like (screenshots from the live product on its
// synthetic demo companies), how its work flows, and what it is designed to replace.
// Rendered into the Icarus case study and, as a pair, into its row on the home page.
import { shot } from "./blocks";
import { escapeHtml } from "./html";

type Shot = { name: string; alt: string; caption: string };
type Shift = { topic: string; today: string; icarus: string };
type Package = {
	id: string;
	name: string;
	audience: string;
	lede: string;
	shots: Shot[];
	steps: string[];
	today: string;
	shifts: Shift[];
	scope: string;
};

export const CAPTURED = "28 November 2026";

export const shots = {
	teamOverview: {
		name: "icarus-team-overview",
		alt: "Icarus Real Estate team overview for the synthetic demo brokerage: today's due follow-up tasks, four urgent signals for overdue first outreach, unassigned enquiries, overdue next actions and overdue tasks, then an intervention queue of overdue enquiries from Bayut and Property Finder.",
		caption:
			"Team overview: today's follow-ups, urgent signals and an intervention queue ordered by SLA risk.",
	},
	reLeads: {
		name: "icarus-re-leads",
		alt: "Icarus Real Estate leads list for the synthetic demo brokerage: five enquiries past their first-response deadline and two unassigned, each row showing the client, the requirement, the source, the phase, the accountable owner and a red first-response deadline.",
		caption:
			"Leads: each enquiry keeps its source and shows its owner and first-response deadline.",
	},
	reInventory: {
		name: "icarus-re-inventory",
		alt: "Icarus Real Estate inventory for the synthetic demo brokerage: three listings blocked from publishing for missing authority evidence, two ready but awaiting a feed, and a table that keeps physical units apart from their sale and rental listings, each with its status and availability.",
		caption:
			"Inventory: a listing missing its authority evidence is blocked from publishing, with the reason shown.",
	},
	lxToday: {
		name: "icarus-lx-today",
		alt: "Icarus Logistics daily close for a demo fulfilment company's Mumbai site: receipts awaiting disposition, open discrepancies, campaigns needing action, charges awaiting approval and unresolved finance acknowledgments, with a button to review receipts first.",
		caption: "Daily close: what needs attention at a site before the day ends.",
	},
	lxCampaigns: {
		name: "icarus-lx-campaigns",
		alt: "Icarus Logistics campaigns list: each demo client's campaign with its dispatch due time in India Standard Time, its state, and what blocks it, such as an accepted recipient list or current stock holds.",
		caption:
			"Campaigns: each one says what blocks it, such as a recipient list not yet accepted.",
	},
	lxBilling: {
		name: "icarus-lx-billing",
		alt: "Icarus Logistics billing queue: charge and credit totals in Indian rupees, billing groups by client, and service occurrences such as receipt handling with exact quantities and whether each is eligible to bill.",
		caption:
			"Billing queue: charges from recorded work, in exact rupees, waiting for approval.",
	},
	lxDispatch: {
		name: "icarus-lx-dispatch",
		alt: "Icarus Logistics dispatch: manifests for couriers and for the firm's own delivery run, parcels handed over against planned, and each manifest ready for handover.",
		caption: "Dispatch: manifests handed to couriers or the firm's own runs.",
	},
} satisfies Record<string, Shot>;

const core = [
	"Sign-in, memberships and roles",
	"Tenant isolation in PostgreSQL",
	"Protected contacts with audited access",
	"Retry-safe commands, outbox and job queue",
	"Exact money and site calendars",
	"Evidence, audit and the Claude connector",
];

const packages: Package[] = [
	{
		id: "real-estate",
		name: "Real Estate",
		audience: "UAE real-estate brokerages",
		lede: "Every enquiry gets an accountable owner and a first-contact clock, client contacts stay protected, listings cannot go live until they are ready, and owners see where work is stuck.",
		shots: [shots.teamOverview, shots.reLeads, shots.reInventory],
		steps: [
			"An enquiry arrives from Bayut, Property Finder, an inbox or a referral and keeps its source.",
			"It is assigned with a reason and a first-outreach SLA starts. Agents work from Focus, one queue of what is due.",
			"Agents call, email or message from the record. Numbers stay masked, and every reveal, copy or call is authorised and logged.",
			"Requirements are matched against inventory. A listing missing what it needs is blocked from publishing, with the reason on screen.",
			"Viewings, offers and deals keep their own history: an accepted offer creates the deal, and completion is recorded separately.",
			"Owners see urgent signals, an intervention queue ordered by SLA risk, and the cost per win of each lead source.",
		],
		today:
			"Brokerages typically run on a real-estate or general CRM, with portal inboxes, spreadsheets and WhatsApp around it.",
		shifts: [
			{
				topic: "Leads",
				today:
					"Portal leads land in shared inboxes, and who called back, and when, is hard to see.",
				icarus:
					"Each enquiry has an owner, a source and a first-contact clock managers can see.",
			},
			{
				topic: "Contacts",
				today:
					"Client numbers live in spreadsheets and personal phones, and leave with agents.",
				icarus:
					"Encrypted, masked by default, and every use is authorised and audited.",
			},
			{
				topic: "Oversight",
				today: "Owners ask around or wait for a weekly report.",
				icarus:
					"Urgent signals, an intervention queue and cost per win for each lead source.",
			},
			{
				topic: "Switching",
				today: "Years of records sit in the previous CRM.",
				icarus:
					"A migration center imports its CSV or Excel export, with a test run, explicit acceptance and rollback.",
			},
		],
		scope:
			"Designed to replace the CRM. Portals and WhatsApp stay in use, with Icarus as the record behind them.",
	},
	{
		id: "logistics",
		name: "Logistics",
		audience: "campaign-fulfilment firms in the UAE and India",
		lede: "Client materials, campaign kits, recipient lists, packing, dispatch and billing in one system, with exact rupee amounts and evidence at every handover.",
		shots: [
			shots.lxToday,
			shots.lxCampaigns,
			shots.lxDispatch,
			shots.lxBilling,
		],
		steps: [
			"A client's campaign is booked under an agreement, with a versioned kit and a recipient list.",
			"Materials are received blind: staff count what arrived before they see what was expected, and differences go to review.",
			"Recipient lists go into a protected store. Staff see one recipient at a time, and every view is logged.",
			"Stock is reserved for complete kits, then packed and sealed through guided, step-by-step work on a paired device, with photo evidence.",
			"Manifests hand parcels to couriers or the firm's own runs. Deliveries, failed attempts and returns are recorded, and recipients get a tracking link.",
			"Work done is priced from versioned rate cards into a billing queue, approved, and handed to accounting, which acknowledges it. Each day ends with a daily close.",
		],
		today:
			"Fulfilment work is often tracked in spreadsheets, paper delivery notes and chat, with billing rebuilt at month end.",
		shifts: [
			{
				topic: "Stock",
				today:
					"Counts kept in spreadsheets and corrected by hand when they drift.",
				icarus:
					"One ledger by owner, site and condition, where every movement is recorded and none is edited afterwards.",
			},
			{
				topic: "Packing",
				today: "Labels applied by hand and checked on paper.",
				icarus:
					"Guided packing with issued codes and a photo for each sealed pack.",
			},
			{
				topic: "Recipients",
				today:
					"Recipient lists arrive as spreadsheets and travel as attachments.",
				icarus:
					"A protected store that shows one recipient at a time and logs every view.",
			},
			{
				topic: "Billing",
				today:
					"Month-end billing rebuilt in workbooks from notes and courier statements.",
				icarus:
					"Charges derived from recorded work and versioned rate cards, approved, then handed to accounting.",
			},
		],
		scope:
			"Designed to replace the day-to-day operating tools within an agreed scope. Accounting, tax and banking stay in the systems that own them. Freight forwarding is designed as the package's second profile.",
	},
];

function step(text: string): string {
	return `<li>${escapeHtml(text)}</li>`;
}

function shift(s: Shift): string {
	return `<div class="shift__row"><dt class="shift__topic">${escapeHtml(s.topic)}</dt><dd class="shift__before"><span class="shift__tag">Today</span>${escapeHtml(s.today)}</dd><dd class="shift__after"><span class="shift__tag">With Icarus</span>${escapeHtml(s.icarus)}</dd></div>`;
}

function renderPackage(p: Package): string {
	// The first shot spans the row; the rest share the row below it.
	const rest = p.shots.length - 1;
	const many = rest > 1;
	const restWidth = rest === 2 ? "30rem" : "20rem";
	const gallery = p.shots
		.map((s, i) =>
			shot(s.name, s.alt, s.caption, {
				sizes:
					!many || i === 0
						? "(min-width: 62rem) 60rem, 100vw"
						: `(min-width: 48rem) ${restWidth}, 100vw`,
			}),
		)
		.join("");
	const shotsClass = many
		? `pkg__shots pkg__shots--many${rest === 2 ? " pkg__shots--rest-2" : ""}`
		: "pkg__shots";
	return `<section class="pkg" aria-labelledby="pkg-${p.id}">
          <header class="pkg__head">
            <p class="pkg__kicker">For ${escapeHtml(p.audience)}</p>
            <h3 class="pkg__title" id="pkg-${p.id}">${escapeHtml(p.name)}</h3>
            <p class="pkg__lede">${escapeHtml(p.lede)}</p>
          </header>
          <div class="${shotsClass}">${gallery}</div>
          <div class="pkg__detail">
            <div class="pkg__works">
              <h4 class="pkg__sub">How it works</h4>
              <ol class="pkg__flow">${p.steps.map(step).join("")}</ol>
            </div>
            <div class="pkg__changes">
              <h4 class="pkg__sub">What it changes</h4>
              <p class="pkg__today">${escapeHtml(p.today)}</p>
              <dl class="shift">${p.shifts.map(shift).join("")}</dl>
              <p class="pkg__scope">${escapeHtml(p.scope)}</p>
            </div>
          </div>
        </section>`;
}

/** Both packages over their shared core, for the Icarus case study. */
export function renderPackages(): string {
	return `<div class="packages wide">
        <div class="core">
          <p class="core__label">Shared by every package</p>
          <ul class="core__list">${core.map((c) => `<li>${escapeHtml(c)}</li>`).join("")}</ul>
        </div>
        ${packages.map((p) => renderPackage(p)).join("\n        ")}
        <p class="caption">Captured on ${CAPTURED} on synthetic demo companies: Leads and Inventory from a local run of the live release, the rest from the live product. No client data is shown.</p>
      </div>`;
}

/** One screenshot from each package side by side, for the Icarus row on the home page. */
export function packagePair(): string {
	const pair: Array<[string, Shot]> = [
		["Real Estate", shots.reLeads],
		["Logistics", shots.lxCampaigns],
	];
	return `<div class="pkg-pair">${pair
		.map(([label, s]) =>
			shot(s.name, s.alt, s.caption, {
				label,
				sizes: "(min-width: 64rem) 38rem, 100vw",
			}),
		)
		.join("")}</div>`;
}
