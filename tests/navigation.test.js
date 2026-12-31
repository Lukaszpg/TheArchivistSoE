import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {itemRoutes, pageUrl, readPage, selectedIndex, selectedIngredients} from "../src/navigation.js";

const files = {
    weapons: "Weapons", armors: "Armors", uniques: "Uniques", sets: "SetItems",
    runewords: "Runewords", sacreds: "Sacreds", essences: "Essences", fatecards: "FateCards"
};

test("all published items round-trip through their share links, including duplicate names", () => {
    for (const [tab, file] of Object.entries(files)) {
        for (const mode of ["standard", "damnation"]) {
            const folder = mode === "damnation" && tab === "uniques" ? "damnation/" : "";
            const path = new URL(`../public/data/${folder}${file}.json`, import.meta.url);
            const rows = JSON.parse(readFileSync(path, "utf8")).filter(row => !row.dontDisplay);
            const routes = itemRoutes(tab, rows);
            rows.forEach((row, i) => {
                const link = pageUrl({tab, mode, ...routes.get(row)});
                const page = readPage(link, files, "standard");
                assert.equal(page.mode, mode);
                assert.ok(page.item, link);
                assert.equal(selectedIndex(rows, routes, page), i, link);
                assert.equal(selectedIndex([row], routes, page), 0, link);
            });
        }
    }
});

test("special characters, search and filters survive a reload", () => {
    const page = {tab: "sets", item: "A & B's #1 + 2", mode: "damnation", type: "Test", q: "a+b"};
    assert.deepEqual(readPage(pageUrl(page), files, "standard"), page);
});

test("an unknown item cannot silently open the first result", () => {
    const rows = [{index: "First"}];
    assert.equal(selectedIndex(rows, itemRoutes("uniques", rows), {item: "Missing"}), -1);
    assert.deepEqual(readPage("?tab=invalid", files, "standard"), {tab: "weapons", mode: "standard"});
});

test("anointment filters survive sharing a link", () => {
    const page = {tab: "anointments", mode: "standard", type: "Ring", emotions: "le08,le09", q: "critical strike"};
    assert.deepEqual(readPage(pageUrl(page), {anointments: "Anointments"}, "standard"), page);
});

test("clearing the last ingredient leaves no active filter before or after reload", () => {
    for (const key of ["emotions", "runes"]) {
        const tab = key === "emotions" ? "anointments" : "runewords";
        const page = {tab, mode: "standard", [key]: [].join(",")};
        assert.deepEqual(selectedIngredients(page[key]), []);
        const restored = readPage(pageUrl(page), {[tab]: tab}, "standard");
        assert.deepEqual(selectedIngredients(restored[key]), []);
    }
    assert.deepEqual(selectedIngredients("le08,le09"), ["le08", "le09"]);
});
