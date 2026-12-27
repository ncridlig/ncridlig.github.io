import React, { useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { Link, useParams } from "react-router-dom";
import { createBlogPost, neighbours } from "../../editable-stuff/blog";

const BlogPost = () => {
  const { t } = useTranslation();
  const { id } = useParams();
  const idx = Number(id);
  const { previous, next } = neighbours(idx);

  const post = useMemo(() => createBlogPost(idx, t), [idx, t]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [idx]);

  return (
    <div className="container-lg mt-5">
      {post && (
        <div>
          <h1 className="display-2 text-center">{post.title}</h1>
          <img
            className="img-fluid mb-4 d-block mx-auto rounded border border-dark border-1 shadow"
            src={post.image}
            alt={post.title}
            style={{ maxHeight: "400px", objectFit: "contain" }}
          />
          {post.getBlog()}

          <nav className="d-flex justify-content-between align-items-center mt-5 pt-4 border-top">
            <div>
              {previous !== null && (
                <Link
                  to={`${process.env.PUBLIC_URL}/blog/${previous}`}
                  className="btn btn-outline-primary"
                >
                  &larr; {t("common:blog.previous")}
                </Link>
              )}
            </div>
            <Link to={`${process.env.PUBLIC_URL}/blog`} className="btn btn-outline-secondary">
              {t("common:blog.allPosts")}
            </Link>
            <div>
              {next !== null && (
                <Link
                  to={`${process.env.PUBLIC_URL}/blog/${next}`}
                  className="btn btn-outline-primary"
                >
                  {t("common:blog.next")} &rarr;
                </Link>
              )}
            </div>
          </nav>
        </div>
      )}
      {!post && <h1 className="display-1 text-center">{t("common:blog.notFound")}</h1>}
    </div>
  );
};

export default BlogPost;
