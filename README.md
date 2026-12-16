Erwin Obojkovitts

# Pokédex

A responsive Pokédex built with HTML, CSS and vanilla JavaScript as part of the Developer Akademie API module. No frameworks, package installation or API key are needed.

## Run locally

1. Open the project folder in VS Code.
2. Install the **Live Server** extension if needed.
3. Right-click `index.html` and choose **Open with Live Server**.

An internet connection is required to retrieve Pokémon data and artwork.

## Features

- Loads 30 Pokémon on startup; six more can be loaded using the Load More button, for a total of 36 Pokémon.
- Fetches data from PokéAPI before rendering, with a loading indicator and a retry option.
- Caches API responses in memory and compact Pokémon records in local browser storage.
- Searches the currently loaded Pokémon by name (minimum three characters). Clearing the search field restores the collection.
- Type-colored cards, accessible buttons and lazy-loaded images.
- Click a card to view information, base stats and the evolution chain. Evolution data is fetched only when the corresponding tab is opened.
- Navigate with buttons or left/right arrow keys. Escape, the close button and clicking the backdrop close the dialog.
- Responsive layout down to 320 px.

## Technology and data

- HTML5, CSS3 and JavaScript
- [PokéAPI](https://pokeapi.co/)
- Pokémon data and artwork are provided by PokéAPI and its sprite repository. Pokémon names are displayed in German. Pokémon and related artwork belong to their respective rights holders. This is a fan-made educational project, not an official Pokémon product.
- The visual layout and interface code were created for this project.

