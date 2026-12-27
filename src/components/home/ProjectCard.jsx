import React, { useState, useEffect, useCallback } from "react";
import { useTranslation } from "react-i18next";
import Col from "react-bootstrap/Col";
import Card from "react-bootstrap/Card";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import { fetchJson } from "./fetchJson";

const ProjectCard = ({ value }) => {
  const {
    name,
    description,
    svn_url,
    stargazers_count,
    languages_url,
    pushed_at,
  } = value;
  return (
    <Col md={6}>
      <Card className="card shadow-lg p-3 mb-5 bg-white rounded">
        <Card.Body>
          <Card.Title as="h3" className="h5">{name || <Skeleton />} </Card.Title>
          <Card.Text>{name ? description : <Skeleton count={3} />} </Card.Text>
          {svn_url ? <CardButtons svn_url={svn_url} /> : <Skeleton count={2} />}
          <hr />
          {languages_url ? (
            <Language languages_url={languages_url} repo_url={svn_url} />
          ) : (
            <Skeleton count={3} />
          )}
          {pushed_at ? (
            <CardFooter star_count={stargazers_count} repo_url={svn_url} pushed_at={pushed_at} />
          ) : (
            <Skeleton />
          )}
        </Card.Body>
      </Card>
    </Col>
  );
};

const CardButtons = ({ svn_url }) => {
  const { t } = useTranslation();
  return (
    <div className="d-grid gap-2 d-md-block">
      <a
        href={`${svn_url}/archive/master.zip`}
        className="btn btn-outline-secondary mx-2"
      >
        <i className="fab fa-github" /> {t('common:project.cloneProject')}
      </a>
      <a href={svn_url} target="_blank" rel="noopener noreferrer" className="btn btn-outline-secondary mx-2">
        <i className="fab fa-github" /> {t('common:project.repo')}
      </a>
    </div>
  );
};

const Language = ({ languages_url, repo_url }) => {
  const { t } = useTranslation();
  const [data, setData] = useState([]);

  const handleRequest = useCallback(async () => {
    try {
      return setData(await fetchJson(languages_url));
    } catch (error) {
      console.error(error.message);
    }
  }, [languages_url]);

  useEffect(() => {
    handleRequest();
  }, [handleRequest]);

  const array = [];
  let total_count = 0;
  for (let index in data) {
    array.push(index);
    total_count += data[index];
  }

  return (
    <div className="pb-3">
      {t('common:project.languages')}{" "}
      {array.length
        ? array.map((language) => (
          <a
            key={language}
            className="card-link"
            href={repo_url + `/search?l=${language}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            <span className="badge bg-light text-dark">
              {language}:{" "}
              {Math.trunc((data[language] / total_count) * 1000) / 10} %
            </span>
          </a>
        ))
        : t('common:project.codeNotDeployed')}
    </div>
  );
};

const CardFooter = ({ star_count, repo_url, pushed_at }) => {
  const { t, i18n } = useTranslation();
  const [updated_at, setUpdated_at] = useState("0 mints");

  const handleUpdatetime = useCallback(() => {
    const date = new Date(pushed_at);
    const nowdate = new Date();
    const diff = nowdate.getTime() - date.getTime();
    const hours = Math.trunc(diff / 1000 / 60 / 60);
    const isFrench = i18n.language.startsWith("fr");

    if (hours < 24) {
      if (hours < 1) return setUpdated_at(t('common:project.justNow'));
      const ago = hours === 1
        ? t('common:project.hourAgo')
        : t('common:project.hoursAgo', { count: hours });
      // The French strings already include the number ("il y a 3 heures").
      return setUpdated_at(isFrench ? ago : `${hours} ${ago}`);
    } else {
      const locale = isFrench ? "fr-FR" : "en-US";
      const options = { day: "numeric", month: "long", year: "numeric" };
      const time = new Intl.DateTimeFormat(locale, options).format(date);
      return setUpdated_at(`${t('common:project.on')} ${time}`);
    }
  }, [pushed_at, t, i18n.language]);

  useEffect(() => {
    handleUpdatetime();
  }, [handleUpdatetime]);

  return (
    <p className="card-text">
      <a
        href={repo_url + "/stargazers"}
        target="_blank"
        rel="noopener noreferrer"
        className="text-dark text-decoration-none"
      >
        <span className="text-dark card-link mr-4">
          <i className="fab fa-github" /> {t('common:project.stars')}{" "}
          <span className="badge bg-dark">{star_count}</span>
        </span>
      </a>
      <small className="text-muted">{t('common:project.updated')} {updated_at}</small>
    </p>
  );
};

export default ProjectCard;
