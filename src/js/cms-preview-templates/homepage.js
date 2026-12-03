import React from "react";
import {Shell} from "./components/shell";

// Minimal preview-only Markdown: escapes HTML, then turns [text](url) into links.
const escape = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const inlineMarkdown = (text) => ({
  __html: escape(text || "").replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, "<a href=\"$2\">$1</a>")
});

// Mirrors the hero, social links, newsletter and footer from site/layouts/home.html,
// _partials/newsletter.html and the theme's _partials/footer.html. Latest posts/projects are filled in by Hugo, so they
// aren't shown here.
export default class HomepagePreview extends React.Component {
  render() {
    const {entry} = this.props;
    const params = (key) => entry.getIn(["data", "params", key]);
    const lines = params("descriptionLines");
    const social = params("social");
    const footer = params("footer");
    const newsletter = params("newsletter");

    return <Shell>
      <section className="home-hero">
        <h1 className="home-hero__title">
          {entry.getIn(["data", "title"])}<span className="cursor" aria-hidden="true">_</span>
        </h1>
        <h2 className="home-hero__name">{params("author")}</h2>
        <p className="home-hero__description">
          {lines && lines.map((line, i) => <span key={i}>{line}</span>)}
        </p>
        <p className="home-hero__tagline">
          <span className="home-hero__pipe" aria-hidden="true">|</span>
          <span className="home-hero__tagline-text" dangerouslySetInnerHTML={inlineMarkdown(params("tagline"))} />
        </p>
      </section>

      {social && social.size > 0 &&
        <section className="home-social" aria-label="Social links">
          {social.map((link, i) =>
            <a className="home-social__link" href={link.get("url")} key={i} target="_blank" rel="noopener noreferrer">
              <span className="home-social__icon" aria-hidden="true">
                {link.get("icon") ? <i className={link.get("icon")} /> : "◇"}
              </span>
              <span>{link.get("name")}</span>
            </a>
          )}
        </section>}

      {newsletter && newsletter.get("enabled") &&
        <section className="home-section home-newsletter">
          <h2 className="section-title">{newsletter.get("title") || "newsletter"}</h2>
          {newsletter.get("description") &&
            <p
              className="home-newsletter__description"
              dangerouslySetInnerHTML={inlineMarkdown(newsletter.get("description"))}
            />}
          {/* Not a real form, so nobody gets subscribed from the preview. */}
          <div className="home-newsletter__form">
            <span className="home-newsletter__label">{newsletter.get("label") || "Enter your email"}</span>
            <div className="home-newsletter__row">
              <input className="home-newsletter__input" type="email" readOnly />
              <button className="home-newsletter__button" type="button">{newsletter.get("button") || "Subscribe"}</button>
            </div>
          </div>
          <p className="home-newsletter__credit"><a href="#newsletter">Powered by Buttondown.</a></p>
        </section>}

      {footer &&
        <footer className="site-footer">
          <div className="site-footer__meta" dangerouslySetInnerHTML={inlineMarkdown(footer.get("text"))} />
          <div className="site-footer__prompt" aria-hidden="true">
            {footer.get("prompt")}<span className="site-footer__cursor">_</span>
          </div>
        </footer>}
    </Shell>;
  }
}
