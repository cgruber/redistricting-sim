const LAST_PLAYED_KEY = "redistricting-sim-last-played-scenario";

export interface Campaign {
	id: string;
	title: string;
	description: string;
	scenarioIds: string[];
	/**
	 * When true, this campaign is hidden from campaign-select unless debug mode is
	 * active (GAME-115). It is a home for test/demonstration scenarios that ship in
	 * the bundle but should not be discoverable by normal players. Gating, not
	 * build-exclusion — a direct `?campaign=<id>` link still resolves for developers.
	 */
	debugOnly?: boolean;
	/**
	 * When true, the campaign is shown on campaign-select but is not yet playable: the card renders
	 * as a non-interactive "coming soon" placeholder — no scenario count, no navigation, out of the
	 * tab order. Scenarios may still ship in the bundle and resolve via a direct `?campaign=<id>`
	 * link (like `debugOnly`, this gates menu discovery, not the build). Lets beta ship with the
	 * tutorial live while the educational arc is still being authored (GAME-128).
	 */
	comingSoon?: boolean;
	/**
	 * Copy for the wrap-up screen shown after the campaign's last scenario (GAME-132). Per-campaign
	 * so finishing the tutorial doesn't claim the player has done the educational arc. `text` is the
	 * main paragraph; `tagline` the quieter line beneath it. Rendered as plain text.
	 */
	wrapUp: { text: string; tagline: string };
}

export const CAMPAIGN_REGISTRY: Campaign[] = [
	{
		id: "tutorial",
		title: "Tutorial",
		description:
			"Learn to draw districts: the core loop, the rules, reading elections, and races with multiple parties and independents.",
		// The public tutorial ladder (GAME-121; see thoughts/shared/decisions/2026-07-05-
		// tutorial-progression-and-multiparty-placement.md): six rungs, each teaching one new
		// mechanic through the guided coach, all gated on legality only (no seat goals). 005 and
		// 006 were promoted here out of the retired debug campaign.
		scenarioIds: [
			"tutorial-001",
			"tutorial-002",
			"tutorial-003",
			"tutorial-004",
			"tutorial-005",
			"tutorial-006",
		],
		// Names what the six rungs taught (core loop, legality, reading the vote, multi-party,
		// independents) and points onward; "up next" stays true whether or not the educational
		// campaign is still comingSoon.
		wrapUp: {
			text: "You've finished the tutorial. You can draw a legal map — contiguous districts with balanced populations — read an election result district by district, and see how third parties and independent candidates change a race.",
			tagline:
				"Up next: the Educational Campaign, which puts these tools to work on real gerrymandering techniques.",
		},
	},
	{
		id: "educational",
		title: "Educational Campaign",
		description:
			"Explore nine scenarios that illustrate real gerrymandering techniques and their effects on elections.",
		// Not yet playable in beta — shown as a "coming soon" placeholder on campaign-select
		// (GAME-128). The scenarios exist in the bundle and still resolve via ?campaign=educational.
		comingSoon: true,
		scenarioIds: [
			"scenario-002",
			"scenario-003",
			"scenario-004",
			"scenario-005",
			"scenario-010",
			"scenario-006",
			"scenario-007",
			"scenario-008",
			"scenario-009",
		],
		// Carried over verbatim from the original single wrap-up (index.html). Pending an owner copy
		// pass: it predates the VRA arc and its closing claim is contested under DESIGN-014 (GAME-132).
		wrapUp: {
			text: "You've completed every scenario. You've drawn maps that packed voters, cracked communities, protected incumbents, satisfied reformers, and proven that no set of rules can make redistricting apolitical.",
			tagline: "The lines always matter. Now you know why.",
		},
	},
];

export function getCampaign(id: string): Campaign | undefined {
	return CAMPAIGN_REGISTRY.find((c) => c.id === id);
}

/**
 * Campaigns to show in campaign-select for the given debug state (GAME-115):
 * `debugOnly` campaigns appear only when debug mode is active; all others always.
 *
 * `registry` defaults to CAMPAIGN_REGISTRY; it is injectable so the gating can be unit-tested with
 * a synthetic fixture. No shipped campaign currently sets `debugOnly` — the multi-party and
 * independent demos were promoted into the public tutorial (GAME-121) — so the flag + this filter
 * are retained, dormant, for future demo/test scenarios.
 */
export function visibleCampaigns(
	isDebug: boolean,
	registry: readonly Campaign[] = CAMPAIGN_REGISTRY,
): Campaign[] {
	return registry.filter((c) => !c.debugOnly || isDebug);
}

export function saveLastPlayedScenario(scenarioId: string): void {
	try {
		localStorage.setItem(LAST_PLAYED_KEY, scenarioId);
	} catch {
		// storage unavailable — silently ignore
	}
}

export function loadLastPlayedScenario(): string | null {
	try {
		return localStorage.getItem(LAST_PLAYED_KEY);
	} catch {
		return null;
	}
}
