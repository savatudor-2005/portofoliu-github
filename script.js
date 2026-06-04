let proiecteAfisate = []; 
let listaActiva = [];     
let indexCurent = 0;      
const LIMITA_PAGINARE = 6; 

async function loadRepos() {
  const username = document.getElementById('username').value.trim();
  const mesaj = document.getElementById('mesaj');
  const grid = document.getElementById('repos');
  const spinner = document.getElementById('loading-spinner');
  const filterContainer = document.getElementById('filter-container');
  const filterInput = document.getElementById('filter-input');
  const loadMoreBtn = document.getElementById('load-more-btn');

  if (!username) {
    mesaj.textContent = 'Te rog introdu un username.';
    return;
  }

  mesaj.textContent = '';
  grid.innerHTML = '';
  filterContainer.style.display = 'none';
  filterInput.value = '';
  loadMoreBtn.style.display = 'none';
  spinner.style.display = 'block';

  try {
    const res = await fetch(`https://api.github.com/users/${username}/repos?per_page=100`);

    if (!res.ok) throw new Error('Eroare HTTP sau API');

    let repos = await res.json();

    repos = repos.filter(repo => repo.fork === false);
    repos.sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at));

    if (repos.length < 3) {
      mesaj.innerHTML = `Acest utilizator are puține proiecte originale. <br> <strong>Iată și o listă locală:</strong>`;
      try {
        const localRes = await fetch('proiecte.json');
        if (localRes.ok) {
          const localRepos = await localRes.json();
          repos = repos.concat(localRepos);
        }
      } catch (err) {
        console.error("Eroare la JSON", err);
      }
    }

    spinner.style.display = 'none';

    if (repos.length > 0) {
      filterContainer.style.display = 'block';
      proiecteAfisate = repos;
      listaActiva = repos;
      indexCurent = 0;
      
      randeazaPaginare();
    } else {
      mesaj.textContent = 'Utilizatorul nu are repository-uri publice create de el.';
    }

  } catch (e) {
    spinner.style.display = 'none';
    mesaj.innerHTML = '<span style="color: #d9534f; font-weight: bold;">Ups! Nu am putut încărca proiectele momentan.</span>';
  }
}

function randeazaPaginare() {
  const grid = document.getElementById('repos');
  const loadMoreBtn = document.getElementById('load-more-btn');

  const felieProiecte = listaActiva.slice(indexCurent, indexCurent + LIMITA_PAGINARE);
  
  afiseazaProiecte(felieProiecte, grid);

  indexCurent += LIMITA_PAGINARE;

  if (indexCurent < listaActiva.length) {
    loadMoreBtn.style.display = 'inline-block';
  } else {
    loadMoreBtn.style.display = 'none';
  }
}

function incarcaMaiMulte() {
  randeazaPaginare();
}

function filtreazaInTimpReal() {
  const termen = document.getElementById('filter-input').value.toLowerCase();
  const grid = document.getElementById('repos');
  const loadMoreBtn = document.getElementById('load-more-btn');
  
  listaActiva = proiecteAfisate.filter(repo => {
    const limbaj = (repo.language || "").toLowerCase();
    const nume = (repo.name || "").toLowerCase();
    return limbaj.includes(termen) || nume.includes(termen);
  });

  grid.innerHTML = '';
  indexCurent = 0;
  loadMoreBtn.style.display = 'none';
  
  randeazaPaginare(); 
}

function afiseazaProiecte(lista, grid) {
  lista.forEach(function(repo) {
    var card = document.createElement('div');
    card.className = 'repo-card';
    card.innerHTML =
      '<h3>' + escHtml(repo.name) + '</h3>' +
      '<p>' + escHtml(repo.description || 'Fără descriere disponibilă.') + '</p>' +
      '<div class="repo-info">' +
        '<span>⭐ ' + (repo.stargazers_count || 0) + '</span>' +
        '<span>🍴 ' + (repo.forks_count || 0) + '</span>' +
        '<span>💻 ' + escHtml(repo.language || 'N/A') + '</span>' +
      '</div>' +
      '<a href="' + (repo.html_url || '#') + '" target="_blank">Vezi pe GitHub</a>';
    grid.appendChild(card);
  });
}

function escHtml(str) {
  return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

document.getElementById('username').addEventListener('keydown', function(e) {
  if (e.key === 'Enter') loadRepos();
});