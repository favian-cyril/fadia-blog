import CMS from "decap-cms-app";

import PostPreview from "./cms-preview-templates/post";
import ProjectPreview from "./cms-preview-templates/project";
import PagePreview from "./cms-preview-templates/page";
import HomepagePreview from "./cms-preview-templates/homepage";

// Rewired theme styles: built and published by Hugo
// (site/layouts/_partials/cms-preview-css.html), plus the fonts the theme loads.
CMS.registerPreviewStyle("https://fonts.googleapis.com/css2?family=Fira+Code:wght@400;500;600;700&display=swap");
CMS.registerPreviewStyle("https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.2/css/all.min.css");
CMS.registerPreviewStyle("/admin/preview.css");

CMS.registerPreviewTemplate("post", PostPreview);
CMS.registerPreviewTemplate("projects", ProjectPreview);
CMS.registerPreviewTemplate("contact", PagePreview);
CMS.registerPreviewTemplate("homepage", HomepagePreview);
CMS.init();
