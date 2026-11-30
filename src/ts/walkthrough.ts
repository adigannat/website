// Turns each [data-walk] figure into a stepper: one step at a time, with its diagram nodes
// highlighted. Play walks through every step on its own and stops the moment the reader takes
// over. Without JavaScript the full ordered list stays readable, so this is enhancement only.

const PLAY_INTERVAL_MS = 3200;

function initWalkthrough(root: HTMLElement): void {
	const steps = Array.from(root.querySelectorAll<HTMLElement>(".walk__step"));
	const nodes = Array.from(root.querySelectorAll<SVGGElement>(".dg-node"));
	const edges = Array.from(root.querySelectorAll<SVGElement>(".dg-edge"));
	const arrow = edges[0]?.getAttribute("marker-end") ?? "";
	const arrowOn = arrow.replace(/\)$/, "-on)");
	const canvas = root.querySelector<HTMLElement>(".walk__canvas");
	const list = root.querySelector<HTMLElement>(".walk__steps");
	if (steps.length === 0 || !list) return;

	let current = 0;
	const controls = document.createElement("div");
	controls.className = "walk__controls";
	const progress = document.createElement("p");
	progress.className = "walk__progress";
	progress.setAttribute("aria-live", "polite");
	const buttons = document.createElement("div");
	buttons.className = "walk__buttons";
	const prev = document.createElement("button");
	prev.type = "button";
	prev.className = "btn btn--outline";
	prev.textContent = "Previous";
	const next = document.createElement("button");
	next.type = "button";
	next.className = "btn btn--outline";
	next.textContent = "Next step";
	const play = document.createElement("button");
	play.type = "button";
	play.className = "btn btn--quiet walk__play";
	play.textContent = "Play";
	buttons.append(play, prev, next);
	controls.append(progress, buttons);
	list.after(controls);
	root.classList.add("walk--enhanced");

	const show = (index: number, scroll: boolean) => {
		current = Math.max(0, Math.min(steps.length - 1, index));
		const stepNumber = String(current + 1);
		steps.forEach((step, i) => {
			step.hidden = i !== current;
		});
		let firstActive: SVGGElement | undefined;
		for (const node of nodes) {
			const active = (node.dataset.steps ?? "").split(" ").includes(stepNumber);
			node.classList.toggle("is-active", active);
			if (active && !firstActive) firstActive = node;
		}
		for (const edge of edges) {
			const active = (edge.dataset.steps ?? "").split(" ").includes(stepNumber);
			edge.classList.toggle("is-active", active);
			edge.setAttribute("marker-end", active ? arrowOn : arrow);
		}
		const title = steps[current].querySelector("h3, h4")?.textContent ?? "";
		progress.textContent = `Step ${current + 1} of ${steps.length}: ${title}`;
		prev.disabled = current === 0;
		next.disabled = current === steps.length - 1;
		if (
			scroll &&
			canvas &&
			firstActive &&
			canvas.scrollWidth > canvas.clientWidth
		) {
			const box = firstActive.getBoundingClientRect();
			const frame = canvas.getBoundingClientRect();
			const target =
				canvas.scrollLeft +
				box.left -
				frame.left -
				(frame.width - box.width) / 2;
			const reduce = window.matchMedia(
				"(prefers-reduced-motion: reduce)",
			).matches;
			canvas.scrollTo({ left: target, behavior: reduce ? "auto" : "smooth" });
		}
	};

	let timer = 0;
	const stop = () => {
		window.clearInterval(timer);
		timer = 0;
		play.textContent = current === steps.length - 1 ? "Replay" : "Play";
	};
	play.addEventListener("click", () => {
		if (timer) {
			stop();
			return;
		}
		if (current === steps.length - 1) show(0, true);
		play.textContent = "Pause";
		timer = window.setInterval(() => {
			show(current + 1, true);
			if (current === steps.length - 1) stop();
		}, PLAY_INTERVAL_MS);
	});
	// Any manual step hands control back to the reader.
	const step = (index: number, scroll: boolean) => {
		if (timer) stop();
		show(index, scroll);
		play.textContent = current === steps.length - 1 ? "Replay" : "Play";
	};
	prev.addEventListener("click", () => step(current - 1, true));
	next.addEventListener("click", () => step(current + 1, true));
	controls.addEventListener("keydown", (event) => {
		if (event.key === "ArrowLeft") step(current - 1, true);
		if (event.key === "ArrowRight") step(current + 1, true);
	});
	for (const node of nodes) {
		node.addEventListener("click", () => {
			const first = Number((node.dataset.steps ?? "").split(" ")[0]);
			if (first > 0) step(first - 1, false);
		});
	}
	show(0, false);
}

export function initWalkthroughs(): void {
	for (const root of document.querySelectorAll<HTMLElement>("[data-walk]")) {
		initWalkthrough(root);
	}
}
