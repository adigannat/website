// Case-study contents: marks the section being read and keeps its link in view. The list is
// rendered at build time, so without JavaScript it still works as plain in-page links.

const nav = document.querySelector<HTMLElement>("[data-case-toc]");

if (nav) {
	const list = nav.querySelector<HTMLElement>("ol");
	const links = Array.from(
		nav.querySelectorAll<HTMLAnchorElement>('a[href^="#"]'),
	);
	const sections = links
		.map((a) => document.getElementById(decodeURIComponent(a.hash.slice(1))))
		.filter((el): el is HTMLElement => el !== null);
	let current = "";
	let frame = 0;

	const update = () => {
		frame = 0;
		const line = window.innerHeight * 0.3;
		let active = sections[0];
		for (const section of sections) {
			if (section.getBoundingClientRect().top <= line) active = section;
		}
		if (!active || active.id === current) return;
		current = active.id;
		for (const link of links) {
			const on = link.hash === `#${current}`;
			if (on) link.setAttribute("aria-current", "location");
			else link.removeAttribute("aria-current");
			// On narrow screens the list scrolls sideways; keep the active link centred in it.
			if (on && list && list.scrollWidth > list.clientWidth) {
				list.scrollLeft =
					link.offsetLeft - (list.clientWidth - link.offsetWidth) / 2;
			}
		}
	};

	window.addEventListener(
		"scroll",
		() => {
			if (!frame) frame = requestAnimationFrame(update);
		},
		{ passive: true },
	);
	update();
}
