import React from "react";

import {Shell, Tags, formatDate, wordStats} from "./components/shell";

// Mirrors themes/rewired/layouts/page.html for pages in the "posts" section.
export default class PostPreview extends React.Component {
  render() {
    const {entry, widgetFor, getAsset} = this.props;
    const data = (key) => entry.getIn(["data", key]);
    const image = data("image") && getAsset(data("image"));
    const {words, minutes} = wordStats(data("body"));

    return <Shell>
      <article className="page page--post">
        <a className="page__back" href="#">← back to blog</a>

        <header className="page__header">
          <h1 className="page__title">{data("title")}</h1>

          <div className="page__meta">
            <time>{formatDate(data("date"))}</time>
            <span aria-hidden="true">{"//"}</span>
            <span>{words} words</span>
            <span aria-hidden="true">{"//"}</span>
            <span>{minutes} min</span>
          </div>

          {data("description") && <p className="page__description">{data("description")}</p>}
        </header>

        {image &&
          <figure className="content-figure page__cover">
            <img src={image.toString()} alt={data("title")} />
          </figure>}

        <div className="page__content">
          {widgetFor("body")}
        </div>

        <footer className="page__footer">
          <Tags tags={data("tags")} />
        </footer>
      </article>
    </Shell>;
  }
}
