import React from "react";

import {Shell, Tags, accentValue, formatDate} from "./components/shell";

const Icon = ({icon}) =>
  (icon.includes("fa-") ? <i className={icon} /> : <span>{icon}</span>);

// Shows the project card as it appears on /projects/
// (site/layouts/projects/section.html), then the project's own page.
export default class ProjectPreview extends React.Component {
  render() {
    const {entry, widgetFor} = this.props;
    const data = (key) => entry.getIn(["data", key]);
    const tags = data("tags");
    const categories = data("categories");
    const external = /^http/.test(data("projectUrl") || "");

    return <Shell>
      <section className="blog-page projects-page">
        <div className="blog-list">
          <article
            className={`projects-card${data("icon") ? "" : " projects-card--no-icon"}`}
            style={{"--project-accent": accentValue(data("accent"))}}
          >
            <a className="projects-card__link" href={data("projectUrl") || "#"} target="_blank" rel="noopener noreferrer">
              {data("icon") &&
                <span className="projects-card__icon" aria-hidden="true">
                  <Icon icon={data("icon")} />
                </span>}

              <span className="projects-card__main">
                <span className="projects-card__title">{data("title")}</span>
                <span className="projects-card__description">{data("description")}</span>

                <span className="project-card__meta">
                  <time>{formatDate(data("date"))}</time>
                  {categories && categories.size > 0 && <>
                    <span className="project-card__separator" aria-hidden="true">·</span>
                    <span className="projects-card__status project-card__category">
                      <span className="projects-card__dot" aria-hidden="true" />
                      {categories.join(", ")}
                    </span>
                  </>}
                </span>

                {tags && tags.size > 0 &&
                  <span className="projects-card__tags">
                    {tags.map((tag, i) => <span className="projects-card__tag" key={i}>{tag}</span>)}
                  </span>}
              </span>

              <span className="projects-card__arrow" aria-hidden="true">{external ? "↗" : "→"}</span>
            </a>
          </article>
        </div>
      </section>

      <article className="page">
        <header className="page__header">
          <h1 className="page__title">{data("title")}</h1>
          {data("description") && <p className="page__description">{data("description")}</p>}
        </header>
        <div className="page__content">{widgetFor("body")}</div>
        <footer className="page__footer"><Tags tags={tags} /></footer>
      </article>
    </Shell>;
  }
}
