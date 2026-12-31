import React, {useEffect, useMemo, useState} from "react";

import {followLink, itemRoutes, pageUrl, selectedIndex, selectedIngredients, useNavigation} from "./navigation";
import ascendancyGuide from "./ascendancyGuide.json";
import SwordIcon from "./icons/sword.svg";
import StaffIcon from "./icons/staff.svg";
import BowIcon from "./icons/bow.svg";
import JavelinIcon from "./icons/javelin.svg";
import SpearIcon from "./icons/spear.svg";
import AxeIcon from "./icons/axe.svg";
import MaceIcon from "./icons/mace.svg";
import KnifeIcon from "./icons/knife.svg";
import CrossbowIcon from "./icons/crossbow.svg";
import ClawsIcon from "./icons/claws.svg";
import PolearmIcon from "./icons/polearm.svg";
import ScepterIcon from "./icons/scepter.svg";
import WandIcon from "./icons/wand.svg";
import ThrowingAxeIcon from "./icons/throwing-axe.svg";
import ThrowingKnifeIcon from "./icons/throwing-knife.svg";
import SorceressOrbIcon from "./icons/orb.svg";
import HammerIcon from "./icons/hammer.svg";
import ScytheIcon from "./icons/scythe.svg";
import HelmetIcon from "./icons/helmet.svg";
import BodyArmorIcon from "./icons/armor.svg";
import ShieldIcon from "./icons/shield.svg";
import BootsIcon from "./icons/boots.svg";
import GlovesIcon from "./icons/gloves.svg";
import BeltIcon from "./icons/belt.svg";
import RingIcon from "./icons/ring.svg";
import AmuletIcon from "./icons/amulet.svg";
import QuiverIcon from "./icons/quiver.svg";
import JewelIcon from "./icons/jewel.svg";
import MapIcon from "./icons/map.svg";
import MythicJewelIcon from "./icons/mythic.svg";
import OrnateCharmIcon from "./icons/cm4.svg";
import RuneIcon from "./icons/rune.svg";
import SacredIcon from "./icons/sacred.svg";
import FateCardIcon from "./icons/fatecard.svg";
import ShardIcon from "./icons/shard.svg";
import QuestionIcon from "./icons/question.svg";

const APP_VERSION = import.meta.env.VITE_APP_VERSION;
const SHOW_COCT = false;
const SHOW_SKILL_CALCULATORS = false;
const SHOW_DROP_CALCULATOR = false;
const GAME_VERSION = "14.0.1";
const LATEST_RELEASE = "https://github.com/Lukaszpg/PD2-Sanctuary-of-Exile/releases/tag/v14.0.1";

const HIDDEN_MODIFIERS = [
    "One Ring to bring them all and in the darkness bind them",
];

const TABS = {
    weapons: "Weapons",
    armors: "Armors",
    uniques: "Uniques",
    sets: "Set Items",
    bossdrops: "Boss Drops",
    runewords: "Runewords",
    affixes: "Affixes",
    sacreds: "Sacreds",
    anointments: "Anointments",
    corruptions: {
        title: "Corruptions",
        badge: "Beta"
    },
    skills: "Skills",
    cube: "Cube Recipes",
    changes: "Standard Mode",
    help: "Help",
    changelog: "Changelog",
    ...(SHOW_SKILL_CALCULATORS ? {calculators: "Skill Calculators"} : {}),
    ...(SHOW_DROP_CALCULATOR ? {dropcalc: {title: "Drop calculator", badge: "Alpha"}} : {}),
    damnation: {
        title: "Damnation Mode",
        badge: "Beta"
    },
    ascendancies: "Ascendancies",
    mapping: "Mapping",
    fatecards: "Fate Cards",
    kiln: "Infernal Kiln",
    essences: "Essences"
};

const ALL_RUNES = ["El", "Eld", "Tir", "Nef", "Eth", "Ith", "Tal", "Ral", "Ort", "Thul", "Amn", "Sol", "Shael", "Dol", "Hel", "Io", "Lum", "Ko", "Fal", "Lem", "Pul", "Um", "Mal", "Ist", "Gul", "Vex", "Ohm", "Lo", "Sur", "Ber", "Jah", "Cham", "Zod"];

const PROP_HIGHLIGHT_RULES = [{test: /corrupted/i, className: "propRed"},];

const WEAPON_ICON_MAP = {
    sword: SwordIcon,
    staff: StaffIcon,
    bow: BowIcon,
    javelin: JavelinIcon,
    spear: SpearIcon,
    axe: AxeIcon,
    mace: MaceIcon,
    knife: KnifeIcon,
    crossbow: CrossbowIcon,
    claws: ClawsIcon,
    polearm: PolearmIcon,
    scepter: ScepterIcon,
    wand: WandIcon,
    throwingAxe: ThrowingAxeIcon,
    throwingKnife: ThrowingKnifeIcon,
    orb: SorceressOrbIcon,
    hammer: HammerIcon,
    scythe: ScytheIcon,
    quiver: QuiverIcon
};

const ARMOR_ICON_MAP = {
    helm: HelmetIcon,
    pahm: HelmetIcon,
    phlm: HelmetIcon,
    pelt: HelmetIcon,
    circ: HelmetIcon,
    tors: BodyArmorIcon,
    shie: ShieldIcon,
    boot: BootsIcon,
    glov: GlovesIcon,
    belt: BeltIcon,
    bels: BeltIcon,
    ashd: ShieldIcon,
    head: ShieldIcon
};

const JEWELRY_ICON_MAP = {
    rin: RingIcon,
    amu: AmuletIcon,
    ram: AmuletIcon,
    aqv: QuiverIcon,
    aqv2: QuiverIcon,
    aqv3: QuiverIcon,
    cqv: QuiverIcon,
    cqv2: QuiverIcon,
    cqv3: QuiverIcon,
    jew: JewelIcon,
    t51: MapIcon,
    t52: MapIcon,
    t53: MapIcon,
    t54: MapIcon,
    t55: MapIcon,
    t56: MapIcon,
    mjw: MythicJewelIcon,
    mywp: MythicJewelIcon,
    mywd: MythicJewelIcon,
    mywn: MythicJewelIcon,
    mywz: MythicJewelIcon,
    cm4: OrnateCharmIcon,
    cm2: OrnateCharmIcon,
    cm3: OrnateCharmIcon,
    cm1: OrnateCharmIcon,
};

const MOD_EXPANSIONS = [{
    whenIncludes: "all resistances",
    implies: ["fire resistance", "cold resistance", "lightning resistance", "poison resistance",],
},

    {
        whenIncludes: "all attributes", implies: ["strength", "dexterity", "vitality", "energy"],
    }];

const ARMOR_TYPE_MAP = {
    helm: "Helm",
    tors: "Armor",
    shie: "Shield",
    glov: "Gloves",
    boot: "Boots",
    belt: "Belt",
    bels: "Belt",
    pelt: "Druid Pelt",
    phlm: "Barbarian Helm",
    ashd: "Paladin Shield",
    head: "Necromancer Head",
    circ: "Circlet",
    pahm: "Paladin Helmet"
};

const TOOLTIPS_TEXT_MAP = {
    "qualityLevel": "Quality level is a stat that determines to which treasure class the item belongs. It's important for gambling (higher quality level means lower chance to upgrade the item tier) and unique item drop generation, as items with higher quality level tend to drop less.",
    "runes": "Runes here are shown in the exact order you should put them in your item to create a runeword.",
    "occurrenceChance": "Occurrence chance is chance for this item to drop when the game rolls an unique item on base and base has more than one unique item attached to it.",
    "dropRate": "Drop rate is chance for this item to drop from specific monster, most likely from Uber Boss.",
    "code": "This code can be used in your loot filter to highlight this specific base.",
    "uniCode": "This code can be used in your loot filter to highlight this specific base - remember to add UNI modifier.",
    "sacred": "Additionally to items mentioned here it is required to use Sacred Orb in the Cube.",
    "mythicDivineOrb": "In Sanctuary of Exile unique items can be created in the Cube by using base and an currency orb appropriate for item tier - Mythic Orb for normal and exceptional bases and Divine Orb for elite bases.",
    "affixMaxLevel": "If the item level is high enough, then some affixes will not be eligible to roll on it, making it more likely for better affixes to appear on the item.",
    "affixFrequency": "Frequency parameter determines how often will you roll this modifier on an item.",
    "affixRares": "If true, then this modifier can occur on rare items.",
    "affixLevel": "Determines minimum item level of the item for this affix to show."
};

const INFO_BY_TAB = {
    essences: {
        title: "About Essences",
        text: "- Cube a rare item with an Essence to re-roll it with the guaranteed modifiers listed below\n\n" +
            "- Please mind that the modifiers depend on the item type. Eg. Essence of Hysteria gives you a chance to cast Lower Resist on casting on staves and on striking on other weapons\n\n" +
            "- Where a class is listed, the modifier depends on the class you are playing\n\n" +
            "- Please refer to [Cube Recipes](app:cube:Essences) for upgrading and corrupting Essences"
    },
    sacreds: {
        title: "About Sacred Items",
        text: "Sacred items system is exclusive to Sanctuary of Exile. It allows to harness the power of a runeword and imprint it to `Unique` or `Crafted` item:\n\n" + "- Making an item sacred requires finding `Sacred Orb` which drops in `T4 Dungeons` or from monsters added by `Terror of Opulence`\n\n" + "- To sacred an item, first use `Sacred Orb` with `Runes` (or additional items - consult appropriate recipe in the list below) used to create a runeword to create `Sacred Orb of X`\n\n" + "- Runes have to be in stacked form, each with the quantity presented in the Sacred tooltip on this page\n\n" + "- Use the created orb with `Unique` or `Crafted` item you wish to make sacred. Please note that added modifiers may vary by item type\n\n" + "- You cannot corrupt a Sacred item or make a corrupted item Sacred\n\n- Auras from Sacreds have been moved to unique Mythical Jewels. Runewords still grant their auras\n\n" + "- Sacred modifiers along with sacred status can be removed from `Unique` items by using `Demonic Cube`\n\n" + "- Sacred modifiers along with sacred status **CANNOT** be removed from `Crafted` items, so choose wisely!\n\n" + "- The additional equipment component mentioned in the recipe can be of any quality and tier"
    },
};

function getTitleByTab(tab) {
    const value = TABS[tab];

    if (value && typeof value === "object") {
        return value.title;
    }

    return value;
}

function visibleProperties(properties) {
    return (properties || []).filter((prop) => {
        const text = String(prop);

        return !HIDDEN_MODIFIERS.some((hidden) =>
            text.includes(hidden)
        );
    });
}

function sacredTypes(it) {
    const a = Array.isArray(it?.itemTypesDisplayNames) ? it.itemTypesDisplayNames : [];
    return a.map((x) => n(x)).filter(Boolean);
}

function sacredIngredients(it) {
    const out = [];

    repeatIngredient(it?.firstInputDisplayName, it?.firstInputQuantity).forEach(v => out.push(v));
    repeatIngredient(it?.secondInputDisplayName, it?.secondInputQuantity).forEach(v => out.push(v));
    repeatIngredient(it?.thirdInputDisplayName, it?.thirdInputQuantity).forEach(v => out.push(v));
    repeatIngredient(it?.fourthInputDisplayName, it?.fourthInputQuantity).forEach(v => out.push(v));
    repeatIngredient(it?.fifthInputDisplayName, it?.fifthInputQuantity).forEach(v => out.push(v));
    repeatIngredient(it?.sixthInputDisplayName, it?.sixthInputQuantity).forEach(v => out.push(v));

    return out;
}

// ---- tiny helpers ----
const n = (v) => (v === null || v === undefined ? "" : String(v).trim());
const has = (v) => n(v) !== "";
const nz = (v) => has(v) && n(v) !== "0";
const fmtSigned = (v) => {
    if (!has(v)) return "";
    const x = Number(v);
    if (Number.isNaN(x)) return String(v);
    return (x > 0 ? "+" : "") + x;
};

function runewordRuneCount(rw) {
    return [rw?.firstRuneDisplayName, rw?.secondRuneDisplayName, rw?.thirdRuneDisplayName, rw?.fourthRuneDisplayName, rw?.fifthRuneDisplayName, rw?.sixthRuneDisplayName,].filter((x) => n(x)).length;
}

function runewordRunes(rw) {
    return [rw?.firstRuneDisplayName, rw?.secondRuneDisplayName, rw?.thirdRuneDisplayName, rw?.fourthRuneDisplayName, rw?.fifthRuneDisplayName, rw?.sixthRuneDisplayName,]
        .map((x) => n(x))
        .filter(Boolean);
}

// ----- Affix helpers -----

function affixPrimaryPropertyAndMax(affix) {
    const dp = affix?.displayProperties;
    if (!dp) return {property: "", max: 0};

    // Pick the first object from displayProperties
    let first = null;

    if (Array.isArray(dp)) {
        first = dp.find((p) => p && typeof p === "object") || dp[0];
    } else if (typeof dp === "object") {
        first = dp;
    }

    if (first && typeof first === "object") {
        const prop = (first.property != null ? String(first.property) : first.prop != null ? String(first.prop) : "").trim();

        const maxRaw = first.max != null ? Number(first.max) : 0;
        const max = Number.isFinite(maxRaw) ? maxRaw : 0;

        return {property: prop, max};
    }

    return {property: "", max: 0};
}

function affixDisplayString(affix) {
    const dp = affix?.displayProperties;
    if (!dp) return "";

    // If it's an array
    if (Array.isArray(dp)) {
        // Array of objects: use displayString
        if (dp.length && typeof dp[0] === "object") {
            return dp
                .map((p) => p && p.displayString)
                .filter(Boolean)
                .join(" / ");
        }
        // Array of strings (old format) – keep supporting it
        return dp.filter(Boolean).join(" / ");
    }

    // Single object
    if (typeof dp === "object") {
        return dp.displayString || "";
    }

    // Fallback – if someone ever makes it a raw string
    return String(dp);
}

function repeatIngredient(name, qtyRaw) {
    const nameStr = n(name);
    if (!nameStr) return [];

    const qty = Number(qtyRaw);
    // quantity 0 or invalid → show once (for things like "Armor", "Any Shield")
    if (!Number.isFinite(qty) || qty <= 1) {
        return [nameStr];
    }

    return Array.from({length: qty}, () => nameStr);
}

function matchesDropSource(u, source) {
    if (!source) return true;
    if (source !== "all") return u.bossDrops?.some(d => d.version === source || d.boss === source);
    if (u.bossDrops?.length) return true;
    const src = u?.dropSource;
    return src !== null && src !== undefined && String(src).trim() !== "";
}

function isHellforged(u) {
    return u?.hellforged;
}

function getItemIconUrl(tab, item) {
    if (tab === "essences") return `${import.meta.env.BASE_URL}icons/essences/${item.code}.png`;

    if (tab === "weapons") {
        const key = weaponIconKeyForItem(item);
        return key ? WEAPON_ICON_MAP[key] : null;
    }

    if (tab === "armors") {
        const key = armorIconKeyForItem(item);
        return key ? ARMOR_ICON_MAP[key] : null;
    }

    if (tab === "uniques" || tab === "sets") {
        return getUniqueBaseIconUrl(item);
    }

    if (tab === "runewords") {
        return RuneIcon;
    }

    if (tab === "sacreds") {
        return SacredIcon;
    }

    if (tab === "fatecards") {
        return FateCardIcon;
    }

    return null;
}

function getUniqueBaseIconUrl(u) {
    if (u?.jeweleryBase) {
        const {code, type} = u.jeweleryBase;
        const icon = JEWELRY_ICON_MAP[n(code).toLowerCase()];
        if (icon) return icon;

        const group = jewelryGroup(type);
        if (group === "Ring") return RingIcon;
        if (group === "Amulet") return AmuletIcon;
    }

    if (u?.armorBase) {
        const armorBase = u.armorBase;
        const key = armorIconKeyForItem(armorBase);
        if (key) {
            return ARMOR_ICON_MAP[key];
        }

        if (armorBase.itemType?.code) {
            const typeCode = String(armorBase.itemType.code).toLowerCase();
        }
    }

    if (u?.weaponBase) {
        const weaponBase = u.weaponBase;
        const key = weaponIconKeyForItem(weaponBase);
        if (key) {
            return WEAPON_ICON_MAP[key];
        }
    }

    return null;
}

function armorIconKeyForItem(a) {
    const t = n(a?.itemType?.code) || n(a?.displayType) || ARMOR_TYPE_MAP[n(a?.type)] || n(a?.type);

    return t.toLowerCase();
}

function weaponIconKeyForItem(it) {
    const type = n(it?.itemType?.itemType || it?.itemType).toLowerCase();

    if (type.includes("scythe")) return "scythe";
    if (type.includes("hammer")) return "hammer";
    if (type.includes("orb")) return "orb";
    if (type.includes("throwing knife")) return "throwingKnife";
    if (type.includes("throwing axe")) return "throwingAxe";
    if (type.includes("sword")) return "sword";
    if (type.includes("staff")) return "staff";
    if (type.includes("bow")) return "bow";
    if (type.includes("javelin")) return "javelin";
    if (type.includes("spear")) return "spear";
    if (type.includes("axe")) return "axe";
    if (type.includes("club") || type.includes("mace") || type.includes("hammer")) return "mace";
    if (type.includes("knife")) return "knife";
    if (type.includes("crossbow")) return "crossbow";
    if (type.includes("claws")) return "claws";
    if (type.includes("scythe") || type.includes("polearm")) return "polearm";
    if (type.includes("scepter")) return "scepter";
    if (type.includes("wand")) return "wand";

    return null;
}

function sacredPropertiesText(s) {
    const map = s?.propertiesByItemType && typeof s.propertiesByItemType === "object" ? s.propertiesByItemType : {};

    const lines = [];
    for (const key of Object.keys(map)) {
        const arr = Array.isArray(map[key]) ? map[key] : [];
        for (const v of arr) {
            if (v != null && String(v).trim() !== "") lines.push(String(v));
        }
    }
    return lines.join("\n");
}


function renderInlineMarkdown(text, onLink) {
    const s = String(text ?? "");

    const parts = s.split(/(`[^`]*`)/g);

    // helper: split a plain string into text + link pieces
    function renderWithLinks(str, keyPrefix) {
        const linkRe = /\[([^\]]+)\]\(([^)]+)\)/g;
        const out = [];
        let last = 0;
        let m;
        let idx = 0;

        while ((m = linkRe.exec(str)) !== null) {
            if (m.index > last) {
                out.push(<React.Fragment key={`${keyPrefix}-t-${idx}`}>
                    {str.slice(last, m.index)}
                </React.Fragment>);
            }

            const label = m[1];
            const href = m[2];

            if (href.startsWith("app:") && typeof onLink === "function") {
                const payload = href.slice(4); // remove "app:"
                const [tabRaw, ...rest] = payload.split(":");
                const tab = (tabRaw || "").toLowerCase();
                const name = decodeURIComponent(rest.join(":")).trim();

                out.push(<button
                    key={`${keyPrefix}-app-${idx}`}
                    type="button"
                    className="mdLink mdLinkInternal"
                    onClick={() => onLink({tab, name})}
                >
                    {label}
                </button>);
            } else {
                out.push(<a
                    key={`${keyPrefix}-ext-${idx}`}
                    href={href}
                    target="_blank"
                    rel="noreferrer"
                    className="mdLink"
                >
                    {label}
                </a>);
            }

            last = linkRe.lastIndex;
            idx += 1;
        }

        if (last < str.length) {
            out.push(<React.Fragment key={`${keyPrefix}-tail`}>
                {str.slice(last)}
            </React.Fragment>);
        }

        return out;
    }

    return parts.map((part, idx) => {
        if (part.startsWith("`") && part.endsWith("`")) {
            return (<code key={idx} className="mdCode">
                {part.slice(1, -1)}
            </code>);
        }

        const boldSplit = part.split(/(\*\*[^*]+\*\*)/g);
        return boldSplit.map((b, j) => {
            if (b.startsWith("**") && b.endsWith("**")) {
                return (<strong key={`${idx}-${j}`} className="mdStrong">
                    {b.slice(2, -2)}
                </strong>);
            }

            const italicSplit = b.split(/(\*[^*]+\*)/g);
            return italicSplit.map((it, k) => {
                if (it.startsWith("*") && it.endsWith("*")) {
                    return (<em key={`${idx}-${j}-${k}`} className="mdEm">
                        {it.slice(1, -1)}
                    </em>);
                }

                // this is the plain text segment: run link parsing here
                return (<React.Fragment key={`${idx}-${j}-${k}`}>
                    {renderWithLinks(it, `${idx}-${j}-${k}`)}
                </React.Fragment>);
            });
        });
    });
}

function Markdown({text, onLink}) {
    const src = Array.isArray(text) ? text.join("\n") : text;
    const raw = String(src ?? "").replace(/\r\n/g, "\n");
    const lines = raw.split("\n");

    const blocks = [];
    let buf = [];

    const flushParagraph = () => {
        if (!buf.length) return;
        const joined = buf.join(" ").trim();
        if (joined) blocks.push({type: "p", text: joined});
        buf = [];
    };

    // listBuf now stores objects: { text, children: [] }
    let listBuf = [];
    const flushList = () => {
        if (!listBuf.length) return;
        blocks.push({type: "ul", items: listBuf});
        listBuf = [];
    };

    for (const line of lines) {
        const t = line.trimEnd();

        if (!t.trim()) {
            flushList();
            flushParagraph();
            continue;
        }

        // capture indent + bullet
        const bullet = t.match(/^(\s*)[-*]\s+(.+)$/);
        if (bullet) {
            const indent = bullet[1].length; // number of leading spaces
            const content = bullet[2].trim();

            flushParagraph();

            // top-level bullet: no indent
            if (indent === 0) {
                listBuf.push({text: content, children: []});
            } else {
                // second-level bullet: attach to last top-level item
                const parent = listBuf[listBuf.length - 1];
                if (parent) {
                    if (!parent.children) parent.children = [];
                    parent.children.push(content);
                } else {
                    // if somehow no parent exists, fall back to top-level
                    listBuf.push({text: content, children: []});
                }
            }
            continue;
        }

        flushList();
        buf.push(t.trim());
    }

    flushList();
    flushParagraph();

    return (<div className="md">
        {blocks.map((b, i) => {
            if (b.type === "ul") {
                return (<ul key={i} className="mdUl">
                    {b.items.map((item, j) => (<li key={j} className="mdLi">
                        {renderInlineMarkdown(item.text, onLink)}
                        {item.children && item.children.length > 0 && (<ul className="mdUl mdUlNested">
                            {item.children.map((child, k) => (<li key={k} className="mdLi mdLiNested">
                                {renderInlineMarkdown(child, onLink)}
                            </li>))}
                        </ul>)}
                    </li>))}
                </ul>);
            }
            return (<p key={i} className="mdP">
                {renderInlineMarkdown(b.text, onLink)}
            </p>);
        })}
    </div>);
}


function classForPropertyLine(line) {
    const s = String(line || "");
    for (const rule of PROP_HIGHLIGHT_RULES) {
        if (rule?.test?.test(s)) return rule.className;
    }
    return "";
}

function parseSearchQuery(input) {
    const text = input.trim().toLowerCase();
    if (!text) return {phrases: [], terms: []};

    const phrases = [];
    const phraseRegex = /"([^"]+)"/g;

    let rest = text;
    let m;

    while ((m = phraseRegex.exec(text)) !== null) {
        phrases.push(m[1]);
        rest = rest.replace(m[0], " ");
    }

    const terms = rest
        .split(/\s+/)
        .map((s) => s.trim())
        .filter(Boolean);

    return {phrases, terms};
}

function isDontDisplay(it) {
    const v = it ? it.dontDisplay : false;
    return (v === true || v === 1 || v === "1" || (typeof v === "string" && v.toLowerCase() === "true"));
}

function Tip({text, children}) {
    if (!text) return children;

    const parts = String(text).split("\n");

    return (<span className="tipWrap">
      {children}
        <span className="tipBubble" role="tooltip">
        {parts.map((line, i) => (<React.Fragment key={i}>
            {line}
            {i < parts.length - 1 ? <br/> : null}
        </React.Fragment>))}
      </span>
    </span>);
}

function buildSearchTextForItem(tab, it, typeValue) {
    if (tab === "essences") {
        const groups = Object.entries(it.propertiesByItemType)
            .filter(([type]) => !typeValue || type === typeValue)
            .flatMap(([type, mods]) => [type, ...mods]);
        return [it.displayName, it.code, ...groups].join(" ").toLowerCase();
    }

    const name = (n(it?.displayName) || n(it?.runewordName) || n(it?.name)).toLowerCase();

    if (["weapons", "armors", "uniques", "sets", "runewords"].includes(tab)) {
        const props = [...(it.displayProperties || [])];
        if (tab === "uniques") props.push(UNIQUE_VARIANT_LABELS[it.index]);
        if (tab === "sets") {
            for (const bonus of [...(it.itemBonuses || []), ...(it.partialSetBonuses || []), it.fullSetBonus]) {
                if (bonus) props.push(bonus.requiredItem, ...bonus.displayProperties);
            }
        }
        if (tab !== "runewords") {
            props.push(it.set, uniqueBase(it)?.displayName);
            for (const drop of it.bossDrops || []) props.push(drop.boss, drop.version, drop.item);
            for (const pool of it.modifierPools || []) {
                props.push("random modifiers", pool.name, ...pool.modifiers.flatMap(mod => mod.displayProperties));
            }
            for (const roll of it.autoMagic || []) {
                props.push("auto-magic", roll.name, ...autoMagicLines(roll));
            }
        }
        const propsText = props
            .filter((x) => x != null)
            .map((x) => String(x).toLowerCase())
            .join("\n");

        return applyModifierExpansions(`${name}\n${propsText}`);
    }

    if (tab === "sacreds") {
        const ing = sacredIngredients(it).join("\n").toLowerCase();
        const props = sacredPropertiesText(it).toLowerCase();
        return `${name}\n${ing}\n${props}`;
    }

    if (tab === "anointments") {
        return [it.itemType, ...it.modifiers,
            ...it.emotions.map(e => e.quantity + "x " + e.name + " " + e.code)
        ].join(" ").toLowerCase();
    }

    if (tab === "corruptions") {
        const name = [it.displayName, it.itemTier, it.firstInput].join(" ");

        const props = Array.isArray(it?.corruptionProperties)
            ? it.corruptionProperties.join(" ")
            : "";

        return `${name} ${props}`.toLowerCase();
    }

    if (tab === "affixes") {
        const dp = it?.displayProperties;
        let attrsText = "";

        if (Array.isArray(dp)) {
            if (dp.length && typeof dp[0] === "object") {
                // Array of { displayString, max, ... }
                attrsText = dp
                    .map((p) => p && p.displayString)
                    .filter(Boolean)
                    .join("\n")
                    .toLowerCase();
            } else {
                // Backwards-compat: array of strings
                attrsText = dp
                    .filter(Boolean)
                    .map((x) => String(x).toLowerCase())
                    .join("\n");
            }
        } else if (dp && typeof dp === "object") {
            attrsText = String(dp.displayString || "").toLowerCase();
        }

        return applyModifierExpansions(`${name}\n${attrsText}`);
    }

    return name;
}

function applyModifierExpansions(searchText) {
    let out = searchText;

    for (const rule of MOD_EXPANSIONS) {
        if (!rule?.whenIncludes || !Array.isArray(rule?.implies)) continue;

        if (out.includes(rule.whenIncludes.toLowerCase())) {
            out += "\n" + rule.implies.map((s) => s.toLowerCase()).join("\n");
        }
    }

    return out;
}

function affixTypes(it) {
    const a = Array.isArray(it?.displayItemTypeNames) ? it.displayItemTypeNames : [];
    return a.map((x) => n(x)).filter(Boolean);
}

function runewordAllTypes(rw) {
    const a = Array.isArray(rw?.displayItemTypes) ? rw.displayItemTypes : [];
    const b = Array.isArray(rw?.itemTypes) ? rw.itemTypes : [];
    return (a.length ? a : b).map((x) => n(x)).filter(Boolean);
}

function filterVisible(arr) {
    if (!Array.isArray(arr)) return [];
    return arr.filter((it) => !isDontDisplay(it));
}

function weaponTypeLabel(w) {
    const primary = n(w?.itemType?.displayName) || n(w?.displayType) || n(w?.type);
    const secondary = n(w?.secondItemType?.displayName) || n(w?.secondDisplayType) || n(w?.secondType);
    return has(secondary) ? `${primary} / ${secondary}` : primary || "weapon";
}

function weaponTypeForFilter(w) {
    return n(w?.itemType?.itemType) || n(w?.type);
}

function armorTypeLabel(a) {
    const dt = n(a?.displayType);
    const sdt = n(a?.secondDisplayType);
    const base = dt || ARMOR_TYPE_MAP[n(a?.type)] || n(a?.type) || "armor";
    const sec = has(sdt) ? sdt : "";
    return has(sec) ? `${base} / ${sec}` : base;
}

function armorTypeForFilter(a) {
    return n(a?.displayType) || ARMOR_TYPE_MAP[n(a?.type)] || n(a?.type);
}

function uniqueBase(u) {
    return u?.weaponBase ?? u?.armorBase ?? u?.jeweleryBase ?? null;
}

function jewelryGroup(type) {
    const code = n(type).toLowerCase();
    if (code === "ring" || code === "rins") return "Ring";
    if (code === "amul" || code === "amus") return "Amulet";
    return "";
}

function uniqueBaseTypeLabel(u) {
    const group = jewelryGroup(u?.jeweleryBase?.type);
    if (group) return group;

    const base = uniqueBase(u);
    return n(base?.itemType?.itemType) || n(base?.displayName) || n(base?.type);
}

function uniqueBaseTypeLabelPretty(u) {
    const base = uniqueBase(u);
    return n(base?.itemType?.displayName) || n(base?.displayName) || n(base?.displayType) || uniqueBaseTypeLabel(u);
}

function weaponDmgLines(w) {
    const out = [];
    const min = n(w?.minDamage), max = n(w?.maxDamage);
    const tmin = n(w?.twoHandedMinDamage), tmax = n(w?.twoHandedMaxDamage);
    const mmin = n(w?.minMissileDamage), mmax = n(w?.maxMissileDamage);

    if (has(min) && has(max)) out.push({k: "One-Hand Damage", v: `${min} to ${max}`});
    if (has(tmin) && has(tmax)) out.push({k: "Two-Hand Damage", v: `${tmin} to ${tmax}`});
    if (has(mmin) && has(mmax)) out.push({k: "Throw Damage", v: `${mmin} to ${mmax}`});
    return out;
}

function armorDefenseLine(a) {
    const minD = n(a?.minDefense), maxD = n(a?.maxDefense);
    if (has(minD) && has(maxD)) return `${minD} to ${maxD}`;
    if (has(minD)) return `${minD}`;
    return "";
}

function useJson(fileName, damnationMode) {
    const [state, setState] = React.useState({
        loading: true, data: [], error: null,
    });

    React.useEffect(() => {
        let cancelled = false;

        const url =
            damnationMode && ["Uniques.json", "BossDrops.json"].includes(fileName)
                ? `${import.meta.env.BASE_URL}data/damnation/${fileName}`
                : `${import.meta.env.BASE_URL}data/${fileName}`;

        setState((s) => ({...s, loading: true, error: null}));

        fetch(url, {cache: "no-store"}) // <-- prevents 304 responses
            .then(async (r) => {
                if (!r.ok) {
                    throw new Error(`HTTP ${r.status} ${r.statusText}`);
                }
                return r.json();
            })
            .then((json) => {
                if (cancelled) return;
                const arr = Array.isArray(json) ? json : [];
                setState({loading: false, data: filterVisible(arr), error: null});
            })
            .catch((e) => {
                if (cancelled) return;
                const err = e instanceof Error ? e : new Error(String(e));
                setState({loading: false, data: [], error: err});
            });

        return () => {
            cancelled = true;
        };
    }, [fileName, damnationMode]);

    return state;
}

function lineKV(k, v, extraClass = "", tooltipText = "") {
    var showTooltip = tooltipText !== null && tooltipText !== "";
    return (<div className={("line kv " + (extraClass || "")).trim()}>
        {showTooltip ? <Tip text={String(tooltipText)}><span>{k}</span></Tip> : <span>{k}</span>}
        <span>{String(v)}</span>
    </div>);
}

function getItemTypeForUnique(u) {
    if (has(u?.weaponBase)) {
        return "WEAPON";
    }

    if (has(u?.armorBase)) {
        return "ARMOR";
    }

    if (has(u?.jeweleryBase)) {
        return "JEWELERY";
    }
}

function getRequiredLevelForUnique(u, itemType) {
    if (u?.requiredLevel > 0) {
        return u?.requiredLevel;
    }

    if (itemType === "WEAPON") {
        return u?.weaponBase?.requiredLevel;
    }

    if (itemType === "ARMOR") {
        return u?.armorBase?.requiredLevel;
    }

    if (itemType === "JEWELERY") {
        return u?.jeweleryBase?.requiredLevel;
    }
}

function getRequiredStrengthForUnique(u, itemType) {
    if (itemType === "WEAPON") {
        return u?.weaponBase?.requiredStrength;
    }

    if (itemType === "ARMOR") {
        return u?.armorBase?.requiredStrength;
    }
}

function getRequiredDexterityForUnique(u) {
    return u?.weaponBase?.requiredDexterity;
}

function SearchableSelect({
                              value, onChange, options, placeholder = "Select…", style, className = "",
                          }) {
    const [open, setOpen] = React.useState(false);
    const [query, setQuery] = React.useState("");
    const wrapRef = React.useRef(null);
    const inputRef = React.useRef(null);

    const currentLabel = options.find((o) => String(o.value) === String(value))?.label || "";

    const filteredOptions = React.useMemo(() => {
        const q = query.trim().toLowerCase();
        if (!q) return options;
        return options.filter((opt) => (opt.label || "").toLowerCase().includes(q));
    }, [options, query]);

    // Close on outside click
    React.useEffect(() => {
        if (!open) return;

        function handleClick(e) {
            if (!wrapRef.current) return;
            if (!wrapRef.current.contains(e.target)) {
                setOpen(false);
            }
        }

        document.addEventListener("mousedown", handleClick);
        return () => document.removeEventListener("mousedown", handleClick);
    }, [open]);

    // Auto-focus search input when dropdown opens
    React.useEffect(() => {
        if (open && inputRef.current) {
            inputRef.current.focus();
            inputRef.current.select();
        }
    }, [open]);

    const handleSelect = (val) => {
        onChange(val);
        setOpen(false);
        setQuery("");
    };

    return (<div
        ref={wrapRef}
        className={`selSearchWrap ${className}`}
        style={style}
    >
        <button
            type="button"
            className="selTrigger"
            onClick={() => setOpen((o) => !o)}
        >
        <span className={currentLabel ? "" : "placeholder"}>
          {currentLabel || placeholder}
        </span>
            <span className="selArrow">▾</span>
        </button>

        {open && (<div className="selDropdown">
            <input
                ref={inputRef}
                className="selSearchInput"
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filter options…"
            />
            <div className="selOptions">
                {filteredOptions.length === 0 ? (
                    <div className="selOption selEmpty">No matches</div>) : (filteredOptions.map((opt) => (<div
                    key={String(opt.value) || opt.label}
                    className="selOption"
                    onClick={() => handleSelect(opt.value)}
                >
                    {opt.label}
                </div>)))}
            </div>
        </div>)}
    </div>);
}

function FiltersBar({
                        search,
                        setSearch,
                        typeValue,
                        setTypeValue,
                        tierValue,
                        setTierValue,
                        socketsValue,
                        setSocketsValue,
                        uberValue,
                        setUberValue,
                        hellforgedValue,
                        setHellforgedValue,
                        types,
                        tiers,
                        showSockets,
                        showUber,
                        bossOptions = [],
                        showHellforged,
                        typePlaceholder,
                        searchInputRef,
                        searchPlaceholder = "Search item name…",
                        showType = true,
                        showTier = true,
                        tierPlaceholder = "All tiers",
                        showAffixType = false,
                        affixTypeValue = "",
                        setAffixTypeValue = () => {
                        },
                        showRuneCount = false,
                        runeCountValue = "",
                        setRuneCountValue = () => {
                        },
                    }) {
    // Build option lists once per render
    const typeOptions = [{value: "", label: typePlaceholder}, ...types.map((t) => ({value: t, label: t})),];

    const runeCountOptions = [{value: "", label: "All counts"}, {value: "2", label: "2 runes"}, {
        value: "3",
        label: "3 runes"
    }, {value: "4", label: "4 runes"}, {value: "5", label: "5 runes"}, {value: "6", label: "6 runes"},];

    const socketsOptions = [{
        value: "",
        label: "All sockets"
    }, ...Array.from({length: 7}, (_, i) => String(i)).map((s) => ({
        value: s, label: s,
    })),];

    const tierOptions = [{value: "", label: tierPlaceholder}, ...tiers.map((t) => ({value: t, label: t})),];

    const affixTypeOptions = [{value: "", label: "All affix types"}, {
        value: "Prefix",
        label: "Prefix"
    }, {value: "Suffix", label: "Suffix"},];

    return (<div className="filtersRow">
        <div className="filtersPanel">
            <input
                ref={searchInputRef}
                type="text"
                value={search}
                className="searchBar"
                onChange={(e) => setSearch(e.target.value)}
                placeholder={searchPlaceholder}
            />


            {showType && (
                <SearchableSelect
                    value={typeValue}
                    onChange={setTypeValue}
                    options={typeOptions}
                    placeholder={typePlaceholder}
                    style={{maxWidth: 260}}
                />)}

            {showSockets && (<SearchableSelect
                value={socketsValue}
                onChange={setSocketsValue}
                options={socketsOptions}
                placeholder="All sockets"
                style={{maxWidth: 180}}
            />)}

            {showRuneCount && (<SearchableSelect
                value={runeCountValue}
                onChange={setRuneCountValue}
                options={runeCountOptions}
                placeholder="All counts"
                style={{maxWidth: 180}}
            />)}

            {/* Tier (searchable) */}
            {showTier && (<SearchableSelect
                value={tierValue}
                onChange={setTierValue}
                options={tierOptions}
                placeholder={tierPlaceholder}
                style={{maxWidth: 180}}
            />)}

            {/* Affix type (Prefix / Suffix) – affixes tab only */}
            {showAffixType && (<SearchableSelect
                value={affixTypeValue}
                onChange={setAffixTypeValue}
                options={affixTypeOptions}
                placeholder="All affix types"
                style={{maxWidth: 200}}
            />)}

            {/* Uber boss toggle (unchanged) */}
            {showUber && <SearchableSelect value={uberValue} onChange={setUberValue}
                options={[
                    {value: "", label: "All sources"},
                    {value: "all", label: "All boss drops"},
                    ...Array.from(new Set(bossOptions.map(d => d.version)), value => ({value, label: value})),
                    ...Array.from(new Set(bossOptions.map(d => d.boss)), value => ({value, label: value}))
                ]}/>}

            {showHellforged && (<label className="toggleWrap">
                <span className="toggleLabel">Hellforged</span>
                <div className="toggle">
                    <input
                        type="checkbox"
                        checked={!!hellforgedValue}
                        onChange={(e) => setHellforgedValue(e.target.checked ? "yes" : "")}
                    />
                    <span className="toggleSlider"/>
                </div>
            </label>)}

        </div>
    </div>);
}

function InfoPanel({title, markdownText, isOpen, onToggle, onLink}) {
    if (!markdownText) return null;

    return (<div className="infoPanel">
        <div className="infoHeader">
            <div className="infoTitle">{title}</div>

            <button type="button" className="infoToggle" onClick={onToggle}>
                {isOpen ? "Hide" : "Show"}
            </button>
        </div>

        {isOpen ? (<div className="infoBody">
            <Markdown text={markdownText} onLink={onLink}/>
        </div>) : null}
    </div>);
}

function renderTabTitle(tab) {
    const value = TABS[tab];

    if (value && typeof value === "object") {
        return (
            <>
                {value.title}
                {value.badge && <span className="tabBadge">{value.badge}</span>}
            </>
        );
    }

    return value;
}

function CopyItemLink({url}) {
    const [copied, setCopied] = useState("");
    useEffect(() => {
        if (!copied) return;
        const timer = setTimeout(() => setCopied(""), 1800);
        return () => clearTimeout(timer);
    }, [copied]);

    async function copy() {
        const link = new URL(url, window.location.href).href;
        try {
            await navigator.clipboard.writeText(link);
            setCopied(url);
        } catch {
            window.prompt("Copy item link", link);
        }
    }

    const done = copied === url;
    const label = done ? "Link copied" : "Copy item link";
    return <button type="button" className="copyItemLink" onClick={copy}
                   aria-label={label} title={label} aria-live="polite">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
             strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            {done ? <path d="m4 12 5 5L20 6"/> :
                <path d="M10 14a5 5 0 0 0 7 0l4-4a5 5 0 0 0-7-7l-2 2M14 10a5 5 0 0 0-7 0l-4 4a5 5 0 0 0 7 7l2-2"/>}
        </svg>
    </button>;
}

function ListPanel({title, countLabel, items, activeIndex, selectItem, itemUrl, subLabel, tinyLabel, tab}) {

    const activeRowRef = React.useRef(null);

    React.useEffect(() => {
        activeRowRef.current?.scrollIntoView({block: "nearest"});
    }, [activeIndex, tab, items.length]);

    return (<div className="listPanel">
        <div className="listHeader">
            <div className="title">{title}</div>
            <div className="count">{countLabel}</div>
        </div>

        <div className="list">
            {activeIndex < 0 && <div className="emptyState">Linked item unavailable in this list.</div>}
            {items.length === 0 ? (
                <div className="emptyState">No items match your filters.</div>) : (items.map((it, i) => {
                const iconUrl = getItemIconUrl(tab, it);

                return (<a
                    key={`${i}::${n(it?.code)}::${n(it?.displayName) || n(it?.name)}`}
                    ref={i === activeIndex ? activeRowRef : null}
                    className={"row" + (i === activeIndex ? " active" : "")}
                    href={itemUrl(it)}
                    aria-current={i === activeIndex ? "true" : undefined}
                    onClick={event => followLink(event, () => selectItem(it))}
                >
                    <div className="ico">
                        {iconUrl ? (<img src={iconUrl} className="icon" alt=""/>) : null}
                    </div>
                    <div className="meta">
                        <div className={tab === "uniques" ? "uniqueName" : tab === "sets" ? "setName" : "name"}>
                            {n(it?.displayName) || n(it?.name) || "Unknown"}
                        </div>
                        {tab === "uniques" && <UniqueVariant item={it}/>}
                        <div className="sub">{subLabel(it)}</div>
                        <div className="tiny">{tinyLabel(it)}</div>
                    </div>
                </a>);
            }))}
        </div>
    </div>);
}


function TooltipShell({children}) {
    return (<div className="tooltipShell">
        <div className="tooltip">{children}</div>
    </div>);
}

function TierLinks({entries, tierLink}) {
    const usable = entries.filter((e) => has(e.name) && has(e.code));
    if (!usable.length) return null;

    return (<>
        {usable.map((e) => (<div key={e.tierLabel + "|" + e.code} className="line kv">
            <span>{e.tierLabel} Tier Item:</span>
            <span>
            <a
                className="d2link"
                {...tierLink(e.code)}
            >
              {e.name}
            </a>
          </span>
        </div>))}
    </>);
}

function bossChance(chance) {
    if (chance == null) return <span className="bossMissing" aria-label="Unavailable">&mdash;</span>;
    if (chance > 0 && chance < 0.005) return "<0.01%";
    return Number(chance.toFixed(2)) + "%";
}

const UNIQUE_VARIANT_LABELS = {
    "Screams Single Off": "Offensive Variant",
    "Screams Single Def": "Defensive Variant",
    "Screams Double": "Offensive and Defensive Variant",
};

function UniqueVariant({item}) {
    const label = UNIQUE_VARIANT_LABELS[item.index];
    return label ? <div className="uniqueVariant">{label}</div> : null;
}

function BossDropsPanel({dataset, uniques, cards, rewardLink, selected, setSelected}) {
    if (dataset.loading) return <div className="affixPanel">Loading boss drops...</div>;
    if (dataset.error) return <div className="affixPanel">{dataset.error.message}</div>;

    const bosses = new Map();
    const uniqueByIndex = new Map(uniques.map(u => [u.index, u]));
    const cardCodes = new Set(cards.map(c => c.code));
    for (const drop of dataset.data) {
        if (!bosses.has(drop.boss)) bosses.set(drop.boss, new Map());
        const rewards = bosses.get(drop.boss);
        const key = drop.secretId ?? drop.item;
        if (!rewards.has(key)) rewards.set(key, {...drop, rates: {}});
        rewards.get(key).rates[drop.version] = drop.chance;
    }

    return <div className="affixPanel bossPanel">
        <div className="bossToolbar">
            <SearchableSelect value={selected} onChange={setSelected} style={{maxWidth: 260}}
                options={[{value: "", label: "All bosses"}, ...Array.from(bosses.keys(), value => ({value, label: value}))]}/>
            <span>Secret Items shows the number of distinct rewards available per difficulty. A dash means unavailable.</span>
        </div>
        {Array.from(bosses, ([boss, rewards]) => {
            if (selected && selected !== boss) return null;
            const allRows = Array.from(rewards.values());
            const versions = allRows.every(row => row.version === "Event") ? ["Event"] : ["Normal", "Uber Pinnacle"];
            const rows = allRows.filter(row => row.secretId == null);
            const secrets = allRows.filter(row => row.secretId != null);
            return <table key={boss} className="affixTable bossTable">
                <caption>{boss}</caption>
                <thead><tr><th>Reward</th>{versions.map(v => <th key={v}>{v}</th>)}</tr></thead>
                <tbody>{rows.map(({item, displayName, rates}) => {
                    const unique = uniqueByIndex.get(item);
                    const target = unique ? "uniques" : cardCodes.has(item) ? "fatecards" : null;
                    const icon = target ? getItemIconUrl(target, unique) : item === "cwss" ? ShardIcon : null;
                    const variant = rows.some(r => r.item !== item && r.displayName === displayName);
                    const qualifier = UNIQUE_VARIANT_LABELS[item] ??
                        (item.startsWith(displayName + " ") ? item.slice(displayName.length + 1) : item);
                    const label = <>
                        {icon && <img className="icon" src={icon} alt=""/>}
                        <span>{displayName}{variant && <small> ({qualifier})</small>}
                            {target === "fatecards" && <small> Fate Card</small>}
                        </span>
                    </>;
                    return <tr key={item}>
                        <td>{target
                            ? <a className="bossReward" {...rewardLink(target, item)}>{label}</a>
                            : <span className="bossMaterial">{label}</span>}
                        </td>
                        {versions.map(v => <td key={v}>{bossChance(rates[v])}</td>)}
                    </tr>;
                })}
                {secrets.length > 0 && <tr>
                    <td>
                        <span className="bossMaterial">
                            <img className="icon" src={QuestionIcon} alt=""/>
                            Secret Items
                        </span>
                    </td>
                    {versions.map(v => <td key={v}>
                        {secrets.filter(row => Object.hasOwn(row.rates, v)).length || bossChance(null)}
                    </td>)}
                </tr>}
                </tbody>
            </table>;
        })}
    </div>;
}

function SetItemsPanel({items, setItemLink}) {
    if (!items.length) return null;

    return (<>
        <div className="hr"/>
        <div className="uniqueHeader">Set Items</div>
        {items.map(piece => (
            <div className="line goToLink" key={piece.index}>
                <a className="d2link" title={piece.set} {...setItemLink(piece)}>
                    {piece.index}
                </a>
            </div>
        ))}
    </>);
}

function UniquesPanel({uniques, uniqueLink}) {
    const list = Array.isArray(uniques) ? uniques : [];
    if (!list.length) return null;

    return (<>
        <div className="hr"/>
        <div className="uniqueHeader">Uniques</div>

        {list.map((u, idx) => {
            const name = n(u?.uniqueName);
            const code = n(u?.uniqueCode);
            if (!name) return null;

            return (<div key={`${idx}::${name}::${code}`} className="line goToLink">
                {code ? (<a
                    className="d2link"
                    {...uniqueLink(code, name)}
                    title={`Go to unique: ${code}`}
                >
                    {name}
                </a>) : (<span className="d2linkText">{name}</span>)}
            </div>);
        })}
    </>);
}

function SacredTooltip({copyLink, s, onLink}) {
    if (!s) return <div className="emptyState">Select an item.</div>;

    const title = n(s?.displayName) || "Sacred";
    const types = sacredTypes(s);
    const ing = sacredIngredients(s);

    const map = s?.propertiesByItemType && typeof s.propertiesByItemType === "object" ? s.propertiesByItemType : {};

    return (<>
        <div className="tipTitle"><span>{title}</span>{copyLink}</div>

        {types.length ? (<div className="tipSubtitle">
            <span className="dim"></span>
            {types.join(" / ")}
        </div>) : null}

        <div className="hr"/>

        {ing.length ? (<div className="line runesDisplay">
            <Tip text={String(TOOLTIPS_TEXT_MAP["sacred"])}>
                {ing.join(" · ")}
            </Tip>
        </div>) : (<div className="line dim">No runes listed.</div>)}

        <div className="hr"/>

        <ModifiersByItemType map={map} onLink={onLink}/>
    </>);
}

function EssenceTooltip({essence, copyLink, typeValue, onLink}) {
    if (!essence) return <div className="emptyState">Select an essence.</div>;
    return (<>
        <div className="tipTitle"><span>{essence.displayName}</span>{copyLink}</div>
        <div className="hr"/>
        <ModifiersByItemType map={essence.propertiesByItemType} preferredType={typeValue} onLink={onLink}/>
    </>);
}

function ModifiersByItemType({map, preferredType, onLink}) {
    const typeKeys = Object.keys(map);
    if (preferredType && Object.hasOwn(map, preferredType)) {
        typeKeys.unshift(...typeKeys.splice(typeKeys.indexOf(preferredType), 1));
    }
    return (<>
        <div className="sacredModsHeader">Mods by item type</div>
        {typeKeys.length ? (typeKeys.map((k) => {
            const arr = Array.isArray(map[k]) ? map[k] : [];
            if (!arr.length) return null;

            return (<div key={k} style={{marginBottom: 10}}>
                <div className="sacredModsItemType">{k}</div>
                {arr.flatMap((p, i) => {
                    const raw = String(p ?? "");
                    const normalized = raw.replace(/\\n/g, "\n");
                    const lines = normalized
                        .split("\n")
                        .map((l) => l.trim())
                        .filter(Boolean);

                    return lines.map((line, j) => (<div
                        key={`${k}-${i}-${j}`}
                        className="runeModLine"
                    >
                        {renderInlineMarkdown(line, onLink)}
                    </div>));
                })}
            </div>);
        })) : (<div className="line dim">No modifiers listed.</div>)}
    </>);
}

function CurseEffectCalculator() {
    const [baseValue, setBaseValue] = React.useState("");
    const [bonusValue, setBonusValue] = React.useState("");

    const num = (v) => {
        const x = Number(String(v).replace(",", "."));
        return Number.isFinite(x) ? x : 0;
    };

    const result = React.useMemo(() => {
        const base = num(baseValue);
        const bonus = num(bonusValue);

        const raw = base * (100 + ((bonus * 70) / (bonus + 22))) / 100;

        return Number.isFinite(raw) ? Math.floor(raw) : 0;
    }, [baseValue, bonusValue]);

    const fmt = (x) => {
        const r = Math.round(x * 100) / 100;
        return String(r);
    };

    const reset = () => {
        setBaseValue("");
        setBonusValue("");
    };

    return (<div className="infoPanel">
        <div className="infoHeader">
            <div className="infoTitle">Curse Effect Calculator</div>

            <div className="filtersResetPanel">
                <button
                    type="button"
                    className="btn secondary"
                    onClick={reset}
                >
                    Reset
                </button>
            </div>
        </div>

        <div className="meta">
            Calculates final curse effect with diminishing returns.
        </div>

        <div className="hr"/>

        <div className="calcGrid">

            <div className="calcRow">
                <div className="calcLabel">Base value</div>
                <input
                    className="calcInput"
                    type="number"
                    value={baseValue}
                    onChange={(e) => setBaseValue(e.target.value)}
                    placeholder="e.g. 100"
                />
            </div>

            <div className="calcRow">
                <div className="calcLabel">Curse effect bonus</div>
                <input
                    className="calcInput"
                    type="number"
                    value={bonusValue}
                    onChange={(e) => setBonusValue(e.target.value)}
                    placeholder="e.g. 50"
                />
            </div>

            <div className="calcOut">
                <div className="calcOutLabel">Final effect</div>
                <div className="calcOutValue">{fmt(result)}</div>
            </div>

            <div className="calcFormula dim">
                X = base × (100 + (bonus × 70)/(bonus + 22)) / 100
            </div>

        </div>
    </div>);
}

function DropCalculatorPanel({initialQuery, damnationMode, visibleUniques}) {
    const [dropMode, setDropMode] = React.useState("unique");
    const [query, setQuery] = React.useState("");
    const [rows, setRows] = React.useState([]);
    const [page, setPage] = React.useState(1);
    const [loading, setLoading] = React.useState(false);
    const [error, setError] = React.useState("");
    const [difficulty, setDifficulty] = React.useState("");
    const [players, setPlayers] = React.useState("1");
    const [mf, setMf] = React.useState("");

    useEffect(() => {
        setDropMode("unique");
        setDifficulty(initialQuery ? "H" : "");
        setQuery(initialQuery);
    }, [initialQuery]);

    React.useEffect(() => {
        const id = window.setTimeout(() => {
            calculateAll();
        }, 300);

        return () => window.clearTimeout(id);
    }, [dropMode, query, difficulty, players, mf, damnationMode, visibleUniques]);

    const n = (v) => (v === null || v === undefined ? "" : String(v).trim());
    const num = (v) => {
        const x = Number(String(v ?? "").replace(",", "."));
        return Number.isFinite(x) ? x : 0;
    };

    async function loadTxt(fileName) {
        const modeFolder = damnationMode ? "damnation" : "standard";

        const url = `${import.meta.env.BASE_URL}data/${modeFolder}/${fileName}`;
        const res = await fetch(url, {cache: "no-store"});

        if (!res.ok) {
            throw new Error(`${fileName}: HTTP ${res.status}`);
        }

        return res.text();
    }

    function parseTxt(text) {
        const lines = text.replace(/\r\n/g, "\n").split("\n").filter((l) => l.trim() !== "");
        const headers = lines[0].split("\t").map((h) => h.trim());

        return lines.slice(1).map((line) => {
            const cols = line.split("\t");
            const row = {};
            headers.forEach((h, i) => {
                row[h] = cols[i] ?? "";
            });
            return row;
        });
    }

    function byLower(rows, column, value) {
        const needle = n(value).toLowerCase();
        return rows.find((r) => n(r[column]).toLowerCase() === needle);
    }

    function applyPicks(probability, picks) {
        if (picks === 1) return probability;

        const cappedPicks = picks > 6 ? 6 : picks;
        return 1 - Math.pow(1 - probability, cappedPicks);
    }

    function getRootTc(tcRows, tcName, monsterLevel) {
        const start = byLower(tcRows, "Treasure Class", tcName);
        if (!start) return tcName;

        const group = n(start.group);
        if (!group) return tcName;

        const candidates = tcRows
            .filter((r) => n(r.group) === group)
            .filter((r) => num(r.level) <= monsterLevel)
            .sort((a, b) => num(b.level) - num(a.level));

        return n(candidates[0]?.["Treasure Class"] || tcName);
    }

    function buildTypeRarityMap(itemTypes) {
        const map = new Map();

        for (const r of itemTypes) {
            const code = n(r.Code || r.code);
            if (!code) continue;

            const rarity = num(r.Rarity || r.rarity);
            map.set(code, rarity > 0 ? rarity : 1);
        }

        return map;
    }

    function isBowLike(w) {
        const type = n(w.type).toLowerCase();
        const type2 = n(w.type2).toLowerCase();

        return (
            type.includes("bow") ||
            type2.includes("bow") ||
            type.includes("xbow") ||
            type2.includes("xbow") ||
            type.includes("crossbow") ||
            type2.includes("crossbow")
        );
    }

    function buildAutoTcs(weapons, armors, itemTypes) {
        const buckets = new Map();
        const typeRarity = buildTypeRarityMap(itemTypes);

        function add(bucket, code, weight) {
            if (!buckets.has(bucket)) buckets.set(bucket, []);
            buckets.get(bucket).push({code, weight});
        }

        function itemWeight(row) {
            const type = n(row.type);
            const fromType = typeRarity.get(type);

            if (fromType > 0) return fromType;

            const fromItem = num(row.rarity);
            return fromItem > 0 ? fromItem : 1;
        }

        function addRows(rows, prefixes) {
            for (const r of rows) {
                if (n(r.spawnable) !== "1") continue;

                const code = n(r.code);
                if (!code) continue;

                const level = num(r.level);
                if (level <= 0) continue;

                const bucketLevel = Math.ceil(level / 3) * 3;
                const weight = itemWeight(r);

                for (const prefix of prefixes) {
                    add(`${prefix}${bucketLevel}`, code, weight);
                }
            }
        }

        addRows(weapons, ["weap"]);
        addRows(weapons.filter((w) => !isBowLike(w)), ["mele"]);
        addRows(weapons.filter((w) => isBowLike(w)), ["bow"]);
        addRows(armors, ["armo"]);

        return buckets;
    }

    function isExpansionItem(baseItem) {
        const v = n(baseItem.version);
        return v === "1" || v === "100";
    }

    function isExceptionalOrElite(baseItem, exceptionalOrEliteCodes) {
        const code = n(baseItem.code);

        if (exceptionalOrEliteCodes?.has(code)) {
            return true;
        }

        const norm = n(baseItem.normcode);
        const uber = n(baseItem.ubercode);
        const ultra = n(baseItem.ultracode);

        return (
            (norm && code !== norm) ||
            (uber && code === uber) ||
            (ultra && code === ultra)
        );
    }

    function getItemRatioRow(itemRatioRows, baseItem, exceptionalOrEliteCodes) {
        const version = "1";
        const uber = isExceptionalOrElite(baseItem, exceptionalOrEliteCodes) ? "1" : "0";

        return itemRatioRows.find((r) =>
            n(r.Version) === version &&
            n(r.Uber) === uber &&
            n(r["Class Specific"]) === "0"
        ) || itemRatioRows[0];
    }

    function adjustedNoDrop(noDrop, itemProbTotal, playersValue, partyValue) {
        const players = Math.max(1, Math.min(8, Math.floor(num(playersValue) || 1)));
        const party = Math.max(1, Math.min(8, Math.floor(num(partyValue) || 1)));

        if (noDrop <= 0 || itemProbTotal <= 0) return 0;
        if (players <= 1 && party <= 1) return noDrop;

        const exponent = Math.floor(
            1 + ((players - 1) / 2) + ((party - 1) / 2)
        );

        const base = noDrop / (noDrop + itemProbTotal);
        const powered = Math.pow(base, exponent);

        return Math.floor(itemProbTotal * powered / (1 - powered));
    }

    function tcEntries(tc) {
        const out = [];

        for (let i = 1; i <= 10; i++) {
            const item = n(tc[`Item${i}`]);
            const prob = num(tc[`Prob${i}`]);

            if (item && prob > 0) {
                out.push({item, prob});
            }
        }

        return out;
    }

    function probabilityForPicks(p, picks) {
        if (picks <= 1) return p;
        const capped = Math.min(6, picks);
        return 1 - Math.pow(1 - p, capped);
    }

    function mergeRatios(a, b) {
        return {
            unique: Math.max(a?.unique || 0, b?.unique || 0),
            set: Math.max(a?.set || 0, b?.set || 0),
            rare: Math.max(a?.rare || 0, b?.rare || 0),
            magic: Math.max(a?.magic || 0, b?.magic || 0),
        };
    }

    function tcQualityRatios(tc) {
        return {
            unique: num(tc.Unique),
            set: num(tc.Set),
            rare: num(tc.Rare),
            magic: num(tc.Magic),
        };
    }

    function qualityOccurrenceChance(items, targetItem, code, monsterLevel) {
        const eligible = items.filter((u) =>
            rowItemCode(u) === code &&
            num(u.lvl) <= monsterLevel &&
            (n(u.enabled) === "" || n(u.enabled) === "1")
        );

        if (!eligible.length) return 0;

        const total = eligible.reduce((sum, u) => sum + Math.max(1, num(u.rarity) || 1), 0);
        const own = Math.max(1, num(targetItem.rarity) || 1);

        return own / total;
    }

    function qualityChance(itemRatioRows, baseItem, targetItem, exceptionalOrEliteCodes, monsterLevel, mfValue, tcBonus, qualityName) {
        const ratio = getItemRatioRow(itemRatioRows, baseItem, exceptionalOrEliteCodes);

        const q =
            qualityName === "set"
                ? "Set"
                : qualityName === "rare"
                    ? "Rare"
                    : qualityName === "magic"
                        ? "Magic"
                        : "Unique";

        const base = num(ratio[q]);
        const divisor = Math.max(1, num(ratio[`${q}Divisor`]));
        const min = num(ratio[`${q}Min`]);
        const qlvl = num(baseItem.level);

        let chance = base - Math.floor((monsterLevel - qlvl) / divisor);
        chance *= 128;

        let mfCap = 0;
        if (qualityName === "unique") mfCap = 250;
        if (qualityName === "set") mfCap = 500;
        if (qualityName === "rare") mfCap = 600;

        if (mfCap > 0) {
            const rawMf = Math.max(0, num(mfValue));
            const effectiveMf = rawMf <= 10
                ? rawMf
                : Math.floor((rawMf * mfCap) / (rawMf + mfCap));

            chance = Math.floor((chance * 100) / (100 + effectiveMf));
        }

        if (chance < min) {
            chance = min;
        }

        const bonus = Math.max(0, Math.min(1024, num(tcBonus)));
        if (bonus > 0) {
            chance = chance - Math.floor((chance * bonus) / 1024);
        }

        return chance <= 0 ? 1 : 128 / chance;
    }

    function rowItemCode(row) {
        return n(row.code) || n(row.item);
    }

    function makeAccumulator() {
        return {
            groups: [new Map()]
        };
    }

    function accumulatorCurrent(acc) {
        return acc.groups[acc.groups.length - 1];
    }

    function forkAccumulator(acc) {
        const current = accumulatorCurrent(acc);
        if (current.size > 0) {
            acc.groups.push(new Map());
        }
    }

    function accumulateOutcome(acc, probability, ratios, picks) {
        const current = accumulatorCurrent(acc);
        const key = `${picks}|${ratios.unique}|${ratios.set}|${ratios.rare}|${ratios.magic}`;

        const old = current.get(key);

        if (old) {
            old.probability += probability;
            old.ratios = mergeRatios(old.ratios, ratios);
        } else {
            current.set(key, {
                probability,
                ratios,
                picks
            });
        }
    }

    function collectPaths(
        ctx,
        outcomeName,
        selectionNumerator,
        selectionDenominator,
        parentPicks,
        pathProbability,
        ratiosAccumulator,
        acc,
        accumulatedPicks,
        visited = new Set()
    ) {
        const name = n(outcomeName);
        if (!name) return;

        const tc = byLower(ctx.treasure, "Treasure Class", name);
        const autoRows = ctx.autoTcs.get(name);

        const isRegularTc = !!tc;
        const isAutoTc = !!autoRows;
        const isTargetBase = name === ctx.targetCode;

        const configuredPicks = isRegularTc ? Math.trunc(num(tc.Picks) || 1) : 1;
        const parentPicksNegative = parentPicks < 0;

        const adjustedPicks = configuredPicks < 0
            ? accumulatedPicks
            : configuredPicks;

        const updatedAccumulatedPicks = parentPicksNegative
            ? selectionNumerator * accumulatedPicks * adjustedPicks
            : accumulatedPicks * adjustedPicks;

        const selectionProbability = parentPicksNegative
            ? pathProbability
            : pathProbability * (selectionNumerator / selectionDenominator);

        if (parentPicksNegative) {
            forkAccumulator(acc);
        }

        const nextRatios = isRegularTc
            ? mergeRatios(ratiosAccumulator, tcQualityRatios(tc))
            : ratiosAccumulator;

        if (isTargetBase) {
            accumulateOutcome(acc, selectionProbability, nextRatios, updatedAccumulatedPicks);
            return;
        }

        if (isAutoTc) {
            const total = autoRows.reduce((sum, r) => sum + r.weight, 0);
            if (total <= 0) return;

            for (const r of autoRows) {
                if (r.code !== ctx.targetCode) continue;

                collectPaths(
                    ctx,
                    r.code,
                    r.weight,
                    total,
                    configuredPicks,
                    selectionProbability,
                    nextRatios,
                    acc,
                    updatedAccumulatedPicks,
                    visited
                );
            }

            return;
        }

        if (!isRegularTc) return;

        if (visited.has(name)) return;
        const nextVisited = new Set(visited);
        nextVisited.add(name);

        const entries = tcEntries(tc);
        if (!entries.length) return;

        const probabilityDenominator = entries.reduce((sum, e) => sum + e.prob, 0);
        const noDrop = adjustedNoDrop(num(tc.NoDrop), probabilityDenominator, ctx.players, ctx.party);
        const denominatorWithNoDrop = probabilityDenominator + noDrop;

        for (const e of entries) {
            collectPaths(
                ctx,
                e.item,
                e.prob,
                denominatorWithNoDrop,
                configuredPicks,
                selectionProbability,
                nextRatios,
                acc,
                updatedAccumulatedPicks,
                nextVisited
            );
        }
    }

    function finalQualityFactor(ctx, ratios) {
        if (ctx.dropMode === "misc") {
            return 1;
        }

        const sourceItems = ctx.dropMode === "set" ? ctx.setItems : ctx.uniqueItems;

        const occurrence = qualityOccurrenceChance(
            sourceItems,
            ctx.targetItem,
            ctx.targetCode,
            ctx.monsterLevel
        );

        if (occurrence <= 0) return 0;

        if (ctx.dropMode === "unique") {
            return qualityChance(
                ctx.itemRatio,
                ctx.baseItem,
                ctx.targetItem,
                ctx.exceptionalOrEliteCodes,
                ctx.monsterLevel,
                ctx.mf,
                ratios.unique,
                "unique"
            ) * occurrence;
        }

        if (ctx.dropMode === "set") {
            const uniqueRoll = qualityChance(
                ctx.itemRatio,
                ctx.baseItem,
                ctx.targetItem,
                ctx.exceptionalOrEliteCodes,
                ctx.monsterLevel,
                ctx.mf,
                ratios.unique,
                "unique"
            );

            const setRoll = qualityChance(
                ctx.itemRatio,
                ctx.baseItem,
                ctx.targetItem,
                ctx.exceptionalOrEliteCodes,
                ctx.monsterLevel,
                ctx.mf,
                ratios.set,
                "set"
            );

            return (1 - uniqueRoll) * setRoll * occurrence;
        }

        return 0;
    }

    function calculateDropChanceFromRoot(ctx, rootTc) {
        const acc = makeAccumulator();

        collectPaths(
            ctx,
            rootTc,
            1,
            1,
            1,
            1,
            {unique: 0, set: 0, rare: 0, magic: 0},
            acc,
            1
        );

        let none = 1;

        for (const group of acc.groups) {
            for (const outcome of group.values()) {
                const factor = finalQualityFactor(ctx, outcome.ratios);
                if (factor <= 0) continue;

                const perPick = outcome.probability * factor;
                const chance = probabilityForPicks(perPick, outcome.picks);

                none *= (1 - chance);
            }
        }

        return 1 - none;
    }

    function monsterLevelName(levels, monsterId) {
        const id = n(monsterId);

        const row = levels.find((lvl) =>
            Array.from({length: 10}, (_, i) => n(lvl[`mon${i + 1}`]))
                .includes(id)
        );

        return n(row?.LevelName);
    }

    async function calculateAll() {
        const q = n(query).toLowerCase();

        if (!q) {
            setRows([]);
            setError("");
            return;
        }

        setLoading(true);
        setError("");

        try {
            const [
                monStatsTxt,
                treasureTxt,
                weaponsTxt,
                armorTxt,
                miscTxt,
                uniqueItemsTxt,
                setItemsTxt,
                itemRatioTxt,
                itemTypesTxt,
                levelsTxt,
            ] = await Promise.all([
                loadTxt("MonStats.txt"),
                loadTxt("TreasureClassEx.txt"),
                loadTxt("Weapons.txt"),
                loadTxt("Armor.txt"),
                loadTxt("Misc.txt"),
                loadTxt("UniqueItems.txt"),
                loadTxt("SetItems.txt"),
                loadTxt("ItemRatio.txt"),
                loadTxt("ItemTypes.txt"),
                loadTxt("Levels.txt"),
            ]);

            const monStats = parseTxt(monStatsTxt);
            const treasure = parseTxt(treasureTxt);
            const weapons = parseTxt(weaponsTxt);
            const armors = parseTxt(armorTxt);
            const misc = parseTxt(miscTxt);
            const uniqueItems = parseTxt(uniqueItemsTxt);
            const setItems = parseTxt(setItemsTxt);
            const itemRatio = parseTxt(itemRatioTxt);
            const itemTypes = parseTxt(itemTypesTxt);
            const levels = parseTxt(levelsTxt);

            const autoTcs = buildAutoTcs(weapons, armors, itemTypes);
            const baseItems = [...weapons, ...armors, ...misc];

            const exceptionalOrEliteCodes = new Set();

            for (const item of baseItems) {
                const uber = n(item.ubercode);
                const ultra = n(item.ultracode);

                if (uber) exceptionalOrEliteCodes.add(uber);
                if (ultra) exceptionalOrEliteCodes.add(ultra);
            }

            let targetItem = null;
            let targetCode = "";

            if (dropMode === "unique") {
                // Older calculator tables lack the secret flag. Only target published uniques,
                // but keep all rows in the occurrence calculation.
                const published = new Set(visibleUniques.map(u => u.index));
                const candidates = uniqueItems.filter(u => n(u.secret) !== "1" && published.has(u.index));
                targetItem =
                    candidates.find((u) => n(u.index).toLowerCase() === q) ||
                    candidates.find((u) => n(u.index).toLowerCase().includes(q));

                if (!targetItem) throw new Error(`Unique item not found: ${query}`);

                targetCode = n(targetItem.code);
            }

            if (dropMode === "set") {
                targetItem =
                    setItems.find((u) => n(u.index).toLowerCase() === q) ||
                    setItems.find((u) => n(u.index).toLowerCase().includes(q));

                if (!targetItem) throw new Error(`Set item not found: ${query}`);

                targetCode = rowItemCode(targetItem);
            }

            if (dropMode === "misc") {
                const miscItem = misc.find((m) => n(m.code).toLowerCase() === q);

                if (!miscItem) throw new Error(`Misc code not found: ${query}`);

                targetItem = miscItem;
                targetCode = n(miscItem.code);
            }

            const baseItem = baseItems.find((i) => n(i.code) === targetCode);

            if (!baseItem) {
                throw new Error(`Base item not found for code: ${targetCode}`);
            }

            if (targetItem && n(targetItem.index).toLowerCase().includes("aldur")) {
                console.log("BASE DEBUG", {
                    target: n(targetItem.index),
                    targetCode,

                    baseCode: n(baseItem.code),
                    baseName: n(baseItem.name),

                    // these are critical
                    baseLevel: n(baseItem.level),
                    baseType: n(baseItem.type),
                    baseRarity: n(baseItem.rarity),

                    normcode: n(baseItem.normcode),
                    ubercode: n(baseItem.ubercode),
                    ultracode: n(baseItem.ultracode),

                    isExceptionalElite: isExceptionalOrElite(
                        baseItem,
                        exceptionalOrEliteCodes
                    ),

                    itemRatioRow: getItemRatioRow(
                        itemRatio,
                        baseItem,
                        exceptionalOrEliteCodes
                    ),
                });
            }

            const out = [];

            for (const mon of monStats) {
                const monsterId = n(mon.Id);
                if (!monsterId) continue;

                const tcColumn =
                    difficulty === "H"
                        ? "TreasureClass1(H)"
                        : difficulty === "N"
                            ? "TreasureClass1(N)"
                            : "TreasureClass1";

                const tcName = n(mon[tcColumn]);
                if (!tcName) continue;

                const monsterLevel =
                    difficulty === "H"
                        ? num(mon["Level(H)"])
                        : difficulty === "N"
                            ? num(mon["Level(N)"])
                            : num(mon.Level);
                if (monsterLevel <= 0) continue;

                if (dropMode !== "misc" && monsterLevel < num(targetItem.lvl)) {
                    continue;
                }

                const rootTc = getRootTc(treasure, tcName, monsterLevel);

                const ctx = {
                    treasure,
                    autoTcs,
                    itemRatio,
                    uniqueItems,
                    setItems,
                    targetItem,
                    targetCode,
                    baseItem,
                    monsterLevel,
                    mf,
                    players,
                    party: players,
                    dropMode,
                    exceptionalOrEliteCodes,
                };

                const chance = calculateDropChanceFromRoot(ctx, rootTc);
                const levelName = monsterLevelName(levels, monsterId);

                if (chance > 0) {
                    out.push({
                        monsterId,
                        monsterName: n(mon.NameStr) || monsterId,
                        levelName,
                        treasureClass: rootTc,
                        chance,
                        oneIn: Math.round(1 / chance),
                        percent: chance * 100,
                    });
                }
            }

            out.sort((a, b) => b.chance - a.chance);

            setRows(out);
            setPage(1);
        } catch (e) {
            setRows([]);
            setError(e instanceof Error ? e.message : String(e));
        } finally {
            setLoading(false);
        }
    }

    const PAGE_SIZE = 50;
    const totalPages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
    const safePage = Math.min(page, totalPages);
    const pageRows = rows.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

    return (
        <>
            <div className="filtersStack">
                <div className="filtersRow">
                    <div className="filtersPanel">
                        <div style={{display: "flex", gap: 12, width: "100%"}}>
                            <SearchableSelect
                                value={dropMode}
                                onChange={setDropMode}
                                options={[
                                    {value: "unique", label: "Unique Item"},
                                    {value: "set", label: "Set Item"},
                                    {value: "misc", label: "Misc item by name"},
                                ]}
                                style={{flex: "0 0 260px"}}
                            />

                            <SearchableSelect
                                value={difficulty}
                                onChange={setDifficulty}
                                options={[
                                    {value: "", label: "Normal"},
                                    {value: "N", label: "Nightmare"},
                                    {value: "H", label: "Hell"},
                                ]}
                                style={{flex: "0 0 220px"}}
                            />

                            <SearchableSelect
                                value={players}
                                onChange={setPlayers}
                                options={Array.from({length: 8}, (_, i) => ({
                                    value: String(i + 1),
                                    label: `Players ${i + 1}`,
                                }))}
                                style={{flex: "0 0 180px"}}
                            />

                            <input
                                type="text"
                                inputMode="numeric"
                                className="searchBar"
                                value={mf}
                                onChange={(e) => {
                                    const value = e.target.value.replace(/\D/g, "");
                                    setMf(value);
                                }}
                                placeholder="Magic Find"
                                style={{
                                    flex: "0 0 160px",
                                    maxWidth: 160,
                                    height: 31
                                }}
                            />
                        </div>

                        <input
                            type="text"
                            className="searchBar"
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            placeholder={dropMode === "misc" ? "Enter misc code..." : "Enter item name..."}
                        />
                    </div>
                </div>
            </div>

            <div className="affixPanel">
                <div className="affixTableWrapper">
                    <div className="affixPager">
                        <div>
                            <div className="helpTitle">Drop calculator</div>
                            <div>
                                Showing {rows.length ? (safePage - 1) * PAGE_SIZE + 1 : 0}
                                -{Math.min(safePage * PAGE_SIZE, rows.length)} of {rows.length}
                            </div>
                        </div>

                        <div className="affixPagerRight">
                            <button
                                type="button"
                                className="btn affixPagerBtn"
                                disabled={safePage <= 1}
                                onClick={() => setPage((p) => Math.max(1, p - 1))}
                            >
                                ‹ Prev
                            </button>

                            <span className="affixPagerInfo">
                    Page {safePage} / {totalPages}
                </span>

                            <button
                                type="button"
                                className="btn affixPagerBtn"
                                disabled={safePage >= totalPages}
                                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                            >
                                Next ›
                            </button>
                        </div>
                    </div>

                    <div className="affixTableScroll">
                        <table className="affixTable">
                            <thead>
                            <tr>
                                <th>Monster</th>
                                <th>Treasure Class</th>
                                <th>Level</th>
                                <th>Drop chance</th>
                                <th>Drop chance %</th>
                            </tr>
                            </thead>

                            <tbody>
                            {loading && (
                                <tr>
                                    <td colSpan="5" className="table-message">
                                        Calculating...
                                    </td>
                                </tr>
                            )}

                            {!loading && error && (
                                <tr>
                                    <td colSpan="5" className="table-message">
                                        {error}
                                    </td>
                                </tr>
                            )}

                            {!loading && !error && pageRows.map((r, i) => (
                                <tr key={`${r.monsterId || r.monsterName}-${i}`}>
                                    <td>{r.monsterName}</td>
                                    <td>{r.treasureClass}</td>
                                    <td>{r.levelName}</td>
                                    <td>1:{r.oneIn}</td>
                                    <td>{r.percent.toFixed(6)}%</td>
                                </tr>
                            ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </>
    );
}

function AuraEffectCalculator() {
    const [baseValue, setBaseValue] = React.useState("");
    const [bonusValue, setBonusValue] = React.useState("");

    const num = (v) => {
        const x = Number(String(v).replace(",", "."));
        return Number.isFinite(x) ? x : 0;
    };

    const result = React.useMemo(() => {
        const base = num(baseValue);
        const bonus = num(bonusValue);

        const raw = base * (100 + ((bonus * 60) / (bonus + 25))) / 100;

        return Number.isFinite(raw) ? Math.floor(raw) : 0;
    }, [baseValue, bonusValue]);

    const fmt = (x) => {
        const r = Math.round(x * 100) / 100;
        return String(r);
    };

    const reset = () => {
        setBaseValue("");
        setBonusValue("");
    };

    return (<div className="infoPanel">
        <div className="infoHeader">
            <div className="infoTitle">Aura Effect Calculator</div>

            <div className="filtersResetPanel">
                <button
                    type="button"
                    className="btn secondary"
                    onClick={reset}
                >
                    Reset
                </button>
            </div>
        </div>

        <div className="meta">
            Calculates final aura effect with diminishing returns.
        </div>

        <div className="hr"/>

        <div className="calcGrid">

            <div className="calcRow">
                <div className="calcLabel">Base value</div>
                <input
                    className="calcInput"
                    type="number"
                    value={baseValue}
                    onChange={(e) => setBaseValue(e.target.value)}
                    placeholder="e.g. 100"
                />
            </div>

            <div className="calcRow">
                <div className="calcLabel">Aura effect bonus</div>
                <input
                    className="calcInput"
                    type="number"
                    value={bonusValue}
                    onChange={(e) => setBonusValue(e.target.value)}
                    placeholder="e.g. 50"
                />
            </div>

            <div className="calcOut">
                <div className="calcOutLabel">Final effect</div>
                <div className="calcOutValue">{fmt(result)}</div>
            </div>

            <div className="calcFormula dim">
                X = base × (100 + (bonus × 60)/(bonus + 25)) / 100
            </div>

        </div>
    </div>);
}

function AuraRadiusEffectCalculator() {

    // Radius inputs
    const [radiusBase, setRadiusBase] = React.useState("");
    const [radiusBonus, setRadiusBonus] = React.useState("");

    // Effect inputs
    const [effectBase, setEffectBase] = React.useState("");
    const [effectBonus, setEffectBonus] = React.useState("");

    const num = (v) => {
        const x = Number(String(v).replace(",", "."));
        return Number.isFinite(x) ? x : 0;
    };

    const SUBTILE_TO_YARDS = 2 / 3;          // 0.666666...
    const YARDS_TO_SUBTILES = 1.5; // 1.5

    const calcRadiusYards = React.useMemo(() => {
        // user input (yards)
        const baseYards = num(radiusBase);
        const skill_radius_bonus = num(radiusBonus);

        // convert yards -> subtiles (game internal)
        // IMPORTANT: subtiles are discrete, so we round to int
        const baseSubtiles = Math.round(baseYards * YARDS_TO_SUBTILES);

        // DR bonus term (still in % units)
        const bonusTerm = (skill_radius_bonus * 70) / ((skill_radius_bonus + 18) || 1);

        // apply formula in subtiles
        const xSubtilesRaw = (baseSubtiles * (100 + bonusTerm)) / 100;

        // IMPORTANT: game uses discrete subtiles
        const xSubtiles = Math.round(xSubtilesRaw);

        // convert back to yards for display
        const xYards = xSubtiles * SUBTILE_TO_YARDS;

        return Number.isFinite(xYards) ? xYards : 0;
    }, [radiusBase, radiusBonus]);

    const calcEffect = React.useMemo(() => {
        const base_value = num(effectBase);
        const aura_effect_bonus = num(effectBonus);
        const bonusTerm = (aura_effect_bonus * 60) / (aura_effect_bonus + 25 || 1);
        const Y = (base_value * (100 + bonusTerm)) / 100;
        return Number.isFinite(Y) ? Y : 0;
    }, [effectBase, effectBonus]);

    const fmt = (x) => {
        // keep it readable, but stable
        const r = Math.round(x * 100) / 100;
        return String(r);
    };

    const reset = () => {
        setRadiusBase("");
        setRadiusBonus("");
        setEffectBase("");
        setEffectBonus("");
    };

    return (<div className="infoPanel">
        <div className="infoHeader">
            <div className="infoTitle">Aura radius and effect</div>
            <button type="button" className="btn ghost" onClick={reset}>
                Reset
            </button>
        </div>

        <div className="meta">
            Enter the base value and the bonus value; the calculator applies the
            diminishing returns formulas used by the mod.
        </div>

        <div className="hr"/>

        <div className="calcGrid">
            <div className="calcCard">
                <div className="calcTitle">Radius</div>

                <div className="calcRow">
                    <div className="calcLabel">Base value</div>
                    <input
                        className="calcInput"
                        type="number"
                        inputMode="decimal"
                        value={radiusBase}
                        onChange={(e) => setRadiusBase(e.target.value)}
                        placeholder="e.g. 10"
                    />
                </div>

                <div className="calcRow">
                    <div className="calcLabel">Skill radius bonus</div>
                    <input
                        className="calcInput"
                        type="number"
                        inputMode="decimal"
                        value={radiusBonus}
                        onChange={(e) => setRadiusBonus(e.target.value)}
                        placeholder="e.g. 50"
                    />
                </div>

                <div className="calcOut">
                    <div className="calcOutLabel">Radius result (X)</div>
                    <div className="calcOutValue">{fmt(calcRadiusYards)}</div>
                </div>

                <div className="calcFormula dim">
                    X = base × (100 + ((bonus×70)/(bonus+18))) / 100
                </div>
            </div>

            <div className="calcCard">
                <div className="calcTitle">Effect</div>

                <div className="calcRow">
                    <div className="calcLabel">Base value</div>
                    <input
                        className="calcInput"
                        type="number"
                        inputMode="decimal"
                        value={effectBase}
                        onChange={(e) => setEffectBase(e.target.value)}
                        placeholder="e.g. 100"
                    />
                </div>

                <div className="calcRow">
                    <div className="calcLabel">Aura effect bonus</div>
                    <input
                        className="calcInput"
                        type="number"
                        inputMode="decimal"
                        value={effectBonus}
                        onChange={(e) => setEffectBonus(e.target.value)}
                        placeholder="e.g. 80"
                    />
                </div>

                <div className="calcOut">
                    <div className="calcOutLabel">Effect result (Y)</div>
                    <div className="calcOutValue">{fmt(calcEffect)}</div>
                </div>

                <div className="calcFormula dim">
                    Y = base × (100 + ((bonus×60)/(bonus+25))) / 100
                </div>
            </div>
        </div>
    </div>);
}

function HelpPanel() {
    return (<div className="helpPanel">
        <div className="helpTitle">Help</div>

        <div className="helpBody">
            <p><b>Navigation</b></p>
            <ul>
                <li>Use the <b>Back</b> and <b>Forward</b> buttons in your browser to return to tabs and items
                    you viewed earlier. This also restores your search and item filters.</li>
                <li>To open a tab or an item in a new browser tab, hold <b>Ctrl</b> (<b>Cmd</b> on Mac)
                    and click the tab or item in the list.</li>
                <li>Use <b>&uarr; / &darr;</b> to move between items in the list.</li>
                <li>Press <b>Ctrl + F</b> to search the item list and <b>Esc</b> to leave the search field.</li>
            </ul>

            <p><b>How to link to a specific item</b></p>
            <ul>
                <li>Select the item and click the link icon to the right of its name in the tooltip.
                    A checkmark means the link was copied.</li>
                <li>Paste the link wherever you want to share it. It opens the same item variant in the same
                    game mode (Standard or Damnation) without your search or filters.</li>
            </ul>

            <p><b>Search</b></p>
            <ul>
                <li>Use quotes for exact phrases: <code>"faster cast rate"</code></li>
                <li>In <b>Uniques</b>, <b>Runewords</b>, <b>Sacreds</b> and <b>Affixes</b> tabs, search also checks
                    modifiers.
                </li>
            </ul>

            <p><b>UI</b></p>
            <ul>
                <li>Dotted underline under label means that it contains useful hint on hover.</li>
                <li>Dashed underline under label means that it links to an entry on this site and will transfer to
                    it on click.
                </li>
                <li>Click the version on the right side of the footer to see <code>The Archivist</code> changelog
                </li>
            </ul>
        </div>
    </div>);
}

function FateCardTooltip({copyLink, card}) {
    if (!card) return <div className="emptyState">Select a fate card.</div>;

    return (
        <>
            <div className="tipTitle"><span>{n(card.name)}</span>{copyLink}</div>

            <div className="hr"/>

            <div className="uniqueHeader">Description</div>

            {String(card.description || "")
                .replace(/\r\n/g, "\n")
                .trim()
                .split("\n")
                .map((line, i) => {
                    const text = line.trim();

                    if (!text) {
                        return <div key={i} style={{height: 8}}/>;
                    }

                    return (
                        <div key={i} className="runeModLine">
                            {text}
                        </div>
                    );
                })}

            <div className="hr"/>

            {lineKV("Code:", n(card.code))}
            {lineKV("Required amount:", n(card.requiredAmount))}
        </>
    );
}

function WeaponTooltip({copyLink, w, tierLink, uniqueLink, onLink}) {
    if (!w) return <div className="emptyState">Select an item.</div>;
    const title = n(w?.displayName) || n(w?.name) || "Unknown Item";
    const hasRequirements = (has(w?.requiredStrength) || has(w?.requiredDexterity) || has(w?.requiredLevel) && w?.requiredLevel != 0 && w?.requiredDexterity != 0 && w?.requiredStrength != 0);

    const tierEntries = [{
        tierLabel: "Normal", name: n(w?.normalItemDisplayName), code: n(w?.normalTierCode),
    }, {
        tierLabel: "Exceptional", name: n(w?.exceptionalItemDisplayName), code: n(w?.exceptionalTierCode),
    }, {
        tierLabel: "Elite", name: n(w?.eliteItemDisplayName), code: n(w?.eliteTierCode),
    },];

    return (<>
        <div className="tipTitle"><span>{title}</span>{copyLink}</div>
        <div className="tipSubtitle">{weaponTypeLabel(w)}</div>
        <div className="hr"/>

        {weaponDmgLines(w).map((d) => (<React.Fragment key={d.k}>{lineKV(d.k + ":", d.v)}</React.Fragment>))}

        {has(w?.speed) && lineKV("Weapon Speed Modifier:", fmtSigned(w?.speed) || n(w?.speed))}

        {n(w?.noDurability) === "1" ? (<div
            className="line dim">Indestructible</div>) : (has(w?.durability) && lineKV("Durability:", n(w?.durability)))}

        {has(w?.maxSockets) && lineKV("Maximum Sockets:", n(w?.maxSockets))}

        {hasRequirements ? (<>
            <div className="hr"/>
            <div className="dropHeader">Requirements</div>
            {nz(w?.requiredLevel) && lineKV("Required Level:", n(w?.requiredLevel), "req")}
            {(nz(w?.requiredStrength) || nz(w?.requiredDexterity))}
            {nz(w?.requiredStrength) && lineKV("Required Strength:", n(w?.requiredStrength), "req")}
            {nz(w?.requiredDexterity) && lineKV("Required Dexterity:", n(w?.requiredDexterity), "req")}
        </>) : null}

        <div className="hr"/>
        <div className="dropHeader">Additional item information</div>
        {has(w?.itemTier) && lineKV("Item Tier:", n(w?.itemTier), "")}
        {has(w?.level) && lineKV("Quality Level:", n(w?.level), "", TOOLTIPS_TEXT_MAP["qualityLevel"])}
        {lineKV("Code:", n(w?.code), "", TOOLTIPS_TEXT_MAP["code"])}
        <TierLinks entries={tierEntries} tierLink={tierLink}/>
        <AutoMagicSection title="Base auto-magic" rolls={w.autoMagic} onLink={onLink}/>
        <UniquesPanel uniques={w?.uniques} uniqueLink={uniqueLink}/>
    </>);
}

function ArmorTooltip({copyLink, a, tierLink, uniqueLink, onLink}) {
    if (!a) return <div className="emptyState">Select an item.</div>;
    const title = n(a?.displayName) || n(a?.name) || "Unknown Item";
    const def = armorDefenseLine(a);
    const hasRequirements = (has(a?.requiredStrength) && a?.requiredStrength > 0 && has(a?.requiredLevel) && a?.requiredLevel > 0) || (has(a?.requiredStrength) && a?.requiredStrength > 0);

    const tierEntries = [{
        tierLabel: "Normal", name: n(a?.normalItemDisplayName), code: n(a?.normalTierCode),
    }, {
        tierLabel: "Exceptional", name: n(a?.exceptionalItemDisplayName), code: n(a?.exceptionalTierCode),
    }, {
        tierLabel: "Elite", name: n(a?.eliteItemDisplayName), code: n(a?.eliteTierCode),
    },];

    return (<>
        <div className="tipTitle"><span>{title}</span>{copyLink}</div>
        <div className="tipSubtitle">{armorTypeLabel(a)}</div>
        <div className="hr"/>

        {has(def) && lineKV("Defense:", def)}
        {nz(a?.block) && lineKV("Chance to Block:", `${n(a?.block)}%`)}
        {nz(a?.maxSockets) && lineKV("Maximum Sockets:", n(a?.maxSockets))}
        {has(a?.durability) && lineKV("Durability:", n(a?.durability))}

        {hasRequirements ? (<>
            <div className="hr"/>
            <div className="dropHeader">Requirements</div>
            {nz(a?.requiredLevel) && lineKV("Required Level:", n(a?.requiredLevel), "req")}
            {nz(a?.requiredStrength) && lineKV("Required Strength:", n(a?.requiredStrength), "req")}
        </>) : null}

        <div className="hr"/>
        <div className="dropHeader">Additional item information</div>
        {has(a?.itemTier) && lineKV("Item Tier:", n(a?.itemTier), "dim")}
        {has(a?.level) && lineKV("Quality Level:", n(a?.level), "", TOOLTIPS_TEXT_MAP["qualityLevel"])}
        {lineKV("Code:", n(a?.code), "dim", TOOLTIPS_TEXT_MAP["code"])}
        <TierLinks label="Tiers:" entries={tierEntries} tierLink={tierLink}/>
        <AutoMagicSection title="Base auto-magic" rolls={a.autoMagic} onLink={onLink}/>
        <UniquesPanel uniques={a?.uniques} uniqueLink={uniqueLink}/>
    </>);
}

function RunewordTooltip({copyLink, rw, sacredLink, onLink}) {
    if (!rw) return <div className="emptyState">Select an item.</div>;

    const title = n(rw?.displayName) || n(rw?.runewordName) || "Runeword";
    const hasRequirements = rw?.requiredlevel > 0;

    const runes = [n(rw?.firstRuneDisplayName), n(rw?.secondRuneDisplayName), n(rw?.thirdRuneDisplayName), n(rw?.fourthRuneDisplayName), n(rw?.fifthRuneDisplayName), n(rw?.sixthRuneDisplayName),].filter(Boolean);

    const types = runewordAllTypes(rw);
    const mods = Array.isArray(rw?.displayProperties) ? rw.displayProperties.filter((x) => x != null && String(x).trim() !== "") : [];

    const rwSacreds = Array.isArray(rw?.sacreds) ? rw.sacreds : [];

    return (<>
        <div className="tipTitle"><span>{title}</span>{copyLink}</div>
        {types.length ? (<div className="tipSubtitle">{types.join(" / ")}</div>) : null}

        <div className="hr"/>
        {runes.length ? (<div className="runesDisplay">
            <Tip text={String(TOOLTIPS_TEXT_MAP["runes"])}>
                {runes.join(" · ")}
            </Tip>
        </div>) : null}

        <div className="hr"/>
        <div className="uniqueHeader">Properties</div>
        {mods.length ? (mods.flatMap((m, i) => {
            const raw = String(m ?? "");
            const normalized = raw.replace(/\\n/g, "\n");
            const lines = normalized
                .split("\n")
                .map((l) => l.trim())
                .filter(Boolean);

            return lines.map((line, j) => {
                const cls = classForPropertyLine(line);
                const key = `${i}-${j}`;
                return (<div key={key} className={"runeModLine " + cls}>
                    {renderInlineMarkdown(line, onLink)}
                </div>);
            });
        })) : (<div className="line dim">No properties listed.</div>)}

        {hasRequirements ? (<>
            <div className="hr"/>
            <div className="dropHeader">Requirements</div>
            {nz(rw?.requiredlevel) && lineKV("Required Level:", n(rw?.requiredlevel), "req")}
        </>) : null}

        {rwSacreds.length ? (<>
            <div className="hr"/>
            <div className="dropHeader">Sacreds</div>
            {rwSacreds.map((s, idx) => {
                const name = n(s?.sacredName);
                const typesText = Array.isArray(s?.itemTypes) ? s.itemTypes.filter(Boolean).join(" / ") : "";
                if (!name) return null;

                return (<div key={`${idx}::${name}`} className="line goToLink">
                    {sacredLink ? (<a
                        className="d2link"
                        {...sacredLink(name, s.itemTypes)}
                        title={`Go to sacred: ${name}`}
                    >
                        {name} {typesText ? `(${typesText})` : ""}
                    </a>) : (<span className="d2linkText">{name}</span>)}
                </div>);
            })}
        </>) : null}
    </>);
}

function useIsMobile(maxWidth = 980) {
    const [isMobile, setIsMobile] = React.useState(typeof window !== "undefined" ? window.innerWidth <= maxWidth : false);

    React.useEffect(() => {
        const handler = () => setIsMobile(window.innerWidth <= maxWidth);
        window.addEventListener("resize", handler);
        return () => window.removeEventListener("resize", handler);
    }, [maxWidth]);

    return isMobile;
}

const corruptionTypes = {
    jew: "Jewel", mywn: "Mythical Nephrite", mywp: "Mythical Pyrope",
    mywd: "Mythical Onyx", mywz: "Mythical Zircon",
};
const corruptionQualities = {mag: "Magic", rar: "Rare", crf: "Crafted", set: "Set", uni: "Unique"};

function prepareCorruption(item) {
    const [type, quality] = (item.firstInput || "").split(",");
    return {
        ...item,
        displayName: corruptionTypes[type] || item.displayName,
        itemTier: corruptionQualities[quality] || quality || "",
    };
}

function corruptionPercent(value) {
    return Number.isFinite(value) ? `${value}%` : "—";
}

function EmotionIcon({code}) {
    return <img className="emotionIcon" src={`${import.meta.env.BASE_URL}icons/emotions/${code}.png`} alt=""/>;
}

function IngredientFilter({title, options, selected, onChange, icon}) {
    const [expanded, setExpanded] = useState(!icon || selected.length > 0);
    return (
        <div className="runeFilterPanel">
            <div className="runeFilterHeader">
                <div className="runeFilterTitle">
                    {title}{selected.length ? ` (${selected.length})` : ""}
                </div>
                <div className="runeFilterActions">
                    {selected.length > 0 && (
                        <button type="button" className="btn runeFilterClear" onClick={() => onChange([])}>
                            Clear
                        </button>
                    )}
                    <button type="button" className="infoToggle" aria-expanded={expanded}
                            onClick={() => setExpanded(value => !value)}>
                        {expanded ? "Hide" : "Show"}
                    </button>
                </div>
            </div>
            {expanded && (
                <div className={icon ? "runeGrid" : "runeGrid emotionGrid"}>
                    {options.map(({code, name}) => {
                        const active = selected.includes(code);
                        return (
                            <button key={code} type="button" aria-pressed={active}
                                    className={`runeChip${active ? " active" : ""}`}
                                    onClick={() => onChange(active
                                        ? selected.filter(value => value !== code)
                                        : [...selected, code])}>
                                {icon ? <img src={icon} alt="" className="runeChipIcon"/> : <EmotionIcon code={code}/>}
                                <span>{name}</span>
                            </button>
                        );
                    })}
                </div>
            )}
        </div>
    );
}

function AnointmentsTable({items, guideLink}) {
    return (
        <div className="affixTableWrapper">
            <div className="affixPager corruptionSummary">
                <div className="helpTitle">Anointments ({items.length})</div>
                <a {...guideLink}>How to anoint</a>
            </div>
            {!items.length ? <p>No matching anointments.</p> : (
                <div className="affixTableScroll">
                    <table className="affixTable anointmentsTable" aria-label="Anointments">
                        <thead>
                        <tr>
                            <th scope="col">Item</th>
                            <th scope="col">Modifier</th>
                            <th scope="col">Emotions</th>
                        </tr>
                        </thead>
                        <tbody>
                        {items.map(({itemType, emotions, modifiers}) => (
                            <tr key={itemType + ":" + emotions.map(e => e.code + "=" + e.quantity).join(",")}>
                                <td>{itemType}</td>
                                <td>{modifiers.map(mod => <div key={mod}>{mod}</div>)}</td>
                                <td>{emotions.map(({code, quantity, name}) => (
                                    <div key={code} className="emotionIngredient">
                                        <EmotionIcon code={code}/>
                                        <span><span className="highlight">{quantity}x</span> {name}</span>
                                    </div>
                                ))}</td>
                            </tr>
                        ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}

function CorruptionsTable({items}) {
    const groups = useMemo(() => {
        const byInput = new Map();
        for (const item of items) {
            const key = item.firstInput || item.displayName;
            if (!byInput.has(key)) byInput.set(key, []);
            byInput.get(key).push(item);
        }
        // Keep CubeMain quality order within each item type.
        return [...byInput.values()].sort((a, b) => a[0].displayName.localeCompare(b[0].displayName));
    }, [items]);

    return (
        <div className="affixTableWrapper">
            <div className="affixPager corruptionSummary">
                <div className="helpTitle">Corruptions ({items.length})</div>
                <span>{SHOW_COCT && "With catalyst = Corruption Catalyst (coct) · "}— = unavailable</span>
            </div>
            {!groups.length ? <p>No matching corruptions.</p> : (
                <div className="affixTableScroll" key={items[0].firstInput}>
                    {groups.map(rows => {
                        const {firstInput, displayName, itemTier} = rows[0];
                        const title = [displayName, itemTier].filter(Boolean).join(" · ");
                        return (
                            <table key={firstInput || title} aria-label={title} className="affixTable corruptionsTable">
                                <thead>
                                <tr>
                                    <th scope="col">{title}</th>
                                    <th scope="col">Regular</th>
                                    {SHOW_COCT && <th scope="col">With catalyst</th>}
                                </tr>
                                </thead>
                                <tbody>
                                {rows.map((item, index) => (
                                    <tr key={index}>
                                        <td className="affixAttr">{item.corruptionProperties?.join("\n") || "—"}</td>
                                        <td>{corruptionPercent(item.chance)}</td>
                                        {SHOW_COCT && <td>{corruptionPercent(item.coctChance)}</td>}
                                    </tr>
                                ))}
                                </tbody>
                            </table>
                        );
                    })}
                </div>
            )}
        </div>
    );
}

function AffixesPanel({data, loading, error, sort, onChangeSort}) {
    const [page, setPage] = React.useState(0);
    const isMobile = useIsMobile(895);
    const pageSize = 50;

    // Local state

    // Normalised data coming from global filters/search
    const all = React.useMemo(() => (Array.isArray(data) ? data : []), [data]);

    // Whenever the underlying data changes (global filters / search),
    // reset to page 0 so we don't end up on an invalid page.
    React.useEffect(() => {
        setPage(0);
    }, [data]);

    const sortKey = sort?.key || "attrs";
    const sortDir = sort?.dir || "asc";

    const sorted = React.useMemo(() => {
        const arr = [...all];
        if (!sortKey) return arr;

        // Special case: Attributes column
        if (sortKey === "attrs") {
            arr.sort((a, b) => {
                const aa = affixPrimaryPropertyAndMax(a);
                const bb = affixPrimaryPropertyAndMax(b);

                // 1) group by property
                const propCmp = aa.property.localeCompare(bb.property);
                if (propCmp !== 0) {
                    return sortDir === "asc" ? propCmp : -propCmp;
                }

                // 2) within same property, sort by max
                const diff = aa.max - bb.max;
                return sortDir === "asc" ? diff : -diff;
            });
            return arr;
        }

        // All other columns use the generic logic
        const getValue = (it) => {
            switch (sortKey) {
                case "name":
                    return n(it?.name);
                case "types":
                    return (it?.displayItemTypeNames || []).join(", ");
                case "excluded":
                    return (it?.displayExcludedItemTypeNames || []).join(", ");
                case "class":
                    return n(it?.classDisplayName);
                case "rare":
                    return Number(it?.rare || 0);
                case "maxLevel":
                    return Number(it?.maxLevel || 0);
                case "reqLevel":
                    return Number(it?.requiredLevel || 0);
                case "freq":
                    return Number(it?.frequency || 0);
                default:
                    return "";
            }
        };

        arr.sort((a, b) => {
            const va = getValue(a);
            const vb = getValue(b);

            const bothNumbers = typeof va === "number" && !Number.isNaN(va) && typeof vb === "number" && !Number.isNaN(vb);

            if (bothNumbers) {
                return sortDir === "asc" ? va - vb : vb - va;
            }

            return sortDir === "asc" ? String(va).localeCompare(String(vb)) : String(vb).localeCompare(String(va));
        });

        return arr;
    }, [all, sortKey, sortDir]);

    const handleSort = (key) => {
        onChangeSort((prev) => {
            if (prev && prev.key === key) {
                return {key, dir: prev.dir === "asc" ? "desc" : "asc"};
            }
            return {key, dir: "asc"};
        });
    };

    const sortArrowFor = (key) => {
        if (sortKey !== key) return null;
        return <span className="sortArrow">{sortDir === "asc" ? "▲" : "▼"}</span>;
    };

    // --- Loading / empty / mobile -------------------------------------------

    if (loading) {
        return (<div className="infoPanel">
            <div className="infoHeader">
                <div className="infoTitle">Affixes</div>
            </div>
            <div className="meta">Loading affixes…</div>
        </div>);
    }

    if (error) {
        return (<div className="infoPanel">
            <div className="infoHeader">
                <div className="infoTitle">Affixes</div>
            </div>
            <div className="meta">
                Failed to load affixes: {String(error.message || error)}
            </div>
        </div>);
    }

    if (isMobile) {
        return (<div className="infoPanel">
            <div className="infoHeader">
                <div className="infoTitle">Affixes</div>
            </div>
            <div
                className="emptyState"
                style={{padding: "16px", textAlign: "center"}}
            >
                The Affixes table is not viewable on mobile.
                <br/>
                Please use a device with larger screen.
            </div>
        </div>);
    }

    const total = sorted.length;
    if (!total) {
        return (<div className="infoPanel">
            <div className="infoHeader">
                <div className="infoTitle">Affixes</div>
            </div>
            <div className="emptyState">No affixes match your filters.</div>
        </div>);
    }

    // --- Pagination (on *sorted* data) ---------------------------------------

    const pageCount = Math.max(1, Math.ceil(total / pageSize));
    const safePage = Math.min(page, pageCount - 1);
    const start = safePage * pageSize;
    const end = start + pageSize;
    const current = sorted.slice(start, end);

    const goPrev = () => setPage((p) => Math.max(0, p - 1));
    const goNext = () => setPage((p) => Math.min(pageCount - 1, p + 1));

    // --- Render table --------------------------------------------------------

    return (<div className="infoPanel">
        <div className="infoHeader">
            <div className="infoTitle">Affixes</div>
        </div>

        <div className="affixTableWrapper">
            {/* Pager above table */}
            <div className="affixPager">
                <div className="affixPagerLeft">
            <span>
              Showing {start + 1}–{Math.min(end, total)} of {total}
            </span>
                </div>
                <div className="affixPagerRight">
                    <button
                        type="button"
                        className="btn ghost affixPagerBtn"
                        onClick={goPrev}
                        disabled={safePage === 0}
                    >
                        ‹ Prev
                    </button>
                    <span className="affixPagerInfo">
              Page {safePage + 1} / {pageCount}
            </span>
                    <button
                        type="button"
                        className="btn ghost affixPagerBtn"
                        onClick={goNext}
                        disabled={safePage === pageCount - 1}
                    >
                        Next ›
                    </button>
                </div>
            </div>

            {/* Scrollable table */}
            <div className="affixTableScroll">
                <table className="affixTable">
                    <thead>
                    <tr>
                        <th
                            className="sortable"
                            onClick={() => handleSort("name")}
                        >
                  <span className="thLabel">
                    Name {sortArrowFor("name")}
                  </span>
                        </th>

                        <th
                            className="sortable"
                            onClick={() => handleSort("attrs")}
                        >
                  <span className="thLabel">
                    Attributes {sortArrowFor("attrs")}
                  </span>
                        </th>

                        <th
                            className="sortable"
                            onClick={() => handleSort("level")}
                        >
                  <span className="thLabel">
                      <Tip text={String(TOOLTIPS_TEXT_MAP["affixLevel"])}>Affix level</Tip> {sortArrowFor("level")}
                  </span>
                        </th>

                        <th
                            className="sortable"
                            onClick={() => handleSort("rare")}
                        >
                  <span className="thLabel">
                      <Tip text={String(TOOLTIPS_TEXT_MAP["affixRares"])}>Rares {sortArrowFor("rare")}</Tip>
                  </span>

                        </th>

                        <th
                            className="sortable"
                            onClick={() => handleSort("freq")}
                        >
                  <span className="thLabel">
                      <Tip text={String(TOOLTIPS_TEXT_MAP["affixFrequency"])}>Frequency</Tip> {sortArrowFor("freq")}
                  </span>
                        </th>

                        <th
                            className="sortable"
                            onClick={() => handleSort("maxLevel")}
                        >
                  <span className="thLabel">
                      <Tip text={String(TOOLTIPS_TEXT_MAP["affixMaxLevel"])}>Max level</Tip> {sortArrowFor("maxLevel")}
                  </span>
                        </th>

                        <th
                            className="sortable"
                            onClick={() => handleSort("types")}
                        >
                  <span className="thLabel">
                    Item types {sortArrowFor("types")}
                  </span>
                        </th>

                        <th
                            className="sortable"
                            onClick={() => handleSort("excluded")}
                        >
                  <span className="thLabel">
                    Excluded item types {sortArrowFor("excluded")}
                  </span>
                        </th>

                        <th
                            className="sortable"
                            onClick={() => handleSort("class")}
                        >
                  <span className="thLabel">
                    Class {sortArrowFor("class")}
                  </span>
                        </th>

                        <th
                            className="sortable"
                            onClick={() => handleSort("reqLevel")}
                        >
                  <span className="thLabel">
                    Required level {sortArrowFor("reqLevel")}
                  </span>
                        </th>
                    </tr>
                    </thead>

                    <tbody>
                    {current.map((it, idx) => (<tr key={`${safePage}-${idx}-${it.id || it.name}`}>
                        <td>{n(it?.name)}</td>
                        <td>{affixDisplayString(it)}</td>
                        <td>{has(it?.level) ? it.level : ""}</td>
                        <td>{it?.rare ? "Yes" : "No"}</td>
                        <td>{has(it?.frequency) ? it.frequency : ""}</td>
                        <td>{has(it?.maxLevel) ? it.maxLevel : ""}</td>
                        <td>
                            {(it?.displayItemTypeNames || []).join(", ")}
                        </td>
                        <td>
                            {(it?.displayExcludedItemTypeNames || []).join(", ")}
                        </td>
                        <td>{n(it?.classDisplayName)}</td>
                        <td>
                            {has(it?.requiredLevel) ? it.requiredLevel : ""}
                        </td>
                    </tr>))}
                    </tbody>
                </table>
            </div>
        </div>
    </div>);
}

function prepareSetItems(items, weapons, armors, uniques) {
    const bases = new Map();
    for (const weaponBase of weapons) bases.set(weaponBase.code, {weaponBase});
    for (const armorBase of armors) bases.set(armorBase.code, {armorBase});
    for (const {jeweleryBase} of uniques) {
        if (jeweleryBase) bases.set(jeweleryBase.code, {jeweleryBase});
    }
    if (!bases.has("rin")) bases.set("rin", {jeweleryBase: {code: "rin", displayName: "Ring"}});
    return items.map(item => {
        const base = bases.get(item.code);
        return {...item, ...base, displayName: item.index, itemTier: uniqueBase(base)?.itemTier};
    });
}

function autoMagicLines(roll) {
    return (roll.displayProperties || []).map(prop => prop.displayString).filter(Boolean);
}

function AutoMagicSection({rolls, onLink, title = "Inherited auto-magic"}) {
    if (!rolls?.length) return null;
    return <AutoMagicRolls key={rolls[0].group} rolls={rolls} onLink={onLink} title={title}/>;
}

function eligibleFrequency(roll, level) {
    if (level < roll.level || (roll.maxLevel > 0 && level > roll.maxLevel)) return 0;
    return roll.frequency;
}

function autoMagicLevels(rolls) {
    // A roll enters at its minimum and leaves after its inclusive maximum.
    const starts = new Set([1]);
    for (const roll of rolls) {
        if (roll.level > 1) starts.add(roll.level);
        if (roll.maxLevel > 0) starts.add(roll.maxLevel + 1);
    }
    const levels = [...starts].sort((a, b) => a - b);
    return levels.map((start, i) => {
        const next = levels[i + 1];
        const label = !next ? `${start}+` : next === start + 1 ? String(start) : `${start}–${next - 1}`;
        return {start, label};
    });
}

function AutoMagicRolls({rolls, onLink, title}) {
    const alternatives = rolls.length > 1;
    const levels = autoMagicLevels(rolls);
    const [level, setLevel] = useState(() =>
        levels.findLast(range => rolls.some(roll => eligibleFrequency(roll, range.start) > 0))?.start ?? 1
    );
    const weights = rolls.map(roll => eligibleFrequency(roll, level));
    const total = weights.reduce((sum, weight) => sum + weight, 0);
    const count = weights.filter(weight => weight > 0).length;
    return (
        <section className="autoMagic" aria-label={title}>
            <div className="hr"/>
            <div className="uniqueHeader">{title}</div>
            {alternatives && <div className="autoMagicControls">
                <label>
                    Affix level
                    <select value={level} onChange={event => setLevel(Number(event.target.value))}>
                        {levels.map(range => <option key={range.start} value={range.start}>{range.label}</option>)}
                    </select>
                </label>
                <span aria-live="polite">
                    {count === 0 ? "No eligible rolls" : count === 1 ? "One eligible roll" : `Rolls one of ${count} options`}
                </span>
            </div>}
            <ul className="autoMagicRolls">
                {rolls.map((roll, i) => (
                    <li key={i} className={alternatives && !weights[i] ? "rollUnavailable" : ""}>
                        {alternatives && <div className="rollMeta">
                            <span>{roll.name}</span>
                            <span>Affix level {roll.level}{roll.maxLevel ? `–${roll.maxLevel}` : "+"}</span>
                            <strong title={weights[i] ? `Frequency ${weights[i]} of ${total}` : "Outside the selected affix level"}>
                                {total ? (100 * weights[i] / total).toFixed(2) : "0.00"}%
                            </strong>
                        </div>}
                        {autoMagicLines(roll).map((text, j) => (
                            <div className="uniqueMod" key={j}>{renderInlineMarkdown(text, onLink)}</div>
                        ))}
                    </li>
                ))}
            </ul>
        </section>
    );
}

function SetModifiers({lines, onLink}) {
    return lines.map((line, i) => (
        <div className="uniqueMod" key={i}>{renderInlineMarkdown(line, onLink)}</div>
    ));
}

function SetBonusSection({title, bonuses, onLink}) {
    if (!bonuses?.length) return null;
    return (
        <section className="setBonuses" aria-label={title}>
            <div className="hr"/>
            <div className="uniqueHeader">{title}</div>
            {bonuses.map(bonus => (
                <div className="setBonus" key={bonus.requiredItem || bonus.requiredPieces}>
                    <div className="bonusCondition">
                        {bonus.requiredItem ? `With ${bonus.requiredItem}` : `${bonus.requiredPieces} pieces`}
                    </div>
                    <SetModifiers lines={bonus.displayProperties} onLink={onLink}/>
                </div>
            ))}
        </section>
    );
}

function SetItemTooltip({copyLink, item, members, setItemLink, onLink}) {
    if (!item) return <div className="emptyState">Select a set item.</div>;
    return (<>
        <div className="tipUniqueTitle setName"><span>{item.displayName}</span>{copyLink}</div>
        <div className="tipSubtitle">{uniqueBase(item)?.displayName || item.code}</div>
        <div className="hr"/>
        <div className="uniqueHeader setName">{item.set}</div>
        <ul className="setMembers" aria-label={`Items in ${item.set}`}>
            {members.map(piece => (
                <li key={piece.index}>
                    {piece.index === item.index ? (
                        <span aria-current="true">{piece.displayName}</span>
                    ) : (
                        <a className="d2link" {...setItemLink(piece)}>
                            {piece.displayName}
                        </a>
                    )}
                </li>
            ))}
        </ul>
        {nz(item.requiredLevel) && lineKV("Required Level:", item.requiredLevel, "req")}
        {item.displayProperties?.length > 0 && <>
            <div className="hr"/>
            <div className="uniqueHeader">Item modifiers</div>
            <SetModifiers lines={item.displayProperties} onLink={onLink}/>
        </>}
        <AutoMagicSection rolls={item.autoMagic} onLink={onLink}/>
        <SetBonusSection title="Item bonuses" bonuses={item.itemBonuses} onLink={onLink}/>
        <SetBonusSection title="Partial set bonuses" bonuses={item.partialSetBonuses} onLink={onLink}/>
        {item.fullSetBonus && <SetBonusSection title="Full set bonus" bonuses={[item.fullSetBonus]} onLink={onLink}/>}

    </>);
}

function rollCount(pool) {
    return pool.minRolls === pool.maxRolls ? pool.minRolls : `${pool.minRolls}–${pool.maxRolls}`;
}

function RandomModifierPool({pool, onLink}) {
    const [query, setQuery] = useState("");
    const needle = query.trim().toLowerCase();
    const options = pool.modifiers.filter(mod =>
        mod.displayProperties.join(" ").toLowerCase().replace(/\s+/g, " ").includes(needle)
    );
    return (
        <section className="modifierPool" aria-label={pool.name}>
            <div className="hr"/>
            <div className="uniqueHeader">{pool.name}</div>
            <div className="rollHint">
                Rolls <strong>{rollCount(pool)}</strong> {pool.maxRolls === 1 ? "modifier" : "modifiers"} from {pool.modifiers.length} options
            </div>
            <div className="poolChanceHint">Chance per item · Each modifier can roll once</div>
            {pool.modifiers.length > 15 && (
                <input type="search" aria-label={`Filter ${pool.name} modifiers`}
                       placeholder="Filter modifiers in this pool…" value={query}
                       onChange={event => setQuery(event.target.value)}/>
            )}
            {options.length ? (
                <ol className="poolOptions" key={needle} aria-label="Available modifiers"
                    onKeyDown={event => event.stopPropagation()} tabIndex={0}>
                    {options.map(mod => (
                        <li key={mod.id} value={mod.id}>
                            <div className="poolOption">
                                <div>
                                    {mod.displayProperties.map((line, i) => (
                                        <div key={i}>{renderInlineMarkdown(line, onLink)}</div>
                                    ))}
                                </div>
                                {Number.isFinite(mod.occurrenceChance) && (
                                    <span className="poolChance" title={`Weight ${mod.weight} · Chance per item`}>
                                        {mod.occurrenceChance.toFixed(2)}%
                                    </span>
                                )}
                            </div>
                        </li>
                    ))}
                </ol>
            ) : <div className="rollHint">No matching modifiers.</div>}
        </section>
    );
}

function UniqueTooltip({copyLink, u, openDropCalculator, onLink}) {
    if (!u) return <div className="emptyState">Select an item.</div>;

    const title = n(u?.displayName) || "Unknown Unique";

    const base = uniqueBase(u);
    const baseName = n(base?.displayName) || n(base?.name) || "";

    const mods = visibleProperties(
        Array.isArray(u?.displayProperties)
            ? u.displayProperties.filter((x) => x != null && String(x).trim() !== "")
            : []
    );

    const dropSource = u?.dropSource;
    const dropRate = u?.dropRate;
    const occurrenceChance = u?.occurrenceChance;
    const occurrenceChanceCurrency = u?.occurrenceChanceCurrency;

    const hasDropSource = dropSource !== null && dropSource !== undefined && String(dropSource).trim() !== "";
    const hasDropRate = dropRate !== null && dropRate !== undefined && String(dropRate).trim() !== "";
    const hasOccurrenceChance = occurrenceChance !== null && occurrenceChance !== undefined && String(occurrenceChance).trim() !== "";
    const hasOccurrenceChanceCurrency = occurrenceChanceCurrency !== null && occurrenceChanceCurrency !== undefined && String(occurrenceChanceCurrency).trim() !== "";
    const hasDropInfo = u.bossDrops?.length > 0 || hasDropSource || hasDropRate || hasOccurrenceChance || hasOccurrenceChanceCurrency;

    const itemType = getItemTypeForUnique(u);
    const requiredLevel = getRequiredLevelForUnique(u, itemType);
    const requiredDexterity = getRequiredDexterityForUnique(u, itemType);
    const requiredStrength = getRequiredStrengthForUnique(u, itemType);
    const hasRequirements = (requiredLevel > 0 && requiredStrength > 0) || (requiredLevel > 0 && requiredDexterity > 0) || (requiredLevel > 0 && requiredDexterity > 0 && requiredStrength > 0);

    const jewelry = jewelryGroup(u?.jeweleryBase?.type);
    const creationOrb = ["Normal", "Exceptional"].includes(u?.itemTier) ? "Mythic Orb" : "Divine Orb";

    return (<>
        <div className="tipUniqueTitle"><span>{title}</span>{copyLink}</div>
        <UniqueVariant item={u}/>
        <div className="tipSubtitle">
            {baseName}
        </div>

        {u?.carryOne === "1" ? (<div className="carryOne">
            You can have only one in your inventory and stash!
        </div>) : null}

        {has(u?.weaponBase) ? (<>
            <div className="hr"/>
            {has(u?.displayOneHandDamage) && lineKV("One hand damage:", n(u?.displayOneHandDamage), "")}
            {has(u?.displayTwoHandDamage) && lineKV("Two hand damage:", n(u?.displayTwoHandDamage), "")}
        </>) : null}

        {has(u?.armorBase) ? (<>
            <div className="hr"/>
            {has(u?.displayDefense) && lineKV("Defense:", n(u?.displayDefense), "")}
        </>) : null}

        {(mods.length > 0 || !u.modifierPools?.length) && <>
        <div className="hr"/>
        <div className="uniqueHeader">Unique modifiers</div>

        {mods.length ? (mods.flatMap((m, idx) => {
            const raw = String(m ?? "");
            // support both "\n" and actual newlines
            const normalized = raw.replace(/\\n/g, "\n");
            const lines = normalized
                .split("\n")
                .map((l) => l.trim())
                .filter(Boolean);

            return lines.map((line, j) => {
                const cls = classForPropertyLine(line);
                const key = `${idx}-${j}`;

                return (<div key={key} className={"uniqueMod " + cls}>
                    {renderInlineMarkdown(line, onLink)}
                </div>);
            });
        })) : (<div className="line dim">No modifiers listed.</div>)}

        </>}
        {u.modifierPools?.map((pool, i) => (
            <RandomModifierPool key={`${u.index}-${pool.id}-${i}`} pool={pool} onLink={onLink}/>
        ))}
        <AutoMagicSection rolls={u.autoMagic} onLink={onLink}/>

        {hasDropInfo && !u?.hellforged ? (<>
            <div className="hr"/>
            <div className="dropHeader">Drop information</div>
            {u.bossDrops?.length ? u.bossDrops.map(drop =>
                <React.Fragment key={drop.boss + drop.version}>
                    {lineKV(drop.boss + (drop.version === "Event" ? "" : " (" + drop.version + ")") + ":", bossChance(drop.chance))}
                </React.Fragment>
            ) : <>
                {hasDropSource && lineKV("Drop source:", String(dropSource), "")}
                {hasDropRate && lineKV("Drop rate:", String(dropRate), "")}
            </>}
            {hasOccurrenceChance && lineKV("Occurrence chance:", String(occurrenceChance), "")}
        </>) : null}

        {hasRequirements ? (<>
            <div className="hr"/>
            <div className="dropHeader">Requirements</div>
            {nz(requiredLevel) && lineKV("Required Level:", n(requiredLevel), "req")}
            {nz(requiredStrength) && lineKV("Required Strength:", n(requiredStrength), "req")}
            {nz(requiredDexterity) && lineKV("Required Dexterity:", n(requiredDexterity), "req")}
        </>) : null}

        {u?.showCanBeCreatedWith === true && !u?.hellforged ? (<>
            <div className="hr"/>
            <div className="dropHeader">Crafting</div>
            {!jewelry && hasOccurrenceChanceCurrency && occurrenceChance !== occurrenceChanceCurrency && lineKV("Occurrence chance for currency:", String(occurrenceChanceCurrency), "")}
            <br/>
            <div className="line dim">
                {jewelry ? <>
                    Cube {baseName} with a <span className="highlight">Divine Orb</span> to receive a unique on this base (ilvl 99).
                    {" "}You can also roll this unique with a <span className="highlight">Mythic Orb</span> on any magic or rare {jewelry.toLowerCase()}.
                    {" "}Please mind that the higher the ilvl, the higher the chance to receive a unique.
                </> : <>
                    You can create this unique with a{" "}
                    <span className="highlight">{creationOrb}</span> on its base item.
                </>}
            </div>
        </>) : null}

        {u?.hellforged ? (<>
            <div className="hr"/>
            <div className="dropHeader">Crafting</div>
            <div className="line dim">
                You can create this unique with a special Infernal Kiln Cube Recipes. Check Cube recipes tab above.
            </div>
        </>) : null}

        {SHOW_DROP_CALCULATOR && !u?.hellforged ? (<>
            <div
                className="tooltip-link"
                onClick={() => openDropCalculator(n(u?.displayName) || n(u?.index))}
            >
                View drop rates
            </div>
        </>) : null}
    </>);
}

function StaticDataPanel({data, loading, error, search, onLink}) {
    const [openMap, setOpenMap] = React.useState({});

    const all = Array.isArray(data) ? data : [];

    const filtered = React.useMemo(() => {
        const q = (search || "").trim().toLowerCase();
        if (!q) return all;

        return all.filter((r) => {
            const title = (n(r?.title) || "").toLowerCase();

            const textArr = Array.isArray(r?.text) ? r.text : [r?.text];
            const textJoined = textArr
                .filter(Boolean)
                .join("\n")
                .toLowerCase();

            return title.includes(q) || textJoined.includes(q);
        });
    }, [all, search]);

    const toggle = (id) => {
        setOpenMap((m) => {
            const current = m[id] ?? true;
            return {...m, [id]: !current};
        });
    };

    if (loading) {
        return (
            <div className="helpPanel">
                <div className="helpBody">Loading data…</div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="helpPanel">
                <div className="helpBody">
                    Failed to load <code>data</code>:{" "}
                    {String(error.message || error)}
                </div>
            </div>
        );
    }

    if (!filtered.length) {
        return (
            <div className="helpPanel">
                <div className="helpBody">
                    <div className="emptyState">No results match your search.</div>
                </div>
            </div>
        );
    }

    return (<>
        {filtered.map((r, idx) => {
            const id = r.id || `${r.type || "recipe"}-${idx}`;
            const isOpen = openMap[id] ?? true;
            const title = n(r.title) || `Recipe ${idx + 1}`;
            const kind = n(r.type);

            return (<div key={id} className="infoPanel" style={{marginBottom: 10}}>
                <div className="infoHeader">
                    <div className="infoTitle" style={{fontSize: 18}}>
                        {title}
                        {kind && (<span
                            style={{
                                fontSize: 14,
                                marginLeft: 8,
                                color: "var(--muted)",
                                textTransform: "none",
                                letterSpacing: 0,
                                fontWeight: 400,
                            }}
                        >
                    · {kind}
                  </span>)}
                    </div>

                    <button
                        type="button"
                        className="infoToggle"
                        onClick={() => toggle(id)}
                    >
                        {isOpen ? "Hide" : "Show"}
                    </button>
                </div>

                {isOpen && (<div className="infoBody cubeInfoBody">
                    <Markdown text={r.text} onLink={onLink}/>
                </div>)}
            </div>);
        })}
    </>);
}

function SiteHeader({damnationMode, toggleDamnationMode}) {
    return <header className="siteHeader">
        <div className="headerInner">
            <img className="scrollLogo" src={import.meta.env.BASE_URL + "archivist-scroll.svg"} alt=""/>
            <div className="brand">
                <div>Sanctuary of Exile</div>
                <h1>The Archivist</h1>
            </div>
            <a href="https://lukaszpg.github.io/TheArchivistSoE/armory/" className="armoryLink"
               target="_blank" rel="noopener noreferrer">
                Armory <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 13 13 3M4 3h9v9"/></svg>
            </a>
            <div className="modeActions" role="group" aria-label="Game mode">
                <button aria-pressed={!damnationMode} onClick={() => toggleDamnationMode(false)}>
                    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2 3 6v6q0 6 9 10 9-4 9-10V6zM12 3v18M4 10h16"/></svg>
                    Standard
                </button>
                <button aria-pressed={damnationMode} onClick={() => toggleDamnationMode(true)}>
                    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 22c-8 0-11-8-6-15 0 3 1 4 2 5 4-4 4-8 3-10 5 2 7 7 6 10l2-3c4 7 0 13-7 13zM12 22q-5-2 0-8 5 6 0 8z"/></svg>
                    Damnation
                </button>
            </div>
        </div>
    </header>;
}

function TabsBar({tab, mode, setTab}) {
    const [moreOpen, setMoreOpen] = React.useState(false);
    const moreRef = React.useRef(null);

    const mainKeys = [
        "weapons",
        "armors",
        "uniques",
        "runewords",
        "affixes",
        "skills",
        "sacreds",
        "ascendancies",
    ];

    const moreKeys = [
        "bossdrops",
        "sets",
        "fatecards",
        "kiln",
        "corruptions",
        "anointments",
        "essences",
        "mapping",
        "cube",
        "changes",
        "damnation",
        ...(SHOW_SKILL_CALCULATORS ? ["calculators"] : []),
        ...(SHOW_DROP_CALCULATOR ? ["dropcalc"] : []),
        "help",
    ];

    React.useEffect(() => {
        function onClick(e) {
            if (!moreRef.current?.contains(e.target)) {
                setMoreOpen(false);
            }
        }

        document.addEventListener("mousedown", onClick);
        return () => document.removeEventListener("mousedown", onClick);
    }, []);

    const moreActive = moreKeys.includes(tab);

    const selectTab = (key) => {
        setTab(key);
        setMoreOpen(false);
    };

    return (
        <div className="tabsPanel">
            <div className="tabsLeft">
                <div className="tabs">
                    {mainKeys.map((key) => (
                        <a
                            key={key}
                            className={"tab" + (tab === key ? " active" : "")}
                            href={pageUrl({tab: key, mode})}
                            aria-current={tab === key ? "page" : undefined}
                            onClick={event => followLink(event, () => selectTab(key))}
                        >
                            {renderTabTitle(key)}
                        </a>
                    ))}

                    <div className="moreTabsWrap" ref={moreRef}>
                        <div
                            className={"tab" + (moreActive ? " active" : "")}
                            onClick={() => setMoreOpen((v) => !v)}
                            role="button"
                            tabIndex={0}
                        >
                            More ▾
                        </div>

                        {moreOpen && (
                            <div className="moreTabsDropdown">
                                {moreKeys.map((key) => (
                                    <a
                                        key={key}
                                        className={"moreTabItem" + (tab === key ? " active" : "")}
                                        href={pageUrl({tab: key, mode})}
                                        aria-current={tab === key ? "page" : undefined}
                                        onClick={event => followLink(event, () => selectTab(key))}
                                    >
                                        {renderTabTitle(key)}
                                    </a>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>

        </div>
    );
}


export default function App() {
    const {page, navigate, openTab, filter} = useNavigation(TABS);
    const {tab, mode, q: search = "", tier: tierValue = "", type: typeValue = "",
        sockets: socketsValue = "", source: uberValue = "", affix: affixTypeValue = "",
        count: runeCountValue = ""} = page;
    const damnationMode = mode === "damnation";
    const hellforgedValue = !!page.hellforged;
    const selectedEmotions = useMemo(() => selectedIngredients(page.emotions), [page.emotions]);
    const selectedRunes = useMemo(() => selectedIngredients(page.runes), [page.runes]);
    const setSearch = filter("q");
    const setTypeValue = filter("type");
    const setTierValue = filter("tier");
    const setSocketsValue = filter("sockets");
    const setUberValue = filter("source");
    const setHellforgedValue = filter("hellforged");
    const setAffixTypeValue = filter("affix");
    const setRuneCountValue = filter("count");
    const setSelectedRunes = runes => filter("runes")(runes.join(","));

    const weapons = useJson("Weapons.json", damnationMode);
    const armors = useJson("Armors.json", damnationMode);
    const uniques = useJson("Uniques.json", damnationMode);
    const bossDrops = useJson("BossDrops.json", damnationMode);
    const sets = useJson("SetItems.json", damnationMode);
    const runewords = useJson("Runewords.json", damnationMode);
    const essences = useJson("Essences.json", damnationMode);
    const sacreds = useJson("Sacreds.json", damnationMode);
    const cube = useJson("Cube.json", damnationMode);
    const ascendancies = useJson("Ascendancies.json", damnationMode);
    const mapping = useJson("Mapping.json", damnationMode);
    const standard = useJson("Standard.json", damnationMode);
    const changelog = useJson("Changelog.json", damnationMode);
    const affixes = useJson("Affixes.json", damnationMode);
    const skills = useJson("Skills.json", damnationMode);
    const damnation = useJson("Damnation.json", damnationMode);
    const anointments = useJson("Anointments.json", damnationMode);
    const corruptions = useJson("Corruptions.json", damnationMode);
    const fateCards = useJson("FateCards.json", damnationMode);
    const kiln = useJson("Kiln.json", damnationMode);

    const INFO_OPEN_STORAGE_KEY = "the-archivist-v1";
    const searchInputRef = React.useRef(null);
    const cubeSearchInputRef = React.useRef(null);
    const ascendanciesSearchInputRef = React.useRef(null);
    const kilnSearchInputRef = React.useRef(null);
    const mappingSearchInputRef = React.useRef(null);
    const skillsSearchInputRef = React.useRef(null);
    const changesSearchInputRef = React.useRef(null);
    const [showTopButton, setShowTopButton] = useState(false);

    const openDropCalculator = itemName => openTab("dropcalc", {q: itemName});
    const toggleDamnationMode = checked => {
        localStorage.setItem("damnation", String(checked));
        navigate({...page, mode: checked ? "damnation" : "standard"});
    };

    const [affixSort, setAffixSort] = useState({
        key: "attrs",   // default column
        dir: "asc",     // or "desc" if you prefer
    });

    const [infoOpenByTab, setInfoOpenByTab] = useState(() => ({
        weapons: true, armors: true, uniques: true, runewords: true, sacreds: true,
    }));

    const info = INFO_BY_TAB[tab] || {title: "About", text: ""};
    const infoOpen = !!infoOpenByTab[tab];

    const dataset = tab === "bossdrops" ? bossDrops : tab === "weapons" ? weapons : tab === "armors" ? armors : tab === "uniques" ?
        uniques : tab === "sets" ? sets : tab === "runewords" ? runewords : tab === "sacreds" ? sacreds : tab === "essences" ? essences : tab === "affixes" ?
            affixes : tab === "skills" ? skills : tab === "anointments" ? anointments : tab === "corruptions" ? corruptions : tab === "fatecards" ?
                fateCards : weapons; // fallback

    useEffect(() => {
        const onScroll = () => {
            setShowTopButton(window.scrollY > 400);
        };

        window.addEventListener("scroll", onScroll, {passive: true});
        onScroll();

        return () => window.removeEventListener("scroll", onScroll);
    }, []);

    function goToTop() {
        window.scrollTo({top: 0, behavior: "smooth"});
    }

    function sacredRunes(s) {
        return sacredIngredients(s).filter((x) =>
            ALL_RUNES.includes(n(x))
        );
    }

    useEffect(() => {
        try {
            const raw = window.localStorage.getItem(INFO_OPEN_STORAGE_KEY);
            if (!raw) return;

            const parsed = JSON.parse(raw);
            if (parsed && typeof parsed === "object") {
                setInfoOpenByTab((prev) => ({
                    ...prev, ...parsed,
                }));
            }
        } catch (e) {
            console.warn("Failed to read info panel state from storage", e);
        }
    }, []);

    const emotionOptions = useMemo(() => {
        const options = new Map();
        for (const row of anointments.data) {
            for (const {code, name} of row.emotions) options.set(code, {code, name});
        }
        return [...options.values()].sort((a, b) => a.code.localeCompare(b.code, "en", {numeric: true}));
    }, [anointments.data]);

    const items = useMemo(() => {
        if (tab === "corruptions") return dataset.data.map(prepareCorruption);
        if (tab === "sets") return prepareSetItems(dataset.data, weapons.data, armors.data, uniques.data);
        return dataset.data;
    }, [tab, dataset.data, weapons.data, armors.data, uniques.data]);

    const handleVersionClick = () => openTab("changelog");

    function handleMarkdownAppLink({tab: targetTab, name}) {
        const target = targetTab.toLowerCase();
        const label = n(name);
        if (!label) return openTab(target);
        const data = {uniques, weapons, armors, sets, runewords, sacreds, essences, fatecards: fateCards}[target]?.data;
        const match = data?.find(row => [row.displayName, row.index, row.runewordName, row.name]
            .some(value => n(value).toLowerCase() === label.toLowerCase()));
        openTab(target, match ? itemRoutes(target, data).get(match) : {q: label});
    }

    const typeOptions = useMemo(() => {
        if (!items.length) return [];

        if (tab === "weapons") return Array.from(new Set(items.map(weaponTypeForFilter).filter(Boolean))).sort();

        if (tab === "armors") return Array.from(new Set(items.map(armorTypeForFilter).filter(Boolean))).sort();

        if (tab === "sets") return [...new Set(items.map(item => item.set).filter(Boolean))].sort();
        if (tab === "uniques") return Array.from(new Set(items.map(uniqueBaseTypeLabel).filter(Boolean))).sort();

        if (tab === "runewords") {
            const all = items.flatMap(runewordAllTypes);
            return Array.from(new Set(all)).sort();
        }

        if (tab === "affixes") {
            const all = items.flatMap(affixTypes);
            return Array.from(new Set(all)).sort();
        }

        if (tab === "anointments") return [...new Set(items.map(it => it.itemType))].sort();

        if (tab === "corruptions") {
            return [...new Set(items.map((it) => n(it?.displayName)).filter(Boolean))].sort();
        }

        if (tab === "essences") {
            return [...new Set(items.flatMap(it => Object.keys(it.propertiesByItemType)))].sort();
        }

        const all = items.flatMap(sacredTypes);
        return Array.from(new Set(all)).sort();
    }, [items, tab]);

    const tierOptions = useMemo(() => {
        const tiers = Array.from(new Set(items.map((it) => n(it?.itemTier)).filter(Boolean)));
        return tiers.sort((a, b) => {
            const an = Number(a), bn = Number(b);
            if (!Number.isNaN(an) && !Number.isNaN(bn)) return an - bn;
            return a.localeCompare(b);
        });
    }, [items]);

    const filtered = useMemo(() => {
        const {phrases, terms} = parseSearchQuery(search);

        // 1) Apply all existing filters first
        const base = items.filter((it) => {
            const searchText = buildSearchTextForItem(tab, it, typeValue);

            for (const p of phrases) {
                if (!searchText.includes(p)) return false;
            }

            for (const t of terms) {
                if (!searchText.includes(t)) return false;
            }

            if (tierValue && n(it?.itemTier) !== tierValue) return false;
            if (tab === "essences" && typeValue && !Object.hasOwn(it.propertiesByItemType, typeValue)) return false;
            if (tab === "sets" && typeValue && it.set !== typeValue) return false;

            if (tab === "weapons") {
                if (typeValue && weaponTypeForFilter(it) !== typeValue) return false;
                if (socketsValue && Number(it?.maxSockets) !== Number(socketsValue)) return false;
            }

            if (tab === "armors") {
                if (typeValue && armorTypeForFilter(it) !== typeValue) return false;
                if (socketsValue && Number(it?.maxSockets) !== Number(socketsValue)) return false;
            }

            if (tab === "uniques") {
                if (typeValue && uniqueBaseTypeLabel(it) !== typeValue) return false;

                if (!matchesDropSource(it, uberValue)) {
                    return false;
                }

                if (hellforgedValue && !isHellforged(it)) {
                    return false;
                }
            }

            if (tab === "runewords") {
                if (typeValue) {
                    const types = runewordAllTypes(it);
                    if (!types.includes(typeValue)) return false;
                }

                if (runeCountValue) {
                    if (runewordRuneCount(it) !== Number(runeCountValue)) return false;
                }

                if (selectedRunes.length) {
                    const itemRunes = runewordRunes(it).map((r) => r.toLowerCase());

                    const hasAllSelectedRunes = selectedRunes.every((r) => itemRunes.includes(r.toLowerCase()));

                    if (!hasAllSelectedRunes) return false;
                }
            }

            if (tab === "sacreds") {
                if (typeValue) {
                    const types = sacredTypes(it);
                    if (!types.includes(typeValue)) return false;
                }

                if (selectedRunes.length) {
                    const itemRunes = sacredRunes(it).map((r) => r.toLowerCase());

                    const hasAllSelectedRunes = selectedRunes.every((r) =>
                        itemRunes.includes(r.toLowerCase())
                    );

                    if (!hasAllSelectedRunes) return false;
                }
            }

            if (tab === "affixes") {
                if (typeValue) {
                    const types = affixTypes(it);
                    if (!types.includes(typeValue)) return false;
                }

                if (affixTypeValue === "Suffix") {
                    if (!it?.suffix) return false;
                } else if (affixTypeValue === "Prefix") {
                    if (it?.suffix) return false;
                }
            }

            if (tab === "anointments") {
                if (typeValue && it.itemType !== typeValue) return false;
                return selectedEmotions.every(code => it.emotions.some(e => e.code === code));
            }

            if (tab === "corruptions") {
                if (typeValue && n(it?.displayName) !== typeValue) {
                    return false;
                }
            }

            if (tab === "fatecards") {
                if (typeValue && n(it?.displayName) !== typeValue) {
                    return false;
                }
            }

            return true;
        });

        // 2) Extra sort for Affixes tab: sort by item type, then by name
        if (tab === "affixes") {
            const typeFilterNorm = typeValue ? typeValue.toLowerCase() : "";

            const sorted = [...base].sort((a, b) => {
                // Build a textual key from all item types (e.g. "Amulets, Rings")
                const aTypes = affixTypes(a);
                const bTypes = affixTypes(b);

                const aKeyAll = aTypes.join(", ").toLowerCase();
                const bKeyAll = bTypes.join(", ").toLowerCase();

                // If a specific type is selected, you could prioritize it here,
                // but since the global filter already ensures it’s present,
                // we just sort alphabetically by the combined type string.
                const typeCmp = aKeyAll.localeCompare(bKeyAll);
                if (typeCmp !== 0) return typeCmp;

                // Tie-break by name for stable ordering
                const aName = (n(a?.name) || n(a?.displayName) || "").toLowerCase();
                const bName = (n(b?.name) || n(b?.displayName) || "").toLowerCase();

                return aName.localeCompare(bName);
            });

            return sorted;
        }

        // 3) Other tabs: just return filtered list as before
        return base;
    }, [items, tab, search, tierValue, typeValue, socketsValue, uberValue, hellforgedValue, affixTypeValue, runeCountValue, selectedRunes, selectedEmotions]);

    const routes = useMemo(() => itemRoutes(tab, items), [tab, items]);
    const activeIndex = selectedIndex(filtered, routes, page);
    const activeItem = filtered[activeIndex] ?? null;
    const itemUrl = row => pageUrl({tab, mode, ...routes.get(row)});
    const copyLink = activeItem && <CopyItemLink url={itemUrl(activeItem)}/>;
    const setMembers = tab === "sets" && activeItem
        ? items.filter(piece => piece.set === activeItem.set)
        : [];

    const selectItem = React.useCallback(row => {
        const route = routes.get(row);
        if (route) navigate({...page, ...route});
    }, [routes, navigate, page]);

    function linkTo(target, options) {
        const next = {tab: target, mode, ...options};
        return {href: pageUrl(next), onClick: event => followLink(event, () => navigate(next))};
    }

    function setItemLink(piece) {
        if (filtered.includes(piece)) return linkTo("sets", {...page, ...routes.get(piece)});
        return linkTo("sets", {type: piece.set, item: piece.index});
    }

    function sacredLink(sacredName, itemTypes) {
        const types = (Array.isArray(itemTypes) ? itemTypes : []).map(t => n(t).toLowerCase()).filter(Boolean);
        const match = sacreds.data.find(row => {
            if (sacredName && n(row.displayName).toLowerCase() !== n(sacredName).toLowerCase()) return false;
            const available = sacredTypes(row).map(t => t.toLowerCase());
            return types.every(t => available.includes(t));
        });
        return linkTo("sacreds", match ? itemRoutes("sacreds", sacreds.data).get(match) : {q: sacredName});
    }

    function tierLink(code) {
        return linkTo(tab, {item: code});
    }

    function uniqueLink(code, name) {
        const match = uniques.data.find(row => row.code === code && row.displayName === name);
        return linkTo("uniques", match ? itemRoutes("uniques", uniques.data).get(match) : {q: name});
    }

    useEffect(() => {
        function onKeyDown(e) {

            if (e.key === "Escape") {
                if (tab === "cube") {
                    cubeSearchInputRef.current?.blur();
                } else if (tab === "changes") {
                    changesSearchInputRef.current?.blur();
                } else {
                    searchInputRef.current?.blur();
                }
            }

            if (e.ctrlKey && e.key === "f") {
                e.preventDefault();
                if (tab === "cube") {
                    if (cubeSearchInputRef.current) {
                        cubeSearchInputRef.current.focus();
                        cubeSearchInputRef.current.select();
                    }
                } else if (tab === "changes") {
                    if (changesSearchInputRef.current) {
                        changesSearchInputRef.current.focus();
                        changesSearchInputRef.current.select();
                    }
                } else {
                    if (searchInputRef.current) {
                        searchInputRef.current.focus();
                        searchInputRef.current.select();
                    }
                }
            }

            const tag = e.target?.tagName;
            if (tag === "INPUT" || tag === "SELECT" || tag === "TEXTAREA") return;

            if (!routes.size || !filtered.length || !["ArrowDown", "ArrowUp"].includes(e.key)) return;
            e.preventDefault();
            const next = activeIndex + (e.key === "ArrowDown" ? 1 : -1);
            if (filtered[next]) selectItem(filtered[next]);
        }

        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [tab, routes, filtered, activeIndex, selectItem]);

    const subLabel = useMemo(() => {
        if (tab === "essences") return it => Object.keys(it.propertiesByItemType).join(" / ");
        if (tab === "sets") return item => item.set;
        if (tab === "weapons") return (it) => weaponTypeLabel(it);
        if (tab === "armors") return (it) => armorTypeLabel(it);
        if (tab === "uniques") {
            return (it) => {
                const bt = uniqueBaseTypeLabelPretty(it) || uniqueBaseTypeLabel(it);
                const base = uniqueBase(it);
                const bn = n(base?.displayName) || n(base?.name);
                return bn ? `${bt}` : bt;
            };
        }
        if (tab === "sacreds") {
            return (it) => {
                const types = sacredTypes(it);
                return types.length ? types.join(" / ") : "Sacred";
            };
        }

        if (tab === "fatecards") {
            return () => {
                return "Fate Card";
            };
        }

        return (it) => {
            const types = runewordAllTypes(it);
            return types.length ? types.join(" / ") : "Runeword";
        };
    }, [tab]);

    const tinyLabel = useMemo(() => {
        if (tab === "essences") return it => typeValue
            ? it.propertiesByItemType[typeValue]?.join(" / ")
            : it.code;
        if (tab === "sets") return item => {
            const count = item.autoMagic?.length || 0;
            const label = count > 1 ? `${count} auto-magic options` : count ? "Auto-magic" : "";
            return [uniqueBase(item)?.displayName || item.code, label].filter(Boolean).join(" · ");
        };
        if (tab === "weapons") {
            return (it) => {
                const parts = [];
                const dmg = weaponDmgLines(it);
                if (dmg.length) parts.push(`${dmg[0].k.replace(" Damage", "")}: ${dmg[0].v}`);
                if (nz(it?.requiredLevel)) parts.push(`Req Lvl ${n(it?.requiredLevel)}`);
                if (nz(it?.requiredStrength)) parts.push(`Str ${n(it?.requiredStrength)}`);
                if (nz(it?.requiredDexterity)) parts.push(`Dex ${n(it?.requiredDexterity)}`);
                if (nz(it?.maxSockets)) parts.push(`Sockets ${n(it?.maxSockets)}`);
                if (has(it?.itemTier)) parts.push(`Tier ${n(it?.itemTier)}`);
                return parts.join(" • ");
            };
        }

        if (tab === "armors") {
            return (it) => {
                const parts = [];
                const def = armorDefenseLine(it);
                if (has(def)) parts.push(`Defense: ${def}`);
                if (nz(it?.block)) parts.push(`Block ${n(it?.block)}%`);
                if (nz(it?.maxSockets)) parts.push(`Sockets ${n(it?.maxSockets)}`);
                if (nz(it?.requiredLevel)) parts.push(`Req Lvl ${n(it?.requiredLevel)}`);
                if (nz(it?.requiredStrength)) parts.push(`Str ${n(it?.requiredStrength)}`);
                if (has(it?.itemTier)) parts.push(`Tier ${n(it?.itemTier)}`);
                return parts.join(" • ");
            };
        }

        if (tab === "runewords") {
            return (it) => {
                const runes = [n(it?.firstRune), n(it?.secondRune), n(it?.thirdRune), n(it?.fourthRune), n(it?.fifthRune), n(it?.sixthRune),].filter(Boolean);

                const count = runes.length ? `${runes.length} runes` : "";
                const props = Array.isArray(it?.displayProperties) ? it.displayProperties.filter(Boolean).length : 0;
                return [count, props ? `${props} mods` : ""].filter(Boolean).join(" • ");
            };
        }

        if (tab === "sacreds") {
            return (it) => {
                const ing = sacredIngredients(it);
                const map = it?.propertiesByItemType && typeof it.propertiesByItemType === "object" ? it.propertiesByItemType : {};
                const typeCount = Object.keys(map).length;
                return [ing.length ? `${ing.length} inputs` : "", typeCount ? `${typeCount} type variants` : "",].filter(Boolean).join(" • ");
            };
        }

        return (it) => {
            const parts = [];
            if (nz(it?.requiredLevel)) parts.push(`Req Lvl ${n(it?.requiredLevel)}`);
            if (has(it?.level)) parts.push(`Quality Lvl ${n(it?.level)}`);
            if (has(it?.itemTier)) parts.push(`Tier ${n(it?.itemTier)}`);
            return parts.join(" • ");
        };
    }, [tab, typeValue]);

    const countLabel = dataset.loading ? "Loading…" : dataset.error ? `Error: ${dataset.error.message}` : `${filtered.length} items`;
    const showSockets = tab === "weapons" || tab === "armors";
    const typePlaceholder = tab === "sets" ? "All sets" : tab === "uniques" ? "All base types" : (tab === "runewords" || tab === "sacreds" || tab === "essences") ? "All item types" : "All types";

    return (<div className="appRoot">
        <SiteHeader damnationMode={damnationMode} toggleDamnationMode={toggleDamnationMode}/>
        <div className="wrap">
            <TabsBar tab={tab} mode={mode} setTab={openTab}/>

            {tab === "help" ? (<HelpPanel/>) : SHOW_SKILL_CALCULATORS && tab === "calculators" ? (<>
                    <div className="calcWide">
                        <div className="panels">
                            <AuraEffectCalculator/>
                            <CurseEffectCalculator/>
                        </div>
                    </div>
                </>
            ) : SHOW_DROP_CALCULATOR && tab === "dropcalc" ? (
                <DropCalculatorPanel
                    initialQuery={search}
                    visibleUniques={uniques.data}
                    damnationMode={damnationMode}
                />
            ) : tab === "kiln" ? (<>
                <div className="filtersStack">
                    <div className="filtersPanel">
                        <input
                            type="text"
                            ref={kilnSearchInputRef}
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="searchBar"
                            placeholder="Search..."
                        />
                    </div>
                </div>
                <StaticDataPanel
                    data={kiln.data}
                    loading={kiln.loading}
                    error={kiln.error}
                    search={search}
                    onLink={handleMarkdownAppLink}
                />
            </>) : tab === "cube" ? (<>
                <div className="filtersStack">
                    <div className="filtersPanel">
                        <input
                            type="text"
                            ref={cubeSearchInputRef}
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="searchBar"
                            placeholder="Search cube recipes…"
                        />
                    </div>
                </div>
                <StaticDataPanel
                    data={cube.data}
                    loading={cube.loading}
                    error={cube.error}
                    search={search}
                    onLink={handleMarkdownAppLink}
                />
            </>) : tab === "ascendancies" ? (<>
                <div className="filtersStack">
                    <div className="filtersPanel">
                        <input
                            type="text"
                            ref={ascendanciesSearchInputRef}
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="searchBar"
                            placeholder="Search..."
                        />
                    </div>
                </div>
                <StaticDataPanel
                    data={[
                        ...ascendancyGuide.map(section => section.id === "about"
                            ? {...section, text: [...section.text, `There are ${ascendancies.data.length} ascendancies implemented at the moment.`]}
                            : section),
                        ...ascendancies.data
                    ]}
                    loading={ascendancies.loading}
                    error={ascendancies.error}
                    search={search}
                    onLink={handleMarkdownAppLink}
                />
            </>) : tab === "mapping" ? (<>
                <div className="filtersStack">
                    <div className="filtersPanel">
                        <input
                            type="text"
                            ref={mappingSearchInputRef}
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="searchBar"
                            placeholder="Search..."
                        />
                    </div>
                </div>
                <StaticDataPanel
                    data={mapping.data}
                    loading={mapping.loading}
                    error={mapping.error}
                    search={search}
                    onLink={handleMarkdownAppLink}
                />
            </>) : tab === "bossdrops" ? (
                <BossDropsPanel dataset={bossDrops} uniques={uniques.data} cards={fateCards.data}
                    selected={page.boss || ""} setSelected={filter("boss")}
                    rewardLink={(target, item) => linkTo(target, {item})}/>
            ) : tab === "anointments" ? (<>
                <div className="filtersStack">
                    <FiltersBar search={search} setSearch={setSearch} searchInputRef={searchInputRef}
                                searchPlaceholder="Search anointments…"
                                typeValue={typeValue} setTypeValue={setTypeValue} types={typeOptions}
                                typePlaceholder="All item types" tiers={[]} showTier={false}/>
                    <IngredientFilter title="Emotions Filter" options={emotionOptions} selected={selectedEmotions}
                                      onChange={values => filter("emotions")(values.join(","))}/>
                </div>
                <div className="affixPanel">
                    {dataset.loading ? "Loading…" : dataset.error ? String(dataset.error) :
                        <AnointmentsTable items={filtered} guideLink={linkTo("cube", {q: "Anointments"})}/>}
                </div>
            </>) : tab === "corruptions" ? (<>
                <div className="filtersStack">
                    <FiltersBar
                        search={search}
                        setSearch={setSearch}
                        typeValue={typeValue}
                        setTypeValue={setTypeValue}
                        tierValue={tierValue}
                        setTierValue={setTierValue}
                        socketsValue={socketsValue}
                        setSocketsValue={setSocketsValue}
                        uberValue={uberValue}
                        setUberValue={setUberValue}
                        hellforgedValue={hellforgedValue}
                        setHellforgedValue={setHellforgedValue}
                        types={typeOptions}
                        tiers={tierOptions}
                        showSockets={showSockets}
                        showUber={tab === "uniques"}
                        bossOptions={bossDrops.data}
                        typePlaceholder={typePlaceholder}
                        searchInputRef={searchInputRef}
                        tierPlaceholder="All qualities"
                        showAffixType={tab === "affixes"}
                        affixTypeValue={affixTypeValue}
                        setAffixTypeValue={setAffixTypeValue}
                        showHellforged={tab === "uniques"}
                    />
                </div>
                <div className="affixPanel corruptionsPanel">
                    <CorruptionsTable items={filtered}/>
                </div>
            </>) : tab === "skills" ? (<>
                <div className="filtersStack">
                    <div className="filtersPanel">
                        <input
                            type="text"
                            ref={skillsSearchInputRef}
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="searchBar"
                            placeholder="Search skills…"
                        />
                    </div>
                </div>
                <StaticDataPanel
                    data={skills.data}
                    loading={skills.loading}
                    error={skills.error}
                    search={search}
                    onLink={handleMarkdownAppLink}
                />
            </>) : tab === "affixes" ? (<>
                <div className="filtersStack">
                    <FiltersBar
                        search={search}
                        setSearch={setSearch}
                        typeValue={typeValue}
                        setTypeValue={setTypeValue}
                        tierValue={tierValue}
                        setTierValue={setTierValue}
                        socketsValue={socketsValue}
                        setSocketsValue={setSocketsValue}
                        uberValue={uberValue}
                        setUberValue={setUberValue}
                        hellforgedValue={hellforgedValue}
                        setHellforgedValue={setHellforgedValue}
                        types={typeOptions}
                        tiers={tierOptions}
                        showSockets={showSockets}
                        showUber={tab === "uniques"}
                        bossOptions={bossDrops.data}
                        typePlaceholder={typePlaceholder}
                        searchInputRef={searchInputRef}
                        showTier={tab !== "runewords" && tab !== "sacreds" && tab !== "affixes" && tab !== "fatecards"}
                        showAffixType={tab === "affixes"}
                        affixTypeValue={affixTypeValue}
                        setAffixTypeValue={setAffixTypeValue}
                        showHellforged={tab === "uniques"}
                    />
                    <InfoPanel
                        title={info.title}
                        markdownText={info.text}
                        isOpen={infoOpen}
                        onLink={handleMarkdownAppLink}
                        onToggle={() => setInfoOpenByTab((prev) => {
                            const next = {...prev, [tab]: !prev[tab]};
                            try {
                                window.localStorage.setItem(INFO_OPEN_STORAGE_KEY, JSON.stringify(next));
                            } catch (e) {
                                console.warn("Failed to save info panel state", e);
                            }
                            return next;
                        })}
                    />
                </div>
                <AffixesPanel
                    data={filtered}
                    loading={affixes.loading}
                    error={affixes.error}
                    sort={affixSort}
                    onChangeSort={setAffixSort}
                />
            </>) : tab === "damnation" ? (<>
                <StaticDataPanel
                    data={damnation.data}
                    loading={damnation.loading}
                    error={damnation.error}
                    onLink={handleMarkdownAppLink}
                />
            </>) : tab === "changes" ? (<>
                <div className="filtersStack">
                    <div className="filtersPanel">
                        <input
                            type="text"
                            ref={changesSearchInputRef}
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="searchBar"
                            placeholder="Search SoE changes…"
                        />
                    </div>
                </div>
                <StaticDataPanel
                    data={standard.data}
                    loading={standard.loading}
                    error={standard.error}
                    search={search}
                    onLink={handleMarkdownAppLink}
                />
            </>) : tab === "changelog" ? (<>
                <StaticDataPanel
                    data={changelog.data}
                    loading={changelog.loading}
                    error={changelog.error}
                />
            </>) : (<>
                <div className="filtersStack">
                    <FiltersBar
                        search={search}
                        setSearch={setSearch}
                        typeValue={typeValue}
                        setTypeValue={setTypeValue}
                        tierValue={tierValue}
                        setTierValue={setTierValue}
                        socketsValue={socketsValue}
                        setSocketsValue={setSocketsValue}
                        uberValue={uberValue}
                        setUberValue={setUberValue}
                        hellforgedValue={hellforgedValue}
                        setHellforgedValue={setHellforgedValue}
                        types={typeOptions}
                        tiers={tierOptions}
                        showSockets={showSockets}
                        showUber={tab === "uniques"}
                        bossOptions={bossDrops.data}
                        showHellforged={tab === "uniques"}
                        typePlaceholder={typePlaceholder}
                        searchInputRef={searchInputRef}
                        searchPlaceholder={tab === "essences" ? "Search essences and modifiers…" : undefined}
                        showType={tab !== "fatecards"}
                        showTier={!["runewords", "sacreds", "essences", "fatecards"].includes(tab)}
                        showRuneCount={tab === "runewords"}
                        runeCountValue={runeCountValue}
                        setRuneCountValue={setRuneCountValue}
                    />
                    {(tab === "runewords" || tab === "sacreds") && (
                        <IngredientFilter title="Rune Filter" icon={RuneIcon}
                                          options={ALL_RUNES.map(name => ({code: name, name}))}
                                          selected={selectedRunes} onChange={setSelectedRunes}/>
                    )}
                    <InfoPanel
                        title={info.title}
                        markdownText={info.text}
                        isOpen={infoOpen}
                        onLink={handleMarkdownAppLink}
                        onToggle={() => setInfoOpenByTab((prev) => {
                            const next = {...prev, [tab]: !prev[tab]};
                            try {
                                window.localStorage.setItem(INFO_OPEN_STORAGE_KEY, JSON.stringify(next));
                            } catch (e) {
                                console.warn("Failed to save info panel state", e);
                            }
                            return next;
                        })}
                    />
                </div>

                <ListPanel
                    tab={tab}
                    title={renderTabTitle(tab)}
                    countLabel={countLabel}
                    items={filtered}
                    activeIndex={activeIndex}
                    selectItem={selectItem}
                    itemUrl={itemUrl}
                    subLabel={subLabel}
                    tinyLabel={tinyLabel}
                />

                <TooltipShell>
                    {tab === "weapons" && (<WeaponTooltip copyLink={copyLink}
                        w={activeItem}
                        tierLink={tierLink}
                        uniqueLink={uniqueLink}
                        onLink={handleMarkdownAppLink}
                    />)}

                    {tab === "runewords" && <RunewordTooltip copyLink={copyLink} rw={activeItem} sacredLink={sacredLink}
                                                             onLink={handleMarkdownAppLink}/>}

                    {tab === "armors" && (<ArmorTooltip copyLink={copyLink}
                        a={activeItem}
                        tierLink={tierLink}
                        uniqueLink={uniqueLink}
                        onLink={handleMarkdownAppLink}
                    />)}
                    {(tab === "weapons" || tab === "armors") && activeItem?.code && (
                        <SetItemsPanel items={sets.data.filter(piece => piece.code === activeItem.code)}
                                       setItemLink={setItemLink}/>
                    )}
                    {tab === "sets" && <SetItemTooltip copyLink={copyLink} item={activeItem} members={setMembers}
                                                       setItemLink={setItemLink} onLink={handleMarkdownAppLink}/>}
                    {tab === "uniques" && <UniqueTooltip copyLink={copyLink} u={activeItem} onLink={handleMarkdownAppLink}
                                                         openDropCalculator={openDropCalculator}/>}
                    {tab === "essences" && <EssenceTooltip essence={activeItem} copyLink={copyLink}
                                                           typeValue={typeValue} onLink={handleMarkdownAppLink}/>}
                    {tab === "sacreds" && <SacredTooltip copyLink={copyLink} s={activeItem} onLink={handleMarkdownAppLink}/>}
                    {tab === "fatecards" && (<FateCardTooltip copyLink={copyLink} card={activeItem}/>
                    )}
                </TooltipShell>
            </>)}
        </div>

        <footer className="footer">
            <div className="footerInner">
                    <span className="footerLeft">by <a className="footerGitLink" target="_blank"
                                                       href="https://github.com/Lukaszpg">MindH1ve</a></span>

                <a className="footerRight" href={import.meta.env.BASE_URL + "armory/"}>Armory</a>

                <a
                    className="footerRight"
                    href={LATEST_RELEASE}
                    target="_blank"
                    style={{cursor: "pointer"}}
                >Mod version: v{GAME_VERSION}</a>

                <span
                    className="footerRight"
                    onClick={handleVersionClick}
                    style={{cursor: "pointer"}}
                >Wiki version: v{APP_VERSION}</span>
            </div>
        </footer>

        {showTopButton && (
            <button
                type="button"
                className="goTopBtn"
                onClick={goToTop}
                aria-label="Go to top"
                title="Go to top"
            >
                ↑
            </button>
        )}
    </div>);
}