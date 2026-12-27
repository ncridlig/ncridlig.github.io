import { act, fireEvent, render, screen } from '@testing-library/react';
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

// Order of the posts in the URLs: /blog/0 to /blog/6.
const POSTS = ['polly', 'thesis', 'f1tenth', 'homeAssistant', 'drone', 'roscar', 'sacmi'];
const LAST = POSTS.length - 1;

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
  test('Next leads from the first post to the last, in URL order', async () => {
    await open('/blog/0');
    expect(previous()).toBeNull();
    for (let i = 0; i < LAST; i++) {
      expect(title()).toBe(enBlog[POSTS[i]].title);
      expect(next()).toHaveAttribute('href', `/blog/${i + 1}`);
      fireEvent.click(next());
    }
    expect(window.location.pathname).toBe(`/blog/${LAST}`);
    expect(title()).toBe(enBlog[POSTS[LAST]].title);
    expect(next()).toBeNull();
    expect(previous()).toHaveAttribute('href', `/blog/${LAST - 1}`);
  });

  test.each(['7', '-1', 'abc', '1.5'])('/blog/%s shows the not-found message', async (id) => {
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
