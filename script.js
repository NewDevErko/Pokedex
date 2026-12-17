const elements = {
    searchForm: document.getElementById("searchForm"),
    searchInput: document.getElementById("searchInput"),
    searchButton: document.getElementById("searchButton"),
    searchHint: document.getElementById("searchHint"),
    list: document.getElementById("pokemonList"),
    resultCount: document.getElementById("resultCount"),
    searchMessage: document.getElementById("searchMessage"),
    initialLoader: document.getElementById("initialLoader"),
    loadMore: document.getElementById("loadMoreButton"),
    loadMoreLabel: document.getElementById("loadMoreLabel"),
    buttonSpinner: document.getElementById("buttonSpinner"),
    requestError: document.getElementById("requestError"),
    dialog: document.getElementById("pokemonDialog"),
    dialogContent: document.getElementById("dialogContent")
};

const appState = {
    pokemon: [],
    visiblePokemon: [],
    nextUrl: collectionPages[0].url,
    loading: false,
    error: false
};

function renderPokemonList() {
    appState.visiblePokemon = filterPokemon();
    elements.list.innerHTML = appState.visiblePokemon.map(pokemonCardTemplate).join("");
    elements.resultCount.textContent = resultCountText();
    const noMatches = isSearchActive() && appState.visiblePokemon.length === 0;
    elements.searchMessage.innerHTML = noMatches && !appState.loading ? noResultsTemplate() : "";
    updateLoadControls();
}

function updateLoadControls() {
    const initial = appState.loading && appState.pokemon.length === 0;
    const label = appState.loading ? "Pokémon werden geladen…" : (appState.error ? "Erneut versuchen" : "Weitere Pokémon laden");
    elements.initialLoader.hidden = !appState.loading;
    elements.initialLoader.classList.toggle("batch-loader", !initial);
    elements.buttonSpinner.hidden = !appState.loading;
    elements.loadMore.disabled = appState.loading || !appState.nextUrl;
    elements.loadMore.hidden = (!appState.nextUrl || isSearchActive()) && !appState.error;
    elements.loadMoreLabel.textContent = label;
    elements.loadMore.setAttribute("aria-label", label);
    elements.list.setAttribute("aria-busy", String(appState.loading));
}

function addPokemonPage(page) {
    const loadedIds = new Set(appState.pokemon.map(pokemon => pokemon.id));
    const newPokemon = page.pokemon.filter(pokemon => !loadedIds.has(pokemon.id));
    appState.pokemon.push(...newPokemon);
    appState.nextUrl = page.next;
}

function showRequestError() {
    appState.error = true;
    elements.requestError.hidden = false;
    elements.requestError.textContent = "Pokémon konnten nicht geladen werden. Prüfe deine Internetverbindung und versuche es erneut.";
}

function resetRequestError() {
    appState.error = false;
    elements.requestError.hidden = true;
    elements.requestError.textContent = "";
}

async function loadMorePokemon() {
    if (appState.loading || !appState.nextUrl) return;
    appState.loading = true;
    resetRequestError();
    updateLoadControls();
    try {
        addPokemonPage(await fetchPokemonPage(appState.nextUrl));
    } catch {
        showRequestError();
    } finally {
        appState.loading = false;
        renderPokemonList();
    }
}

function handleImageError(event) {
    const image = event.target;
    if (!(image instanceof HTMLImageElement)) return;
    if (image.getAttribute("src") === fallbackImage) return;
    image.src = fallbackImage;
}

function setupEventListeners() {
    elements.searchInput.addEventListener("input", handleSearchInput);
    elements.searchForm.addEventListener("submit", handleSearchSubmit);
    elements.list.addEventListener("click", handleCardClick);
    elements.loadMore.addEventListener("click", loadMorePokemon);
    elements.dialog.addEventListener("click", handleDialogClick);
    elements.dialog.addEventListener("keydown", handleDialogKeydown);
    elements.dialog.addEventListener("close", handleDialogClosed);
    document.addEventListener("error", handleImageError, true);
}

function init() {
    setupEventListeners();
    updateSearchControls();
    loadMorePokemon();
}

init();
