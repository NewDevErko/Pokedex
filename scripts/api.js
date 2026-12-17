const apiBase = "https://pokeapi.co/api/v2";
const pokemonNames = {
    1: "Bisasam", 2: "Bisaknosp", 3: "Bisaflor",
    4: "Glumanda", 5: "Glutexo", 6: "Glurak",
    7: "Schiggy", 8: "Schillok", 9: "Turtok",
    10: "Raupy", 11: "Safcon", 12: "Smettbo",
    13: "Hornliu", 14: "Kokuna", 15: "Bibor",
    16: "Taubsi", 17: "Tauboga", 18: "Tauboss",
    19: "Rattfratz", 20: "Rattikarl", 21: "Habitak",
    22: "Ibitak", 23: "Rettan", 24: "Arbok",
    25: "Pikachu", 26: "Raichu", 27: "Sandan", 28: "Sandamer",
    29: "Nidoran♀", 30: "Nidorina", 31: "Nidoqueen",
    32: "Nidoran♂", 33: "Nidorino", 34: "Nidoking",
    35: "Piepi", 36: "Pixi", 37: "Vulpix", 38: "Vulnona",
    39: "Pummeluff", 40: "Knuddeluff"
};
const collectionPages = [
    { url: apiBase + "/pokemon?limit=20&offset=0", ids: Array.from({ length: 20 }, (_, index) => index + 1) },
    { url: apiBase + "/pokemon?limit=20&offset=20", ids: Array.from({ length: 20 }, (_, index) => index + 21) }
];
const requestCache = new Map();
const storagePrefix = "pokedex-v1:";
const fallbackImage = "assets/img/unavailable.png";

async function fetchJson(url) {
    if (!requestCache.has(url)) {
        requestCache.set(url, requestJson(url));
    }
    try {
        return await requestCache.get(url);
    } catch (error) {
        requestCache.delete(url);
        throw error;
    }
}

async function requestJson(url) {
    const response = await fetch(url, { signal: AbortSignal.timeout(25000) });
    if (!response.ok) {
        throw new Error("API request failed: " + response.status);
    }
    return response.json();
}

function readCachedPokemon(url) {
    try {
        const saved = localStorage.getItem(storagePrefix + url);
        return saved ? JSON.parse(saved) : null;
    } catch {
        return null;
    }
}

function cachePokemon(url, pokemon) {
    try {
        localStorage.setItem(storagePrefix + url, JSON.stringify(pokemon));
    } catch {
        // The in-memory request cache still works if browser storage is full.
    }
}

function getPokemonImage(data) {
    return data.sprites.other?.["official-artwork"]?.front_default
        || data.sprites.other?.home?.front_default
        || data.sprites.front_default
        || fallbackImage;
}

function simplifyPokemon(data) {
    return {
        id: data.id, name: data.name,
        image: getPokemonImage(data),
        types: data.types.map(item => item.type.name),
        height: data.height, weight: data.weight,
        experience: data.base_experience,
        abilities: data.abilities.map(item => item.ability.name),
        stats: data.stats.map(item => ({ name: item.stat.name, value: item.base_stat })),
        speciesUrl: data.species.url
    };
}

async function fetchPokemon(url) {
    const cachedPokemon = readCachedPokemon(url);
    if (cachedPokemon) return cachedPokemon;
    const pokemon = simplifyPokemon(await fetchJson(url));
    cachePokemon(url, pokemon);
    return pokemon;
}

async function fetchPagePokemon(entries) {
    const pokemon = [];
    // API-Anfragen in kleinen Gruppen ausführen.
    for (let index = 0; index < entries.length; index += 6) {
        const group = entries.slice(index, index + 6);
        const details = await Promise.all(group.map(entry => fetchPokemon(entry.url)));
        pokemon.push(...details);
    }
    return pokemon;
}

async function fetchPokemonPage(url) {
    const pageIndex = collectionPages.findIndex(page => page.url === url);
    if (pageIndex < 0) throw new Error("Unbekannte Pokémon-Auswahl");
    const page = await fetchJson(url);
    const allowedIds = collectionPages[pageIndex].ids;
    const entries = page.results.filter(entry => allowedIds.includes(getSpeciesId(entry.url)));
    if (entries.length !== allowedIds.length) throw new Error("Unvollständige Pokémon-Auswahl");
    const pokemon = await fetchPagePokemon(entries);
    return { pokemon, next: collectionPages[pageIndex + 1]?.url ?? null };
}

function getSpeciesId(url) {
    return Number(url.split("/").filter(Boolean).pop());
}

function simplifyEvolution(chain) {
    return {
        id: getSpeciesId(chain.species.url),
        name: chain.species.name,
        children: chain.evolves_to
            .filter(child => Object.hasOwn(pokemonNames, getSpeciesId(child.species.url)))
            .map(simplifyEvolution)
    };
}

async function fetchEvolution(pokemon) {
    // These requests are made only when the evolution tab is opened.
    const species = await fetchJson(pokemon.speciesUrl);
    const evolution = await fetchJson(species.evolution_chain.url);
    return simplifyEvolution(evolution.chain);
}

function getEvolutionImage(id) {
    const root = "https://raw.githubusercontent.com/PokeAPI/sprites/master";
    return root + "/sprites/pokemon/other/official-artwork/" + id + ".png";
}
