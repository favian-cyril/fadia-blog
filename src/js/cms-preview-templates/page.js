import React from "react";

import {Shell} from "./components/shell";

// Mirrors themes/rewired/layouts/page.html for regular pages (e.g. contact).
export default class PagePreview extends React.Component {
  render() {
    const {entry, widgetFor} = this.props;
    const data = (key) => entry.getIn(["data", key]);

    return <Shell>
      <article className="page">
        <header className="page__header">
          <h1 className="page__title">{data("title")}</h1>
          {data("description") && <p className="page__description">{data("description")}</p>}
        </header>
        <div className="page__content">{widgetFor("body")}</div>
      </article>
    </Shell>;
  }
}
