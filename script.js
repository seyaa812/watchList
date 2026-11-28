const input = document.getElementById('movieInput');
const button = document.getElementById('addBtn');
const list = document.getElementById('movieList');
const randomBtn = document.getElementById('randomBtn');
const randomResult = document.getElementById('randomResult');
const filmsWatched = document.getElementById('filmsWatched');
const clearBtn = document.getElementById('clearBtn');
const confirmModal = document.getElementById('confirmModal');
const confirmClearBtn = document.getElementById('confirmClearBtn');
const declineClearBtn = document.getElementById('declineClearBtn');
const categorySelect = document.getElementById('categorySelect');
const searchInput = document.getElementById('searchInput');
const suggestions = document.getElementById('suggestions');

let movies = JSON.parse(localStorage.getItem('myMovies')) || [];

input.addEventListener('keypress', function(event) {
    if (event.key === 'Enter') {
        button.click();
    }
});

button.addEventListener('click', function() {
    if (input.value.trim() === '') return;
    movies.push({ title: input.value, watched: false, category: categorySelect.value });
    input.value = '';
    saveAndRender();
});

searchInput.addEventListener('input', function() {
    saveAndRender();
});


function saveAndRender() {
    localStorage.setItem('myMovies', JSON.stringify(movies));
    list.innerHTML = '';
    const searchText = searchInput.value.toLowerCase();


    movies.forEach(function(movie, index) {
         if (!movie.title.toLowerCase().includes(searchText)) return;
        const li = document.createElement('li');
        
                const infoDiv = document.createElement('div');
        infoDiv.className = 'movie-info';

        if (movie.poster) {
            const img = document.createElement('img');
            img.src = movie.poster;
            img.className = 'poster';
            infoDiv.appendChild(img);
        }

        const span = document.createElement('span');
        span.textContent = '[' + (movie.category || 'Фильм') + '] ' + movie.title;
        if (movie.watched) {
            span.style.textDecoration = 'line-through';
            span.style.opacity = '0.5';
        }
        span.addEventListener('click', function() {
            movies[index].watched = !movies[index].watched;
            saveAndRender();
        });

        infoDiv.appendChild(span);


        const moviesWatchedCount = movies.filter(function(m) {
            return m.watched;
        }).length;

        filmsWatched.textContent = 'Просмотрено фильмов: ' + moviesWatchedCount + ' из ' + movies.length;

        const delBtn = document.createElement('button');
        delBtn.textContent = '❌';
        delBtn.className = 'delete-btn';
        delBtn.addEventListener('click', function() {
            movies.splice(index, 1);
            saveAndRender();
        });

        li.appendChild(infoDiv);
        li.appendChild(delBtn);
        list.appendChild(li);
    });
}

clearBtn.addEventListener('click', function() {
    confirmModal.classList.remove('hidden');
});

confirmClearBtn.addEventListener('click', function() {
    movies = [];
    confirmModal.classList.add('hidden');
    saveAndRender();
});

declineClearBtn.addEventListener('click', function() {
    confirmModal.classList.add('hidden');
});


randomBtn.addEventListener('click', function() {
    const unwatched = movies.filter(function(movie) {
        return !movie.watched;
    });

    if (unwatched.length === 0) {
        randomResult.textContent = 'Нет непросмотренных фильмов!';
        return;
    }

    const randomIndex = Math.floor(Math.random() * unwatched.length);
    randomResult.textContent = 'Сегодня смотрим: ' + unwatched[randomIndex].title + ' 🍿';
});

const API_KEY = 'ef10f4ad6348559562e3edff907edfb4';

async function searchMovies(query) {
        const url = new URL('https://api.themoviedb.org');
    url.pathname = '/3/search/multi';
    url.search = 'api_key=' + API_KEY + '&language=ru-RU&query=' + query;


    const response = await fetch(url);
    const data = await response.json();
    console.log(data.results);
    return data.results;
}

input.addEventListener('input', async function() {
    const query = input.value.trim();
    if (query.length < 2) {
        suggestions.innerHTML = '';
        return;
    }

    const results = await searchMovies(query);
    suggestions.innerHTML = '';

    results.slice(0, 5).forEach(function(item) {
        const title = item.title || item.name;
        if (!title) return;

        const year = (item.release_date || item.first_air_date || '').slice(0, 4);
                const posterUrl = item.poster_path 
            ? 'https://image' + '.tmdb.org/t/p/w92' + item.poster_path 
            : '';


        const li = document.createElement('li');
        li.innerHTML = (posterUrl ? `<img src="${posterUrl}" class="poster">` : '') +
                       `<span>${title} ${year ? '(' + year + ')' : ''}</span>`;

        li.addEventListener('click', function() {
            movies.push({
                title: title + (year ? ' (' + year + ')' : ''),
                watched: false,
                category: item.media_type === 'tv' ? 'Сериал' : 'Фильм',
                poster: posterUrl
            });
            input.value = '';
            suggestions.innerHTML = '';
            saveAndRender();
        });

        suggestions.appendChild(li);
    });
});


saveAndRender();
