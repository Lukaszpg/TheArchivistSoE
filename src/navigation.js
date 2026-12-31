import {useCallback, useEffect, useState} from "react";

const itemFields = {
    weapons: "code", armors: "code", uniques: "index", sets: "index",
    runewords: "runewordName", sacreds: "displayName", essences: "code", fatecards: "code"
};

const params = ["tab", "mode", "item", "variant", "q", "type", "tier", "sockets",
    "source", "hellforged", "affix", "count", "runes", "emotions", "boss"];

export function selectedIngredients(value) {
    return value ? value.split(",").filter(Boolean) : [];
}

export function pageUrl(page) {
    const query = new URLSearchParams();
    for (const key of params) {
        if (page[key]) query.set(key, page[key]);
    }
    return "?" + query;
}

export function readPage(search, tabs, defaultMode) {
    const query = new URLSearchParams(search);
    const page = {};
    for (const key of params) {
        if (query.get(key)) page[key] = query.get(key);
    }
    if (!Object.hasOwn(tabs, page.tab)) return {tab: "weapons", mode: defaultMode};
    if (!["standard", "damnation"].includes(page.mode)) page.mode = defaultMode;
    return page;
}

// Count duplicate IDs in source order, before applying search or filters.
export function itemRoutes(tab, items) {
    const field = itemFields[tab];
    const routes = new Map();
    if (!field) return routes;
    const counts = new Map();
    for (const row of items) {
        const item = row[field];
        const ordinal = (counts.get(item) || 0) + 1;
        counts.set(item, ordinal);
        routes.set(row, {item, variant: ordinal > 1 ? String(ordinal) : undefined});
    }
    return routes;
}

export function selectedIndex(rows, routes, page) {
    if (!page.item || !routes.size) return 0;
    return rows.findIndex(row => {
        const route = routes.get(row);
        return route.item === page.item && route.variant === page.variant;
    });
}

export function followLink(event, action) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    action();
}

export function useNavigation(tabs) {
    const [defaultMode] = useState(() => localStorage.getItem("damnation") === "true" ? "damnation" : "standard");
    const [page, setPage] = useState(() => readPage(location.search, tabs, defaultMode));

    useEffect(() => {
        const restore = () => setPage(readPage(location.search, tabs, defaultMode));
        window.addEventListener("popstate", restore);
        return () => window.removeEventListener("popstate", restore);
    }, [tabs, defaultMode]);

    const navigate = useCallback((next, replace = false) => {
        const url = pageUrl(next);
        if (url === pageUrl(page)) return;
        if (replace) history.replaceState(null, "", url);
        else history.pushState(null, "", url);
        setPage(next);
    }, [page]);

    function openTab(tab, options = {}) {
        if (Object.hasOwn(tabs, tab)) navigate({tab, mode: page.mode, ...options});
    }

    // Keep an explicitly selected item in Back history, but coalesce edits while typing.
    function filter(key) {
        return value => navigate({...page, item: undefined, variant: undefined, [key]: value}, !page.item);
    }

    return {page, navigate, openTab, filter};
}
