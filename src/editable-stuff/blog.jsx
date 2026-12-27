import { BlogBuilder } from "../components/blog/BlogBuilder";

// A post's position here is its address (/blog/<index>): only ever append, so that
// existing links keep working.
const POST_KEYS = ["polly", "thesis", "f1tenth", "homeAssistant", "drone", "roscar", "sacmi", "graduation"];

// Order on the blog page and for Previous / Next: newest first.
const DISPLAY_ORDER = ["graduation", "polly", "thesis", "f1tenth", "homeAssistant", "drone", "roscar", "sacmi"];

let _idCounter = 0;
const nextId = () => ++_idCounter;

function buildPost(key, t) {
  const data = t(`blog:${key}`, { returnObjects: true });

  const post = new BlogBuilder({
    title: data.title,
    image: data.image,
    description: data.description,
  });

  for (const item of data.content) {
    switch (item.type) {
      case "heading":
        post.addHeading(nextId(), item.text);
        break;
      case "paragraph":
        post.addParagraph(nextId(), item.text);
        break;
      case "linkParagraph":
        post.addLinkParagraph(nextId(), item.text, item.linkText, item.linkUrl);
        break;
      case "image":
        post.addImage(nextId(), item.url);
        break;
      case "video":
        post.addVideo(nextId(), item.url);
        break;
      default:
        break;
    }
  }

  post.addFooter(nextId(), data.footer, t("common:blog.writtenOn"));
  return post;
}

export const POST_COUNT = POST_KEYS.length;

// Posts in display order, each with the index used in its address.
export function createBlogPosts(t) {
  return DISPLAY_ORDER.map((key) => {
    const post = buildPost(key, t);
    post.index = POST_KEYS.indexOf(key);
    return post;
  });
}

// Address indexes of the posts shown before and after this one, or null at either end.
export function neighbours(index) {
  const position = DISPLAY_ORDER.indexOf(POST_KEYS[index]);
  const at = (p) => (p >= 0 && p < DISPLAY_ORDER.length ? POST_KEYS.indexOf(DISPLAY_ORDER[p]) : null);
  if (position < 0) return { previous: null, next: null };
  return { previous: at(position - 1), next: at(position + 1) };
}

export function createBlogPost(index, t) {
  if (!Number.isInteger(index) || index < 0 || index >= POST_KEYS.length) return null;
  return buildPost(POST_KEYS[index], t);
}
