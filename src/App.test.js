import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import i18n from './i18n';
import App from './App';
import enBlog from './i18n/locales/en/blog.json';
import frBlog from './i18n/locales/fr/blog.json';

// No network in tests, whichever HTTP client the components use.
// Plain functions: Create React App resets jest.fn() implementations before each test.
jest.mock('axios', () => ({
  __esModule: true,
  default: { get: () => Promise.resolve({ data: [] }) },
}), { virtual: true });
global.fetch = () => Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve([]) });

// Order of the posts in the URLs: /blog/0 to /blog/7. Append only: addresses must not move.
const POSTS = ['polly', 'thesis', 'f1tenth', 'homeAssistant', 'drone', 'roscar', 'sacmi', 'graduation'];
// Order on the blog page and for Previous / Next: newest first.
const DISPLAY = ['graduation', 'polly', 'thesis', 'f1tenth', 'homeAssistant', 'drone', 'roscar', 'sacmi'];
const address = (key) => `/blog/${POSTS.indexOf(key)}`;

const setBrowserLanguages = (languages) => {
  Object.defineProperty(window.navigator, 'languages', { value: languages, configurable: true });
  Object.defineProperty(window.navigator, 'language', { value: languages[0], configurable: true });
};

// changeLanguage() without argument runs the same detection as a page load.
const visit = async (url, { languages = ['en'], stored } = {}) => {
  localStorage.clear();
  if (stored) localStorage.setItem('i18nextLng', stored);
  setBrowserLanguages(languages);
  window.history.pushState({}, '', url);
  await act(async () => {
    await i18n.changeLanguage();
  });
};

const open = async (url, options) => {
  await visit(url, options);
  render(<App />);
  // Any level: /blog has no h1 once its card titles are h3.
  await screen.findAllByRole('heading');
};

const next = () => screen.queryByRole('link', { name: /Next|Suivant/ });
const previous = () => screen.queryByRole('link', { name: /Previous|Précédent/ });
const title = () => screen.getByRole('heading', { level: 1 }).textContent;

test('home page shows the owner name as its main heading', async () => {
  await open('/');
  expect(screen.getByRole('heading', { level: 1, name: 'Nicolas Ivan Cridlig' })).toBeInTheDocument();
});

describe('language detection', () => {
  test.each([
    ['fr-FR browser', '/', { languages: ['fr-FR', 'fr'] }, 'fr'],
    ['en-US browser', '/', { languages: ['en-US', 'en'] }, 'en'],
    ['unsupported language', '/', { languages: ['de-DE'] }, 'en'],
    ['stored fr-FR from an earlier visit', '/', { languages: ['en-US'], stored: 'fr-FR' }, 'fr'],
    ['?lng=fr over an English browser', '/?lng=fr', { languages: ['en-US'] }, 'fr'],
    ['?lng=en over a French browser', '/?lng=en', { languages: ['fr-FR'], stored: 'fr' }, 'en'],
    ['?lng=fr-FR', '/?lng=fr-FR', { languages: ['en-US'] }, 'fr'],
  ])('%s', async (_name, url, options, expected) => {
    await visit(url, options);
    expect(i18n.language).toBe(expected);
    expect(document.documentElement.lang).toBe(expected);
  });

  test('<html lang> is set by the initial load, without any language change', () => {
    localStorage.clear();
    setBrowserLanguages(['fr-FR']);
    window.history.pushState({}, '', '/');
    document.documentElement.lang = 'en';
    jest.isolateModules(() => {
      require('./i18n');
    });
    expect(document.documentElement.lang).toBe('fr');
  });
});

test('language button switches a fr-FR browser to English on the first click, and back', async () => {
  await open('/blog', { languages: ['fr-FR', 'fr'] });
  expect(screen.getByText(frBlog.polly.title)).toBeInTheDocument();

  fireEvent.click(screen.getByText('EN'));
  expect(await screen.findByText(enBlog.polly.title)).toBeInTheDocument();
  expect(document.documentElement.lang).toBe('en');

  fireEvent.click(screen.getByRole('button', { name: 'FR : passer en français' }));
  expect(await screen.findByText(frBlog.polly.title)).toBeInTheDocument();
  expect(document.documentElement.lang).toBe('fr');
});

describe('blog posts', () => {
  test('Next leads from the newest post to the oldest, in display order', async () => {
    const last = DISPLAY.length - 1;
    await open(address(DISPLAY[0]));
    expect(previous()).toBeNull();
    for (let i = 0; i < last; i++) {
      expect(title()).toBe(enBlog[DISPLAY[i]].title);
      expect(next()).toHaveAttribute('href', address(DISPLAY[i + 1]));
      fireEvent.click(next());
    }
    expect(window.location.pathname).toBe(address(DISPLAY[last]));
    expect(title()).toBe(enBlog[DISPLAY[last]].title);
    expect(next()).toBeNull();
    expect(previous()).toHaveAttribute('href', address(DISPLAY[last - 1]));
  });

  test('existing posts keep their addresses, and the new one is appended', async () => {
    expect(POSTS.slice(0, 7).map(address)).toEqual([0, 1, 2, 3, 4, 5, 6].map((i) => `/blog/${i}`));
    for (const key of ['polly', 'sacmi', 'graduation']) {
      await open(address(key));
      expect(title()).toBe(enBlog[key].title);
      cleanup();
    }
  });

  test('the blog page lists the posts newest first, each linking to its own address', async () => {
    await open('/blog');
    const titles = screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent);
    expect(titles).toEqual(DISPLAY.map((key) => enBlog[key].title));
    const links = screen.getAllByRole('link', { name: /Read more/ }).map((a) => a.getAttribute('href'));
    expect(links).toEqual(DISPLAY.map(address));
  });

  test('the graduation post links to the thesis and shows its three photos', async () => {
    await open(address('graduation'));
    expect(screen.getByRole('link', { name: /download the full thesis/ })).toHaveAttribute(
      'href', 'https://amslaurea.unibo.it/id/eprint/39099/1/cridlig_nicolasivan_thesis.pdf');
    expect(screen.getAllByRole('img').map((img) => img.getAttribute('src'))).toEqual(
      ['/graduation-defense.jpg', '/graduation-crown.jpg', '/graduation-bbq.jpg']);
  });

  test.each(['8', '-1', 'abc', '1.5'])('/blog/%s shows the not-found message', async (id) => {
    await open(`/blog/${id}`);
    expect(title()).toBe('404 - Page not found');
  });

  test.each([
    ['en', 0, 'Written on: May 12, 2026'],
    ['fr', 0, 'Écrit le : 12 mai 2026'],
    ['en', 3, 'Written on: March 29, 2025'],
    ['fr', 3, 'Écrit le : 29 mars 2025'],
  ])('publication date and its label are translated (%s, post %i)', async (lng, id, text) => {
    await open(`/blog/${id}?lng=${lng}`);
    expect(screen.getByText(text)).toBeInTheDocument();
  });

  test('a post has a single h1 and images described by its title', async () => {
    await open('/blog/5');
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(screen.getAllByRole('heading', { level: 2, name: 'Autonomous Navigation' })).toHaveLength(1);
    const images = screen.getAllByRole('img');
    expect(images).toHaveLength(2);
    images.forEach((img) => expect(img).toHaveAttribute('alt', enBlog.roscar.title));
  });
});
