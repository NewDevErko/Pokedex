const pokemonTypes = [
    "normal", "fire", "water", "electric", "grass", "ice", "fighting",
    "poison", "ground", "flying", "psychic", "bug", "rock", "ghost",
    "dragon", "dark", "steel", "fairy", "stellar"
];

function escapeHtml(value) {
    const entities = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
    return String(value ?? "").replace(/[&<>"']/g, character => entities[character]);
}

function formatName(name) {
    return String(name).split("-").map(word =>
        word.charAt(0).toUpperCase() + word.slice(1)
    ).join(" ");
}

const germanTypes = {
    normal: "Normal", fire: "Feuer", water: "Wasser", electric: "Elektro",
    grass: "Pflanze", ice: "Eis", fighting: "Kampf", poison: "Gift",
    ground: "Boden", flying: "Flug", psychic: "Psycho", bug: "Käfer",
    rock: "Gestein", ghost: "Geist", dragon: "Drache", dark: "Unlicht",
    steel: "Stahl", fairy: "Fee", stellar: "Stellar"
};
const germanAbilities = {
    overgrow: "Notdünger", chlorophyll: "Chlorophyll", blaze: "Großbrand",
    "solar-power": "Solarkraft", torrent: "Sturzbach", "rain-dish": "Regengenuss",
    "shield-dust": "Puderabwehr", "run-away": "Angsthase",
    "shed-skin": "Expidermis", "flash-fire": "Feuerfänger", drought: "Dürre",
    "compound-eyes": "Facettenauge", "tinted-lens": "Aufwertung",
    swarm: "Hexaplaga", sniper: "Superschütze", "keen-eye": "Adlerauge",
    "tangled-feet": "Fußangel", "big-pecks": "Brustbieter", guts: "Adrenalin",
    hustle: "Übereifer", intimidate: "Bedroher", unnerve: "Anspannung",
    static: "Statik", "lightning-rod": "Blitzfänger", "sand-veil": "Sandschleier",
    "sand-rush": "Sandscharrer", "poison-point": "Giftdorn",
    rivalry: "Rivalität", "sheer-force": "Rohe Gewalt",
    "cute-charm": "Charmebolzen", "magic-guard": "Magieschild",
    "friend-guard": "Freundeshut", unaware: "Unkenntnis",
    competitive: "Unbeugsamkeit", frisk: "Schnüffler"
};

function localizedPokemonName(pokemon) {
    return pokemon.germanName || formatName(pokemon.name);
}

function localizedAbility(name) {
    return germanAbilities[name] || formatName(name);
}

function formatId(id) {
    return "#" + String(id).padStart(3, "0");
}

function getTypeClass(type) {
    return "type-" + (pokemonTypes.includes(type) ? type : "unknown");
}

function typeChipTemplate(type) {
    return `<span class="type-chip ${getTypeClass(type)}">
        <span class="type-dot" aria-hidden="true"></span>${escapeHtml(germanTypes[type] || formatName(type))}
    </span>`;
}

function typeChipsTemplate(types) {
    return types.map(typeChipTemplate).join("");
}

function pokemonCardTemplate(pokemon) {
    const name = escapeHtml(localizedPokemonName(pokemon));
    return `<li><button class="pokemon-card ${getTypeClass(pokemon.types[0])}"
        data-id="card" data-pokemon-id="${pokemon.id}" aria-label="Details zu ${name}" type="button">
        <span class="card-heading"><span class="card-name">${name}</span>
            <span class="card-number">${formatId(pokemon.id)}</span></span>
        <span class="card-art"><img data-id="card-image" src="${escapeHtml(pokemon.image)}"
            alt="${name}" width="170" height="155" loading="lazy" decoding="async"></span>
        <span class="card-types">${typeChipsTemplate(pokemon.types)}</span>
    </button></li>`;
}

function noResultsTemplate() {
    return '<p class="empty-message" data-id="not-found">Keine Pokémon gefunden.</p>';
}

function dialogHeadingTemplate(pokemon) {
    return `<div class="dialog-heading">
        <div><span class="card-number">${formatId(pokemon.id)}</span>
            <h2>${escapeHtml(localizedPokemonName(pokemon))}</h2></div>
        <button type="button" class="icon-button" data-id="close-dialog-button"
            aria-label="Pokémon-Details schließen" data-action="close">×</button>
    </div>`;
}

function dialogArtTemplate(pokemon) {
    return `<div class="dialog-art ${getTypeClass(pokemon.types[0])}">
        <img data-id="dialog-image" src="${escapeHtml(pokemon.image)}"
            alt="${escapeHtml(localizedPokemonName(pokemon))}" width="220" height="200">
    </div><div class="card-types dialog-types">${typeChipsTemplate(pokemon.types)}</div>`;
}

function dialogTabsTemplate() {
    return `<div class="dialog-tabs" role="group" aria-label="Pokémon-Informationen auswählen">
        <button type="button" data-tab="main" aria-label="Übersicht anzeigen" aria-pressed="true">Übersicht</button>
        <button type="button" data-tab="stats" aria-label="Werte anzeigen" aria-pressed="false">Werte</button>
        <button type="button" data-tab="evolution" aria-label="Entwicklungen anzeigen" aria-pressed="false">Entwicklung</button>
    </div>`;
}

function dialogNavigationTemplate(position, count, disabled) {
    return `
        <div class="dialog-navigation">
            <button type="button" class="icon-button"
                aria-label="Vorheriges Pokémon"
                data-id="prev-button"
                data-action="previous" ${disabled}>‹</button>

            <span>${position} von ${count}</span>

            <button type="button" class="icon-button"
                aria-label="Nächstes Pokémon"
                data-id="next-button"
                data-action="next" ${disabled}>›</button>
        </div>
    `;
}

function dialogTemplate(pokemon, position, count, disabled) {
    return `
        ${dialogHeadingTemplate(pokemon)}
        ${dialogArtTemplate(pokemon)}
        ${dialogTabsTemplate()}

        <div id="detailContent"
            class="detail-content"
            aria-live="polite">
        </div>

        ${dialogNavigationTemplate(position, count, disabled)}
    `;
}

function detailRowTemplate(label, value) {
    return `<div><dt>${escapeHtml(label)}</dt><dd>${escapeHtml(value)}</dd></div>`;
}

function mainDetailTemplate(pokemon) {
    return '<dl class="detail-main">'
        + detailRowTemplate("Größe", (pokemon.height / 10).toLocaleString("de-DE") + " m")
        + detailRowTemplate("Gewicht", (pokemon.weight / 10).toLocaleString("de-DE") + " kg")
        + detailRowTemplate("Basis-Erfahrung", pokemon.experience ?? "Unbekannt")
        + detailRowTemplate("Fähigkeiten", pokemon.abilities.map(localizedAbility).join(", "))
        + '</dl>';
}

function statName(name) {
    const labels = { hp: "KP", attack: "Angriff", defense: "Verteidigung", speed: "Initiative", "special-attack": "Sp.-Angriff", "special-defense": "Sp.-Vert." };
    return labels[name] || formatName(name);
}

function statRowTemplate(stat) {
    const value = Number(stat.value) || 0;
    const percent = Math.max(0, Math.min(100, value / 255 * 100));
    return `<li class="stat-row"><span>${escapeHtml(statName(stat.name))}</span>
        <span class="stat-track" aria-hidden="true">
            <span class="stat-fill" style="width:${percent}%"></span>
        </span><span class="stat-value">${value}</span></li>`;
}

function statsDetailTemplate(pokemon) {
    return '<ul class="stat-list" aria-label="Basiswerte">' + pokemon.stats.map(statRowTemplate).join("") + '</ul>';
}

function evolutionNodeTemplate(node, activeName) {
    const current = node.name === activeName ? " evolution-current" : "";
    return `<div class="evolution-node${current}">
        <img src="${escapeHtml(getEvolutionImage(node.id))}" alt="" width="62" height="62" loading="lazy">
        <span>${escapeHtml(localizedPokemonName(node))}</span>
    </div>`;
}

function evolutionBranchTemplate(node, activeName) {
    const children = node.children.map(child => evolutionBranchTemplate(child, activeName)).join("");
    const branch = children ? '<span class="evolution-arrow" aria-hidden="true">↓</span><ul>' + children + '</ul>' : "";
    return '<li>' + evolutionNodeTemplate(node, activeName) + branch + '</li>';
}

function evolutionDetailTemplate(chain, activeName) {
    return '<ul class="evolution-tree" aria-label="Entwicklungskette">' + evolutionBranchTemplate(chain, activeName) + '</ul>';
}

function evolutionLoadingTemplate() {
    return '<div class="detail-loading" role="status"><span class="spinner" aria-hidden="true"></span>Entwicklung wird geladen…</div>';
}

function evolutionErrorTemplate() {
    return '<p class="detail-error">Entwicklungsdaten konnten nicht geladen werden.</p>'
        + '<button class="primary-button" type="button" data-action="retry-evolution" aria-label="Entwicklung erneut laden">Erneut versuchen</button>';
}
