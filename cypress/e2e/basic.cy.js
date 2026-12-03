// Basic smoke tests for the Rewired-themed site.
// They check page structure rather than specific text, so they keep passing
// when titles, posts and projects are edited through the CMS.

const sections = [
  {name: "blog", path: "/posts/"},
  {name: "projects", path: "/projects/"},
];

describe("homepage", () => {
  beforeEach(() => cy.visit("/"));

  it("shows the hero with the site title and author", () => {
    cy.get(".home-hero__title").invoke("text").should("match", /\S/);
    cy.get(".home-hero__name").invoke("text").should("match", /\S/);
  });

  it("loads the theme stylesheet", () => {
    cy.get('link[rel="stylesheet"][href*="rewired"]').should("exist");
    cy.get("body").should("have.css", "font-family").and("include", "Fira Code");
    cy.get("body").should("have.css", "background-image").and("include", "gradient");
  });

  it("has the main navigation", () => {
    ["/", "/posts/", "/projects/", "/contact/"].forEach((href) => {
      cy.get(`.topbar__menu a[href="${href}"]`).should("exist");
    });
    cy.get('.topbar__menu a[href="/"]').should("have.attr", "aria-current", "page");
  });

  it("shows the latest posts and projects sections", () => {
    cy.get(".home-posts").should("exist");
    cy.get(".home-projects").should("exist");
  });

  it("shows the newsletter form above the posts, unless it is turned off", () => {
    cy.get("body").then(($body) => {
      if ($body.find(".home-newsletter").length === 0) return;
      cy.get(".home-newsletter ~ .home-posts").should("exist");
      cy.get(".home-newsletter__form")
        .should("have.attr", "method", "post")
        .and("have.attr", "action")
        .and("match", /^https:\/\/buttondown\.com\/api\/emails\/embed-subscribe\/.+/);
      cy.get('.home-newsletter__form input[type="email"]').should("have.attr", "name", "email");
    });
  });

  it("shows working social links", () => {
    cy.get(".home-social__link").each(($a) => {
      expect($a.attr("href")).to.match(/^(https?:|mailto:)/);
    });
  });
});

describe("navigation", () => {
  [...sections, {name: "contact", path: "/contact/"}].forEach(({name, path}) => {
    it(`opens the ${name} page from the menu`, () => {
      cy.visit("/");
      cy.get(`.topbar__menu a[href="${path}"]`).click();
      cy.location("pathname").should("eq", path);
      cy.get(`.topbar__menu a[href="${path}"]`).should("have.attr", "aria-current", "page");
      cy.get("h1").invoke("text").should("match", /\S/);
    });
  });
});

describe("blog and projects listings", () => {
  sections.forEach(({name, path}) => {
    describe(name, () => {
      beforeEach(() => cy.visit(path));

      it("uses the blog layout with filters, search and archive", () => {
        cy.get("[data-blog-page]").should("exist");
        cy.get(".blog-title").invoke("text").should("match", /^\s*\//);
        cy.get('.blog-filters [data-blog-category-filter="all"]')
          .should("have.attr", "aria-pressed", "true");
        cy.get("[data-blog-search]").should("exist");
      });

      it("lists entries, or says there are none", () => {
        cy.get("body").then(($body) => {
          if ($body.find("[data-blog-card]").length === 0) {
            cy.get(".empty-state").should("be.visible");
            return;
          }
          cy.get("[data-blog-card]").first().within(() => {
            // Blog uses blog cards, projects use the theme's project cards.
            cy.get("time").invoke("text").should("match", /\d{4}-\d{2}-\d{2}/);
            cy.get(".blog-card__title, .projects-card__title").invoke("text").should("match", /\S/);
          });
        });
      });

      it("filters entries by search", () => {
        cy.get("body").then(($body) => {
          if ($body.find("[data-blog-card]").length === 0) return;
          cy.get("[data-blog-search]").type("zz-no-such-entry-zz");
          cy.get("[data-blog-card]:visible").should("have.length", 0);
          cy.get("[data-blog-empty]").should("be.visible");
          cy.get("[data-blog-search]").clear();
          cy.get("[data-blog-card]:visible").should("have.length.greaterThan", 0);
        });
      });

      it("filters entries by category", () => {
        cy.get("body").then(($body) => {
          const buttons = $body.find('.blog-filters [data-blog-category-filter]:not([data-blog-category-filter="all"])');
          if (buttons.length === 0) return;
          const category = buttons.first().attr("data-blog-category-filter");
          cy.wrap(buttons.first()).click();
          cy.get(`.blog-filters [data-blog-category-filter="${category}"]`)
            .should("have.attr", "aria-pressed", "true");
          // A category from the page settings may have no entries yet.
          cy.get("body").then(($filtered) => {
            const visible = $filtered.find("[data-blog-card]:visible");
            if (visible.length === 0) {
              cy.get("[data-blog-empty]").should("be.visible");
              return;
            }
            visible.each((_, card) => {
              expect(card.dataset.categories.split(" ")).to.include(category);
            });
          });
        });
      });
    });
  });

  it("filters projects by tag from the sidebar", () => {
    cy.visit("/projects/");
    cy.get("body").then(($body) => {
      const tags = $body.find("[data-blog-tag-filter]");
      if (tags.length === 0) return;
      const tag = tags.first().attr("data-blog-tag-filter");
      const selector = `[data-blog-tag-filter="${tag}"]`;

      cy.get(selector).click();
      cy.location("pathname").should("eq", "/projects/");
      cy.get(selector).should("have.attr", "aria-pressed", "true");
      cy.get("[data-blog-card]:visible").should("have.length.greaterThan", 0).each(($card) => {
        expect($card.attr("data-tags").split(" ")).to.include(tag);
      });

      // Clicking again clears the tag filter.
      cy.get(selector).click();
      cy.get(selector).should("have.attr", "aria-pressed", "false");
    });
  });

  it("projects show categories instead of a status", () => {
    cy.visit("/projects/");
    // The category label reuses .projects-card__status for its dot styling,
    // so check for the theme's status variants (active/paused/completed).
    cy.get('[class*="projects-card__status--"]').should("not.exist");
    cy.get("body").then(($body) => {
      if ($body.find("[data-blog-card]").length === 0) return;
      cy.get("[data-blog-card]").should("have.class", "projects-card");
      // The icon box only appears when the project has an icon set.
      cy.get("[data-blog-card]").each(($card) => {
        const hasIcon = $card.find(".projects-card__icon").length > 0;
        expect($card.hasClass("projects-card--no-icon")).to.eq(!hasIcon);
      });
      // Categories are optional: only projects that have some show the label.
      cy.get("[data-blog-card]").each(($card) => {
        const hasCategories = $card.attr("data-categories").trim() !== "";
        expect($card.find(".project-card__category").length).to.eq(hasCategories ? 1 : 0);
      });
    });
  });
});

describe("post page", () => {
  it("opens a post from the blog with the post layout", () => {
    cy.visit("/posts/");
    cy.get("body").then(($body) => {
      if ($body.find("[data-blog-card]").length === 0) return;
      cy.get("[data-blog-card] a").first().click();
      cy.get("article.page--post").should("exist");
      cy.get(".page__title").invoke("text").should("match", /\S/);
      cy.get(".page__back").should("have.attr", "href", "/posts/");
      // Request each image directly (content images are lazy-loaded, so they
      // may not have downloaded yet). `.src` is the fully resolved URL.
      cy.get("body").then(($page) => {
        $page.find(".page__cover img, .page__content img").each((_, img) => {
          cy.request(img.src).its("headers.content-type").should("match", /^image\//);
        });
      });
    });
  });
});

describe("CMS", () => {
  it("serves the admin page and its config", () => {
    cy.request("/admin/").its("body").should("include", "Content Manager");
    cy.request("/admin/config.yml").then(({body}) => {
      expect(body).to.include("backend:");
      expect(body).to.include("collections:");
    });
    cy.request("/admin/preview.css").its("status").should("eq", 200);
  });
});
