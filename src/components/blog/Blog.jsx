import React, { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { createBlogPosts } from "../../editable-stuff/blog";
import { Link } from "react-router-dom";

// Light versions of the card images, 100x100 on screen; the posts keep the originals.
const THUMBNAILS = ["graduation-defense", "polly", "thesis-exemplar", "ubm", "homeassistant", "drone", "roscar", "sacmi"];

const thumbnailProps = (image) => {
  const name = image.replace(/^\//, "").replace(/\.\w+$/, "");
  if (!THUMBNAILS.includes(name)) return { src: image };
  const base = `${process.env.PUBLIC_URL}/thumbs/${name}`;
  return { src: `${base}.webp`, srcSet: `${base}.webp 2x, ${base}@3x.webp 3x` };
};

const Blog = () => {
  const { t } = useTranslation();
  const bloglist = useMemo(() => createBlogPosts(t), [t]);

  return (
    <div id="blog" className="container-lg mt-5 bg-blue">
      <h2 className="display-4 pb-5 text-center">{t('common:blog.heading')}</h2>
      {bloglist.map((value, index) => (
        <BlogCard
          key={value.title}
          title={value.title}
          description={value.description}
          image={value.image}
          index={value.index}
          eager={index < 3}
        />
      ))}
    </div>
  );
};

const BlogCard = ({ index, eager, title, image, description }) => {
  const { t } = useTranslation();

  return (
    <div className="m-5">
      <div className="row">
        <div className="col-4 col-lg-12">
          <img
            {...thumbnailProps(image)}
            className="img-fluid rounded border border-dark border-1 shadow"
            alt={title}
            width={100}
            height={100}
            loading={eager ? "eager" : "lazy"}
            style={{ width: "100px", height: "100px", objectFit: "cover" }}
          />
        </div>
        <div className="col-8 col-lg-12">
          <h3 className="h1">{title}</h3>
          <p className="lead">{description}</p>
          <Link to={`${process.env.PUBLIC_URL}/blog/${index}`}>
            {t('common:blog.readMore')}{" "}
          </Link>
        </div>
      </div>
      <hr />
    </div>
  );
};

export { Blog };
