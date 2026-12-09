import { renderToString } from "react-dom/server";
import { StaticRouter } from "react-router-dom";
import { SiteRoutes } from "./App";
export { canonicalOrigin, getPageSeo, publicPaths } from "./data/seo";
export { offices } from "./data/site";

export function render(path: string) {
  return renderToString(<StaticRouter location={path}><SiteRoutes /></StaticRouter>);
}
