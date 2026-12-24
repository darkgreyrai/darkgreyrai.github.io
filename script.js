/* Load the HTML files from ./assets/pages into their section */

class PageLoader extends HTMLElement {
  getPageName() {
    return this.getAttribute('page');
  }

  async connectedCallback() {
    if (this.dataset.loaded) return;
    this.dataset.loaded = 'true';

    const name = this.getPageName();
    if (!name) return;

    try {
      const response = await fetch(`./assets/pages/${name}.html`);
      if (!response.ok) throw new Error(`Could not load ${name}.html (${response.status})`);
      this.innerHTML = await response.text();
      this.dispatchEvent(new CustomEvent('page:loaded', { bubbles: true }));
    } catch (error) {
      console.error(error);
      this.innerHTML = `<p>Could not load <b>${name}.html</b>. If you opened index.html directly, use a local server (VS Code Live Server, or run <code>python -m http.server</code>).</p>`;
    }
  }
}

['home', 'comission', 'info', 'links'].forEach(name => {
  customElements.define(`${name}-page`, class extends PageLoader {
    getPageName() {
      return name;
    }
  });
});

/* Theme Selector */

const themes = {
  dragon: {
    '--color-white': '#F5F5F5',
    '--color-light': '#C2F7FF',
    '--color-main': '#505FEB',
    '--color-secondary': '#333AA5',
    '--color-accent': '#293097',
    '--color-dark': '#202678',
    '--color-black': '#202020',
    '--color-heading': '#505FEB'
  },
  dog: {
    '--color-white': '#F9F3EF',
    '--color-light': '#F4EDE9',
    '--color-main': '#F9F3EF',
    '--color-secondary': '#D2C1B6',
    '--color-accent': '#456882',
    '--color-dark': '#1B3C53',
    '--color-black': '#202020',
    '--color-heading': '#202020'
  },
  deer: {
    '--color-white': '#FFEDD8',
    '--color-light': '#E9CEB0',
    '--color-main': '#904928',
    '--color-secondary': '#783C21',
    '--color-accent': '#51210F',
    '--color-dark': '#241008',
    '--color-black': '#202020',
    '--color-heading': '#904928'
  },
  zombie: {
    '--color-white': '#E9E9E9',
    '--color-light': '#DBD3E5',
    '--color-main': '#ADBD7D',
    '--color-secondary': '#829350',
    '--color-accent': '#797D64',
    '--color-dark': '#312740',
    '--color-black': '#202020',
    '--color-heading': '#312740'
  }
};

const themeOrder = ['dragon', 'dog', 'deer', 'zombie'];
let currentTheme = 'dragon';

function applyTheme(name) {
  const root = document.documentElement;
  const theme = themes[name];
  Object.keys(theme).forEach(property => {
    root.style.setProperty(property, theme[property]);
  });
}

function getNextTheme() {
  const currentIndex = themeOrder.indexOf(currentTheme);
  return themeOrder[(currentIndex + 1) % themeOrder.length];
}

function updateThemeButton() {
  const button = document.getElementById('themeToggleBtn');
  if (!button) return;
  const nextTheme = getNextTheme();
  const labelMap = {
    dragon: 'Dragon Theme',
    dog: 'Dog Theme',
    deer: 'Deer Theme',
    zombie: 'Zombie Theme'
  };
  // Update the accessible label only, never the visible content.
  button.setAttribute('aria-label', `Switch to ${labelMap[nextTheme] || 'next theme'}`);
}

function swColor() {
  currentTheme = getNextTheme();
  applyTheme(currentTheme);
  updateThemeButton();
}

const themeButton = document.getElementById('themeToggleBtn');
if (themeButton) {
  themeButton.addEventListener('click', swColor);
}

window.addEventListener('load', function() {
  applyTheme(currentTheme);
  updateThemeButton();
});

/* Collapse / expand the left bar */

const leftBar = document.querySelector('.leftBar');
const barToggle = document.querySelector('.barToggle');
let setCollapsed = () => {};

if (leftBar && barToggle) {
  const icon = barToggle.querySelector('img');
  const CHEVRON_RIGHT =
    'https://cdn.jsdelivr.net/npm/lucide-static@0.460.0/icons/chevron-right.svg';
  const CHEVRON_LEFT =
    'https://cdn.jsdelivr.net/npm/lucide-static@0.460.0/icons/chevron-left.svg';

  setCollapsed = collapsed => {
    leftBar.classList.toggle('collapsed', collapsed);
    const label = collapsed ? 'Show navigation' : 'Hide navigation';

    icon.src = collapsed ? CHEVRON_LEFT : CHEVRON_RIGHT;
    icon.alt = label;
    barToggle.setAttribute('aria-label', label);
    barToggle.setAttribute('aria-expanded', String(!collapsed));
  };

  // The whole bar toggles, except clicks on the nav/theme buttons.
  leftBar.addEventListener('click', event => {
    if (event.target.closest('.btnBar, a')) return;
    setCollapsed(!leftBar.classList.contains('collapsed'));
  });
}

/* Switch sections without leaving index.html */

function showTab(name) {
  document.querySelectorAll('main .content-row').forEach(section => {
    section.classList.toggle('active', section.id === 'tab-' + name);
  });

  document.querySelectorAll('.containerBtn a[data-tab]').forEach(link => {
    link.classList.toggle('active', link.dataset.tab === name);
  });

  const activeSection = document.getElementById('tab-' + name);
  if (activeSection) {
    activeSection.classList.remove('page-enter');
    void activeSection.offsetWidth;
    activeSection.classList.add('page-enter');
  }

  window.scrollTo(0, 0);
}

// Nav clicks always switch tabs directly. Relying only on `hashchange` breaks
// when the URL already has the matching hash (the event never fires).
document.querySelectorAll('.containerBtn a[data-tab]').forEach(link => {
  link.addEventListener('click', event => {
    event.preventDefault();
    const name = link.dataset.tab;

    if (window.location.hash.slice(1) !== name) {
      // Changing the hash triggers `hashchange`, which calls showTab.
      window.location.hash = name;
    } else {
      showTab(name);
    }

    // On mobile, close the bar after picking a tab so it doesn't cover the page.
    if (window.matchMedia('(max-width: 820px)').matches) {
      setCollapsed(true);
    }
  });
});

const TABS = ['home', 'comission', 'info', 'links'];

function showTabFromHash() {
  const name = window.location.hash.slice(1);
  showTab(TABS.includes(name) ? name : 'home');
}

document.addEventListener('DOMContentLoaded', () => {
  try {
    history.replaceState(null, '', window.location.pathname + window.location.search);
  } catch {
    // Ignore browsers that block replaceState (e.g. some file:// setups).
  }
  showTab('home');
});

window.addEventListener('hashchange', showTabFromHash);

/* Avatars */

const images = [
    "https://i.imgur.com/oJjxLAK.png",     // Dog
    "https://i.imgur.com/mWzDajl.png",     // Darkon
    "https://i.imgur.com/1fXFGYN.png",     // Nebulon
    "https://i.imgur.com/MchxPVW.png",     // Rogy
    "https://i.imgur.com/arJzBCL.png",     // Rygar
    "https://i.imgur.com/0mRuaJu.png",     // Deer
    "https://i.imgur.com/L0fGFwe.png",     // Zombie Dog
    "https://i.imgur.com/ztXYTuU.png",     // Darkon
    "https://i.imgur.com/AYw6AOp.png",     // Deer
    "https://i.imgur.com/kQMQeeu.png",     // Dog
    "https://i.imgur.com/PPHGk2k.png",     // Nebulon
    "https://i.imgur.com/EDMVBcA.png",     // Rogy
    "https://i.imgur.com/sQGoQha.png",     // Rygar
    "https://i.imgur.com/wDGXV5u.png",     // Zombie Dog
]

const texts = [
    "'I should get some nuggies.. I'm hungry....'",
    "'*BAKR BRAK BARK BRK RRRRRFFF RRRRRFFF* oh shit sorry.....'",
    "'I mean look, not everything has be violen- Oh god.'",
    "'*bite your leg* Oh sorry...'",
    "'Did you know that in Super Sm- wait I can'y that.'",
    "'Must I do everything in here!?'",
    "':steam_happi:'",
    "'Ouch, right in the gut..! God damnit Deer!'",
]

function randomizeHomePage() {
  const elementImg = document.getElementById("avatar-random");
  if (elementImg) {
    const randomInd = Math.floor(Math.random() * images.length);
    elementImg.src = images[randomInd];
  }

  const elementTxt = document.getElementById("text-random");
  if (elementTxt) {
    const randomIndTxt = Math.floor(Math.random() * texts.length);
    elementTxt.textContent = texts[randomIndTxt];
  }
}

document.addEventListener("page:loaded", randomizeHomePage);

/* Mousetraps */

Mousetrap.bind('z o n i a', function() {
    weird.play();
    alert("She does the work here. You should know her someday.");
});

Mousetrap.bind('d a r k o n', function() {
    weird.play();
    alert("The heck you are poking me? Wanna fight?");
});

Mousetrap.bind('d e e r', function() {
    weird.play();
    alert("Alright.. now you have done it.");
});

Mousetrap.bind('n e b u l o n', function() {
    weird.play();
    alert("*sad plushies noises* (You messed all of his stars alignment.)");
});

Mousetrap.bind('r y g a r', function() {
    weird.play();
    alert("H-hey! Don't touch my turbines please.. they will break!");
});

Mousetrap.bind('r o g y', function() {
    weird.play();
    alert("Buddy hey.. my belly is not a balloon...");
});

Mousetrap.bind('n e s h', function() {
    yay.play();
    alert("He has autism.. I like him. Hi Nesh!");
});

Mousetrap.bind('s n y w y', function() {
    yay.play();
    alert("Hi Snywy! Oh wait, let me do one thing..");
    window.location.href = 'https://realsnywy.github.io';
});

/* Mousetrap easter egg: p a w */

const eggImg = document.createElement('img');
eggImg.className = 'pawb';
eggImg.src = 'https://i.imgur.com/L8tv2vf.png';
eggImg.alt = '';
document.body.appendChild(eggImg);

const vineBoomSrc = './assets/sounds/vine-boom-low-quality.mp3';

const vineBoomPreload = new Audio(vineBoomSrc);
vineBoomPreload.preload = 'auto';

let eggAnim = null;

Mousetrap.bind('p a w', () => {
    const sfx = new Audio(vineBoomSrc);
    sfx.volume = 0.6;
    sfx.play();

    if (eggAnim) eggAnim.cancel();

    eggAnim = eggImg.animate(
        [
            { opacity: 1 },
            { opacity: 1, offset: 0.15 },
            { opacity: 0 }
        ],
        { duration: 1200, easing: 'ease-out' }
    );
});