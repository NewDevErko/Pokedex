const apiBase = "https://pokeapi.co/api/v2";
const firstPageUrl = apiBase + "/pokemon?limit=20&offset=0";
const requestCache = new Map();
const storagePrefix = "pokedex-v2:";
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

function getGermanPokemonName(species) {
    const germanName = species.names.find(
        entry => entry.language.name === "de"
    );

    return germanName?.name || species.name;
}

async function fetchPokemon(url) {
    const cachedPokemon = readCachedPokemon(url);
    if (cachedPokemon) return cachedPokemon;

    const pokemon = simplifyPokemon(await fetchJson(url));
    const species = await fetchJson(pokemon.speciesUrl);

    pokemon.germanName = getGermanPokemonName(species);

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
    const page = await fetchJson(url);
    const pokemon = await fetchPagePokemon(page.results);

    return {
        pokemon: pokemon,
        next: page.next
    };
}

function getSpeciesId(url) {
    return Number(url.split("/").filter(Boolean).pop());
}

async function simplifyEvolution(chain) {
    const species = await fetchJson(chain.species.url);

    return {
        id: getSpeciesId(chain.species.url),
        name: chain.species.name,
        germanName: getGermanPokemonName(species),
        children: await Promise.all(
            chain.evolves_to.map(simplifyEvolution)
        )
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
