const dialogState = { index: 0, tab: "main", version: 0, pokemon: [], opener: null };

function currentDialogPokemon() {
    return dialogState.pokemon[dialogState.index];
}

function handleCardClick(event) {
    const card = event.target.closest('[data-id="card"]');
    if (!card) return;
    const id = Number(card.dataset.pokemonId);
    openPokemonDialog(id, card);
}

function openPokemonDialog(id, opener) {
    dialogState.pokemon = appState.visiblePokemon.slice();
    dialogState.index = dialogState.pokemon.findIndex(pokemon => pokemon.id === id);
    if (dialogState.index < 0) return;
    dialogState.opener = opener;
    dialogState.tab = "main";
    renderDialog();
    document.body.classList.add("dialog-open");
    elements.dialog.showModal();
    elements.dialog.querySelector('[data-id="close-dialog-button"]').focus();
}

function renderDialog() {
    const pokemon = currentDialogPokemon();
    const count = dialogState.pokemon.length;
    const position = dialogState.index + 1;
    const disabled = count <= 1 ? "disabled" : "";

    elements.dialogContent.innerHTML = dialogTemplate(
        pokemon,
        position,
        count,
        disabled
    );

    renderActiveTab();
}

function updateActiveTabs() {
    elements.dialog.querySelectorAll("[data-tab]").forEach(button => {
        button.setAttribute("aria-pressed", String(button.dataset.tab === dialogState.tab));
    });
}

function renderPokemonStats(pokemon) {
    const rows = pokemon.stats.map(stat => {
        const value = Number(stat.value) || 0;
        const percent = Math.max(0, Math.min(100, value / 255 * 100));
        const name = escapeHtml(statName(stat.name));

        return statRowTemplate(name, value, percent);
    }).join("");

    return statsDetailTemplate(rows);
}

function renderPokemonMain(pokemon) {
    const height = (pokemon.height / 10).toLocaleString("de-DE") + " m";
    const weight = (pokemon.weight / 10).toLocaleString("de-DE") + " kg";
    const experience = pokemon.experience ?? "Unbekannt";
    const abilities = pokemon.abilities.map(localizedAbility).join(", ");

    return mainDetailTemplate(height, weight, experience, abilities);
}

function renderActiveTab() {
    const content = document.getElementById("detailContent");
    const pokemon = currentDialogPokemon();
    const version = ++dialogState.version;
    updateActiveTabs();
    if (dialogState.tab === "main") {
    content.innerHTML = renderPokemonMain(pokemon);}
    if (dialogState.tab === "stats") {content.innerHTML = renderPokemonStats(pokemon);}
    if (dialogState.tab === "evolution") loadDialogEvolution(pokemon, content, version);
}

function isCurrentDetail(version) {
    return elements.dialog.open && version === dialogState.version;
}

function renderEvolutionNode(node, activeName) {
    const current = node.name === activeName
        ? " evolution-current"
        : "";

    const image = escapeHtml(getEvolutionImage(node.id));
    const name = escapeHtml(localizedPokemonName(node));

    return evolutionNodeTemplate(current, image, name);
}

function renderEvolutionBranch(node, activeName) {
    const children = node.children.map(child =>
        renderEvolutionBranch(child, activeName)
    ).join("");

    const branch = children
        ? evolutionChildrenTemplate(children)
        : "";

    const nodeHtml = renderEvolutionNode(node, activeName);

    return evolutionBranchTemplate(nodeHtml, branch);
}

async function loadDialogEvolution(pokemon, content, version) {
    content.innerHTML = evolutionLoadingTemplate();
    try {
        const chain = await fetchEvolution(pokemon);
        if (!isCurrentDetail(version)) return;
        const tree = renderEvolutionBranch(chain, pokemon.name);
        content.innerHTML = evolutionDetailTemplate(tree);}
        catch {
        if (isCurrentDetail(version)) content.innerHTML = evolutionErrorTemplate();
    }
}

function selectDetailTab(tab) {
    dialogState.tab = tab;
    renderActiveTab();
}

function moveDialog(direction) {
    const count = dialogState.pokemon.length;
    if (count < 2) return;
    dialogState.index = (dialogState.index + direction + count) % count;
    renderDialog();
    const selector = direction < 0 ? '[data-id="prev-button"]' : '[data-id="next-button"]';
    elements.dialog.querySelector(selector).focus();
}

function handleDialogClick(event) {
    if (event.target === elements.dialog) return elements.dialog.close();
    const tab = event.target.closest("[data-tab]");
    if (tab) return selectDetailTab(tab.dataset.tab);
    const action = event.target.closest("[data-action]")?.dataset.action;
    if (action === "close") elements.dialog.close();
    if (action === "previous") moveDialog(-1);
    if (action === "next") moveDialog(1);
    if (action === "retry-evolution") selectDetailTab("evolution");
}

function handleDialogKeydown(event) {
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
        event.preventDefault();
        moveDialog(event.key === "ArrowLeft" ? -1 : 1);
    }
}

function handleDialogClosed() {
    dialogState.version++;
    document.body.classList.remove("dialog-open");
    if (dialogState.opener?.isConnected) dialogState.opener.focus();
}
