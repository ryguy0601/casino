import { Deck, SUITS, RANKS } from "/lib/deck.js";

function createCardElement(card) {
	/** -------------------------------
	 *  Card Container
	 * ------------------------------- */
	const cardDiv = document.createElement("div");
	Object.assign(cardDiv.style, {
		width: "72px",
		height: "100px",
		display: "flex",
		flexDirection: "column",
		justifyContent: "center",
		position: "relative",
		padding: "0.4rem",
		border: "1px solid #000",
		borderRadius: "6px",
		backgroundColor: "#fff",
		boxSizing: "border-box",
		fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial",
		userSelect: "none"
	});


	/** -------------------------------
	 *  Determine Rank Label
	 * ------------------------------- */
	let rankLabel = String(card.rank);
	let rankEntry = Array.isArray(RANKS)
		? RANKS.find(r => {
			if (typeof r === "string") return r === card.rank;
			return r.rank === card.rank || r.value === card.rank || r.label === card.rank || r.display === card.rank;
		})
		: null;

	if (rankEntry) {
		rankLabel = rankEntry.display || rankEntry.label || rankEntry.rank || rankLabel;
	}


	/** -------------------------------
	 *  Determine Suit / Symbol / Color
	 * ------------------------------- */
	let suitSymbol = String(card.suit);
	let suitColor = "#000";

	if (SUITS) {
		let suit =
			SUITS[card.suit] ||
			(Array.isArray(SUITS)
				? SUITS.find(s => s.name === card.suit || s.suit === card.suit || s.id === card.suit)
				: null);

		if (suit) {
			suitSymbol = suit.symbol || suit.display || suitSymbol;
			suitColor = suit.color || suitColor;
		}
	}

	// fallback suit symbols
	const FALLBACK = { hearts: "♥", diamonds: "♦", clubs: "♣", spades: "♠", h: "♥", d: "♦", c: "♣", s: "♠" };
	const key = String(card.suit).toLowerCase();
	if (!/[^A-Za-z0-9]/.test(suitSymbol) && FALLBACK[key]) suitSymbol = FALLBACK[key];
	if (suitSymbol === "♥" || suitSymbol === "♦") suitColor ||= "#c00";


	/** -------------------------------
	 *  Corner Labels (Absolute Positioned)
	 * ------------------------------- */
	const topLeft = document.createElement("div");
	// put rank and suit on separate lines
	const rankDiv = document.createElement("div");
	rankDiv.textContent = rankLabel;
	const suitDiv = document.createElement("div");
	suitDiv.textContent = suitSymbol;
	topLeft.appendChild(rankDiv);
	topLeft.appendChild(suitDiv);
	Object.assign(topLeft.style, {
		position: "absolute",
		top: "4px",
		left: "4px",
		fontSize: "0.65rem",
		fontWeight: "600",
		lineHeight: "1",
		color: suitColor
	});

	const bottomRight = document.createElement("div");
	// put rank and suit on separate lines
	const rankDivBottom = document.createElement("div");
	rankDivBottom.textContent = rankLabel;
	const suitDivBottom = document.createElement("div");
	suitDivBottom.textContent = suitSymbol;
	bottomRight.appendChild(rankDivBottom);
	bottomRight.appendChild(suitDivBottom);
	Object.assign(bottomRight.style, {
		position: "absolute",
		bottom: "4px",
		right: "4px",
		fontSize: "0.65rem",
		fontWeight: "600",
		lineHeight: "1",
		color: suitColor,
		transform: "rotate(180deg)"
	});


	/** -------------------------------
	 *  Safe Center Area (Prevents Overlap)
	 * ------------------------------- */
	let safeCenter = document.createElement("div");
	Object.assign(safeCenter.style, {
		flex: "1",
		display: "flex",
		alignItems: "center",
		justifyContent: "center",
		width: "100%",
		height: "100%",
		padding: "0px 7px",       // ← blocks overlap with corner ranks
		boxSizing: "border-box"
	});


	/** -------------------------------
	 *  Parse a custom layout if present
	 * ------------------------------- */
	function parseLayout(entry) {
		if (!entry || !entry.layout) return null;

		let positions = [];
		let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
		let layout = entry.layout;

		// string ASCII layout
		if (typeof layout === "string") {
			let lines = layout.replace(/\r/g, "").split("\n");

			lines.forEach((line, y) => {
				[...line].forEach((ch, x) => {
					if (ch && ch !== " " && ch !== ".") {
						positions.push({ x, y });
						minX = Math.min(minX, x);
						minY = Math.min(minY, y);
						maxX = Math.max(maxX, x);
						maxY = Math.max(maxY, y);
					}
				});
			});
		}

		// array layout
		else if (Array.isArray(layout)) {
			layout.forEach(p => {
				let x = Number(p.x ?? p.col ?? p[0]);
				let y = Number(p.y ?? p.row ?? p.r ?? p[1]);
				if (!Number.isNaN(x) && !Number.isNaN(y)) {
					positions.push({ x, y });
					minX = Math.min(minX, x);
					minY = Math.min(minY, y);
					maxX = Math.max(maxX, x);
					maxY = Math.max(maxY, y);
				}
			});
		}

		if (positions.length === 0) return null;

		return {
			positions,
			minX,
			minY,
			cols: maxX - minX + 1,
			rows: maxY - minY + 1
		};
	}


	/** -------------------------------
	 *  Determine Numeric Value
	 * ------------------------------- */
	let numericValue = null;
	if (rankEntry?.value != null) numericValue = Number(rankEntry.value);
	else if (!isNaN(Number(card.rank))) numericValue = Number(card.rank);
	else if (/^a(ce)?$/i.test(rankLabel)) numericValue = 1;


	let layoutSpec = parseLayout(rankEntry);

	/** -------------------------------
	 *  Build pip layout (NOW SUPPORTS HALF ROWS)
	 * ------------------------------- */


	// Explicit layout
	if (layoutSpec) {
		let grid = document.createElement("div");

		// NEW: detect custom half-row sizes
		let rowHeights = null;

		if (rankEntry?.rowHeights) {
			if (Array.isArray(rankEntry.rowHeights)) {
				rowHeights = rankEntry.rowHeights.map(v => typeof v === "number" ? v + "fr" : v).join(" ");
			} else if (typeof rankEntry.rowHeights === "string") {
				rowHeights = rankEntry.rowHeights;
			}
		}

		// If no explicit `rowHeights` were provided, infer sensible "half-row"
		// templates for common card layouts. For odd-numbered rows we'll make
		// every other row shorter (so layouts like 3 or 5 rows get half rows).
		if (!rowHeights && layoutSpec?.rows > 1) {
			const r = layoutSpec.rows;
			if (r % 2 === 1) {
				rowHeights = Array.from({ length: r }, (_, i) => (i % 2 === 1 ? "0.6fr" : "1fr")).join(" ");
			}
		}

		Object.assign(grid.style, {
			display: "grid",
			gridTemplateColumns: `repeat(${layoutSpec.cols}, 1fr)`,
			gridTemplateRows: rowHeights || `repeat(${layoutSpec.rows}, 1fr)`, // ← HALF ROW SUPPORT HERE
			width: "100%",
			height: "100%",
			alignItems: "center",
			justifyItems: "center"
		});

		for (let row = 0; row < layoutSpec.rows; row++) {
			for (let col = 0; col < layoutSpec.cols; col++) {
				const cell = document.createElement("div");

				let fontSize = "1.25rem";
				// const isAce = /^a(ce)?$/i.test(rankLabel);
				if ([8, 9, 10].includes(numericValue)) { fontSize = ".95rem"; }
				if (numericValue === 1) { fontSize = "3rem"; }//for ace

				Object.assign(cell.style, {
					fontSize: fontSize,
					lineHeight: "1",
					width: "100%",
					height: "100%",
					display: "flex",
					alignItems: "center",
					justifyContent: "center",
					color: suitColor
				});

				const isFilled = layoutSpec.positions.some(
					p => (p.x - layoutSpec.minX) === col && (p.y - layoutSpec.minY) === row
				);

				cell.textContent = isFilled ? suitSymbol : " ";
				grid.appendChild(cell);
			}
		}

		safeCenter.innerHTML = "";
		safeCenter.appendChild(grid);
	}


	// Numeric pip fallback
	else if (numericValue >= 1 && numericValue <= 10) {
		let grid = document.createElement("div");
		let cols = Math.min(3, Math.max(1, Math.ceil(Math.sqrt(numericValue))));
		let rows = Math.ceil(numericValue / cols);

		// infer half-row heights for odd row counts (makes pip layouts look more like real cards)
		let numRowHeights = null;
		if (rows > 1 && rows % 2 === 1) {
			numRowHeights = Array.from({ length: rows }, (_, i) => (i % 2 === 1 ? "0.6fr" : "1fr")).join(" ");
		}

		Object.assign(grid.style, {
			display: "grid",
			gridTemplateColumns: `repeat(${cols}, 1fr)`,
			gridTemplateRows: numRowHeights || `repeat(${rows}, 1fr)`,
			alignItems: "center",
			justifyItems: "center",
			width: "100%",
			height: "100%"
		});

		const font = numericValue <= 3 ? "1.6rem" : numericValue <= 6 ? "1.2rem" : "1rem";

		for (let i = 0; i < numericValue; i++) {
			let s = document.createElement("div");
			Object.assign(s.style, {
				color: suitColor,
				fontSize: font,
				lineHeight: "1"
			});
			s.textContent = suitSymbol;
			grid.appendChild(s);
		}

		safeCenter.innerHTML = "";
		safeCenter.appendChild(grid);
	}

	// Face card fallback
	else {
		safeCenter.textContent = suitSymbol;
		safeCenter.style.fontSize = "1.8rem";
		safeCenter.style.color = suitColor;
	}


	/** -------------------------------
	 *  Assemble final card
	 * ------------------------------- */
	cardDiv.appendChild(topLeft);
	cardDiv.appendChild(safeCenter);
	cardDiv.appendChild(bottomRight);



	return cardDiv;
}

export { createCardElement };
export default { createCardElement };
