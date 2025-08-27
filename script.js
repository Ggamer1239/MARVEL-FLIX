document.addEventListener('DOMContentLoaded', () => {
    // --- SELETORES DE ELEMENTOS ---
    const movieSearchInput = document.getElementById('movie-search');
    const movieResultsContainer = document.getElementById('movie-results');
    const seriesSearchInput = document.getElementById('series-search');
    const seriesResultsContainer = document.getElementById('series-results');
    const themeToggle = document.getElementById('theme-toggle');
    const body = document.body;
    const charactersListContainer = document.getElementById('characters-list-container');
    const showMoreCharactersBtn = document.getElementById('show-more-characters');
    const phasesContainer = document.getElementById('phases-container');
    const timelineContainer = document.getElementById('timeline-container');

    // Modais
    const characterModal = document.getElementById('character-modal');
    const movieSeriesModal = document.getElementById('movie-series-modal');
    const choiceModal = document.getElementById('choice-modal');
    const modalInfo = document.getElementById('modal-info');
    const movieSeriesInfo = document.getElementById('movie-series-info');
    const choiceOptions = document.getElementById('choice-options');

    // Busca Flutuante
    const floatingSearchBtn = document.getElementById('floating-search-button');
    const floatingSearchBar = document.getElementById('floating-search-bar');
    const generalSearchInput = document.getElementById('general-search-input');
    const closeSearchBtn = document.getElementById('close-search-button');

    // Recomendador
    const recommendationButtons = document.querySelectorAll('.option-button');
    const generateRecsBtn = document.getElementById('generate-recommendations');
    const recommendationsResults = document.getElementById('recommendations-results');

    // --- ESTADO DA APLICAÇÃO ---
    let allCharactersShown = false;
    const initialCharacterNames = ["Homem de Ferro", "Capitão América", "Thor", "Hulk", "Viúva Negra", "Gavião Arqueiro"];

    // --- FUNÇÕES DE RENDERIZAÇÃO ---

    // Renderiza cards de filmes ou séries
    function renderGenericCards(items, container) {
        container.innerHTML = '';
        if (items.length === 0) {
            // Removido o <p> de "Nenhum resultado encontrado."
            // O contêiner ficará vazio se não houver resultados.
            return;
        }
        items.forEach(item => {
            const card = document.createElement('div');
            card.className = 'result-card';
            card.innerHTML = `
                <h3>${item.title}</h3>
                <p><strong>Ano:</strong> ${item.year}</p>
                ${item.rating ? `<p><strong>Nota:</strong> ${item.rating}</p>` : ''}
                <p>${item.description}</p>
            `;
            card.addEventListener('click', () => showMovieSeriesModal(item));
            container.appendChild(card);
        });
    }

    // Renderiza a lista de personagens (SEM IMAGENS)
    function renderCharacterList(characters) {
        charactersListContainer.innerHTML = '';
        characters.forEach(character => {
            const card = document.createElement('div');
            card.className = 'character-card';
            card.innerHTML = `
                <h4>${character.name}</h4>
            `;
            card.addEventListener('click', () => showCharacterModal(character));
            charactersListContainer.appendChild(card);
        });
    }

    // Renderiza as fases do UCM
    function renderPhases() {
        phasesContainer.innerHTML = '';
        data.fases.forEach(fase => {
            const faseCard = document.createElement('div');
            faseCard.className = 'fase-card';
            const filmesHTML = fase.filmes.map(filme =>
                `<li data-id="${filme.id}">${filme.titulo}</li>`
            ).join('');
            faseCard.innerHTML = `<h3>${fase.titulo}</h3><ul>${filmesHTML}</ul>`;

            faseCard.querySelectorAll('li').forEach(li => {
                li.addEventListener('click', () => {
                    const id = li.dataset.id;
                    const item = findItemById(id);
                    if (item) showMovieSeriesModal(item);
                });
            });
            phasesContainer.appendChild(faseCard);
        });
    }

    // Renderiza a linha do tempo cronológica
    function renderTimeline() {
        timelineContainer.innerHTML = '';
        data.timelineOrder.forEach((id, index) => {
            const item = findItemById(id);
            if(item) {
                const side = index % 2 === 0 ? 'left' : 'right';
                const timelineItem = document.createElement('div');
                timelineItem.className = `timeline-item ${side}`;
                timelineItem.innerHTML = `
                    <div class="timeline-content">
                        <h4>${item.title} (${item.year})</h4>
                        <p>${item.description}</p>
                    </div>
                `;
                timelineItem.addEventListener('click', () => showMovieSeriesModal(item));
                timelineContainer.appendChild(timelineItem);
            }
        });
    }


    // --- FUNÇÕES DE MODAL ---

    function showModal(modalElement) {
        modalElement.classList.add('active');
    }
    function closeModal(modalElement) {
        modalElement.classList.remove('active');
    }

    function showCharacterModal(character) {
        modalInfo.innerHTML = `
            <h3>${character.name}</h3>
            <p><strong>Interpretado por:</strong> ${character.actor}</p>
            <p><strong>Biografia:</strong> ${character.description}</p>
            <p><strong>Aparições:</strong> ${character.appearances.join(', ')}</p>
        `;
        showModal(characterModal);
    }

    function showMovieSeriesModal(item) {
        movieSeriesInfo.innerHTML = `
            <h3>${item.title} (${item.year})</h3>
            ${item.director ? `<p><strong>Direção:</strong> ${Array.isArray(item.director) ? item.director.join(', ') : item.director}</p>` : ''}
            ${item.actors ? `<p><strong>Elenco Principal:</strong> ${item.actors.join(', ')}</p>` : ''}
            <p><strong>Sinopse:</strong> ${item.detailedSynopsis}</p>
            ${item.rating ? `<p><strong>Nota Mundial:</strong> ${item.rating} / 10</p>` : ''}
        `;
        showModal(movieSeriesModal);
    }

    function showChoiceModal(results) {
        choiceOptions.innerHTML = '';
        results.forEach(result => {
            const button = document.createElement('button');
            button.textContent = `${result.item.title || result.item.name} (${result.type})`;
            button.onclick = () => {
                closeModal(choiceModal);
                if (result.type === 'personagem') {
                    showCharacterModal(result.item);
                } else {
                    showMovieSeriesModal(result.item);
                }
            };
            choiceOptions.appendChild(button);
        });
        showModal(choiceModal);
    }

    // --- LÓGICA DE EVENTOS ---

    // Fechar modais
    document.querySelectorAll('.modal .close-button').forEach(btn => {
        btn.addEventListener('click', () => closeModal(btn.closest('.modal')));
    });
    window.addEventListener('click', (event) => {
        if (event.target.classList.contains('modal')) {
            closeModal(event.target);
        }
    });

    // Tema claro/escuro
    themeToggle.addEventListener('click', () => {
        body.classList.toggle('dark-mode');
        themeToggle.innerHTML = body.classList.contains('dark-mode') ? '<i class="fas fa-sun"></i>' : '<i class="fas fa-moon"></i>';
    });

    // Pesquisa de Filmes e Séries
    movieSearchInput.addEventListener('input', (e) => {
        const query = e.target.value.toLowerCase();
        const filtered = data.movies.filter(m => m.title.toLowerCase().includes(query));
        renderGenericCards(filtered, movieResultsContainer);
    });
    seriesSearchInput.addEventListener('input', (e) => {
        const query = e.target.value.toLowerCase();
        const filtered = data.series.filter(s => s.title.toLowerCase().includes(query));
        renderGenericCards(filtered, seriesResultsContainer);
    });

    // Lógica de Personagens (Ver Mais / Ver Menos)
    showMoreCharactersBtn.addEventListener('click', () => {
        allCharactersShown = !allCharactersShown;
        if (allCharactersShown) {
            renderCharacterList(data.characters);
            showMoreCharactersBtn.textContent = 'Ver Menos Personagens';
        } else {
            const initialCharacters = data.characters.filter(c => initialCharacterNames.includes(c.name));
            renderCharacterList(initialCharacters);
            showMoreCharactersBtn.textContent = 'Ver Mais Personagens';
        }
    });

    // Lógica da Busca Flutuante
    floatingSearchBtn.addEventListener('click', () => floatingSearchBar.classList.remove('hidden'));
    closeSearchBtn.addEventListener('click', () => floatingSearchBar.classList.add('hidden'));
    generalSearchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            const query = e.target.value.toLowerCase();
            if (query.length < 2) return;

            const movieResults = data.movies.filter(i => i.title.toLowerCase().includes(query)).map(i => ({ item: i, type: 'filme' }));
            const seriesResults = data.series.filter(i => i.title.toLowerCase().includes(query)).map(i => ({ item: i, type: 'série' }));
            const charResults = data.characters.filter(i => i.name.toLowerCase().includes(query)).map(i => ({ item: i, type: 'personagem' }));

            const allResults = [...movieResults, ...seriesResults, ...charResults];

            if (allResults.length === 1) {
                const result = allResults[0];
                if (result.type === 'personagem') showCharacterModal(result.item);
                else showMovieSeriesModal(result.item);
            } else if (allResults.length > 1) {
                showChoiceModal(allResults);
            } else {
                alert('Nenhum resultado encontrado.');
            }
            generalSearchInput.value = '';
            floatingSearchBar.classList.add('hidden');
        }
    });

    // Lógica do Recomendador
    recommendationButtons.forEach(button => {
        button.addEventListener('click', () => button.classList.toggle('active'));
    });

    generateRecsBtn.addEventListener('click', () => {
        const selectedTags = [...document.querySelectorAll('.option-button.active')].map(btn => btn.dataset.tag);

        if (selectedTags.length === 0) {
            recommendationsResults.innerHTML = '<p>Por favor, selecione pelo menos uma preferência.</p>';
            return;
        }

        const allContent = [...data.movies, ...data.series];
        const recommendations = allContent.filter(item => {
            return selectedTags.every(tag => item.tags && item.tags.includes(tag));
        });

        if (recommendations.length === 0) {
            recommendationsResults.innerHTML = '<p>Nenhuma recomendação encontrada com as tags selecionadas. Tente uma combinação diferente.</p>';
        } else {
            renderGenericCards(recommendations, recommendationsResults);
        }
    });


    // --- FUNÇÕES AUXILIARES ---
    function findItemById(id) {
        return data.movies.find(item => item.id === id) || data.series.find(item => item.id === id);
    }


    // --- INICIALIZAÇÃO DA PÁGINA ---
    function initialize() {
        // Renderiza os 6 personagens iniciais
        const initialCharacters = data.characters
            .filter(c => initialCharacterNames.includes(c.name))
            .sort((a, b) => initialCharacterNames.indexOf(a.name) - initialCharacterNames.indexOf(b.name));
        renderCharacterList(initialCharacters);

        renderPhases();
        renderTimeline();
        renderGenericCards([], movieResultsContainer); // Inicia vazio
        renderGenericCards([], seriesResultsContainer); // Inicia vazio
    }

    initialize();
});