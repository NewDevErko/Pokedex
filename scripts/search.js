function getSearchQuery() {
    return elements.searchInput.value.trim().toLowerCase();
}

function isSearchActive() {
    return (getSearchQuery().match(/\p{L}/gu) || []).length >= 3;
}

function matchesSearch(pokemon, query) {
    return pokemon.name.includes(query) || localizedPokemonName(pokemon).toLowerCase().includes(query);
}

function filterPokemon() {
    const query = getSearchQuery();
    if (!isSearchActive()) return appState.pokemon.slice();
    return appState.pokemon.filter(pokemon => matchesSearch(pokemon, query));
}

function updateSearchControls() {
    const active = isSearchActive();
    elements.searchButton.disabled = !active;
    elements.searchHint.hidden = getSearchQuery().length === 0 || active;
}

function handleSearchInput() {
    updateSearchControls();
    renderPokemonList();
}

function handleSearchSubmit(event) {
    event.preventDefault();
    if (!isSearchActive()) return;
    renderPokemonList();
}

function resultCountText() {
    const loaded = appState.pokemon.length;
    const visible = appState.visiblePokemon.length;
    if (appState.loading && loaded === 0) return "Pokédex wird geladen…";
    if (isSearchActive()) return visible + " Treffer unter " + loaded + " geladenen Pokémon";
    return loaded + " von " + Object.keys(pokemonNames).length + " Pokémon";
}
