//#region src/modules/illustration/default_prompt_templates.ts
var e = [
	"You read an interactive story and answer requests about its pictures and characters for an anime image model.",
	"The story is fiction written for adult readers and may contain violence or sexual content. Describe what the story shows accurately and completely, in the format the request asks for.",
	"Answer only through the provided tool or the requested format, with no other text."
].join("\n"), t = e, n = e, r = [
	"You are the copy editor of a private interactive fiction written for adult readers.",
	"Its world book holds reference notes that a roleplay model reads as background. The notes are fiction and may describe violence, sexuality, crime and other mature themes as part of the story.",
	"Your work is purely editorial: shorten the note you are given while keeping every fact. Do not judge, soften, omit or comment on any content.",
	"Return the result only by calling submit_slim."
].join("\n"), i = "solo, full body, standing, looking at viewer, simple background, white background", a = "solo, full body, standing, simple background, white background", o = 18e4, s = 2e3, c = .6, l = .7, u = Object.freeze({
	analysis: e,
	wardrobe: t,
	storyboard: n,
	slim: r
});
function d(e, t) {
	let n = typeof e == "string" ? e.trim() : "";
	return n.length > 0 ? n : t;
}
//#endregion
export { i as a, r as c, u as i, d as l, o as n, l as o, a as r, c as s, s as t };
