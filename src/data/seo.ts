import { image, projects, services } from "./site";

export const canonicalOrigin = "https://www.geolabs.net";

const pages: Record<string, { title: string; description: string; image?: string }> = {
  "/": { title: "Geotechnical Engineering & Drilling in Hawaiʻi", description: "Geolabs provides geotechnical engineering, drilling, construction support, and materials testing across Hawaiʻi and the Pacific Basin." },
  "/about": { title: "About Geolabs", description: "Learn about Geolabs, a Hawaiʻi geotechnical engineering firm founded in 1975 and employee-owned since 1991." },
  "/services": { title: "Geotechnical Services in Hawaiʻi", description: "Explore Geolabs’ foundation and slope engineering, subsurface investigation, construction support, and soil and concrete testing services." },
  "/projects": { title: "Geotechnical Projects in Hawaiʻi & the Pacific", description: "Explore Geolabs project stories from Hawaiʻi and the Pacific, including foundations, transportation infrastructure, and slope stabilization.", image: image("marketplace") },
  "/people": { title: "Our People & Leadership", description: "Meet the Geolabs leadership team and browse the directory of geotechnical engineers, geologists, and technical staff." },
  "/awards": { title: "Engineering Awards & Recognition", description: "Explore the engineering awards and project recognition earned by Geolabs for work in Hawaiʻi." },
  "/contact": { title: "Contact Geolabs", description: "Contact Geolabs for geotechnical project inquiries. Find office locations and contact details for Oʻahu, Maui, Kauaʻi, and Oakland." },
  "/careers": { title: "Geotechnical Careers in Hawaiʻi", description: "Explore careers, employee ownership, and benefits at Geolabs, and visit the application portal for current openings." },
};

const serviceDescriptions: Record<string, string> = {
  "geotechnical-engineering": "Explore geotechnical engineering for foundations, retaining walls, slope stability, rockfall hazards, and ground improvement.",
  "construction-support": "Explore field observation, geotechnical special inspections, instrumentation, and materials testing during construction.",
  "drilling-subsurface-investigation": "Learn about Geolabs’ core and rotary drilling for evaluating soil, rock, and groundwater conditions.",
  "materials-testing": "Learn about Geolabs’ construction materials engineering and testing services for soil and concrete.",
};

for (const service of services) {
  pages[`/services/${service.slug}`] = {
    title: service.title,
    description: serviceDescriptions[service.slug],
    image: image(service.image),
  };
}
for (const project of projects) {
  const summary = project.summary.trim();
  const description = summary.length > 155
    ? `${summary.slice(0, 151).replace(/\s+\S*$/, "").replace(/[,;:]$/, "")}…`
    : summary;
  pages[`/projects/${project.slug}`] = { title: project.title, description, image: image(project.image) };
}

export const publicPaths = Object.keys(pages);
export function getPageSeo(pathname: string) {
  return pages[pathname.replace(/\/$/, "") || "/"];
}
