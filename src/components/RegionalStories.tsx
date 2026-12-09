import { useRef } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { image } from "../data/site";
import imageSizes from "../data/image-sizes.json";
import { ContourAccent } from "./ContourAccent";
import "./RegionalStories.css";

const photoDimensions: Record<string, number[]> = imageSizes;
type PhotoSource = { subject: string; url: string; license: "BY 2.0" | "BY 3.0" | "BY-SA 2.0" };
type Milestone = { year: string; title: string; image?: string; credit?: string; photoSource?: PhotoSource; to?: string; pending?: string; verified?: boolean; description?: string };

// These are Wix concept years, not verified engagement or completion dates.
const koOlinaConcept: Milestone[] = [
  { year: "1959", title: "Old Ko Olina", description: "Before the lagoons and resorts, Ko Olina was a rural coastal retreat on Oʻahu’s west side.", pending: "Historic imagery awaiting review" },
  { year: "1986", title: "Ko Olina Lagoons", description: "Four sheltered lagoons line the Ko Olina coast, with sandy beaches and calm water for swimming.", image: "lagoon", credit: "Aloha Secrets", to: "/drafts/koolina-lagoons" },
  { year: "2003", title: "Marriott’s Ko Olina Beach Club", description: "Marriott’s Ko Olina Beach Club sits along the resort’s man-made lagoons, with guest villas and landscaped grounds beside the water.", image: "marriott", credit: "Marriott", to: "/drafts/marriott" },
  { year: "2007", title: "Ko Olina Beach Villas", description: "The Beach Villas sit beside Ko Olina’s man-made lagoons, with oceanfront accommodations overlooking the sheltered shoreline.", image: "villas", credit: "Vacation Koʻolina", to: "/drafts/beach-villas" },
  { year: "2011", title: "Aulani", description: "Aulani brings Hawaiian storytelling, art, and family activities to a beachfront resort with pools and gardens.", image: "aulani", credit: "Disney Vacation Club", to: "/drafts/aulani" },
  { year: "2025", title: "Ecology Center", description: "The Ecology Center concept imagines a place to learn about the coast and its conservation.", pending: "Project information awaiting review" },
];
const waikikiConcept: Milestone[] = [
  { year: "2014", title: "Outrigger Reef Renovation", description: "Outrigger Reef Waikiki Beach Resort sits directly on the beach, where the hotel opens toward the shoreline.", image: "waikiki-outrigger-reef", credit: "hh oldman", photoSource: {
    subject: "Outrigger Reef Waikiki Beach Resort",
    url: "https://commons.wikimedia.org/wiki/File:Waik%C4%ABk%C4%AB,_Honolulu,_HI_96815,_USA_-_panoramio_(58).jpg", license: "BY 3.0",
  } },
  { year: "2016", title: "International Market Place", image: "marketplace", credit: "International Market Place", to: "/projects/international-marketplace", verified: true, description: "A gathering place, reimagined. Highly variable ground, protected trees and archaeological concerns shaped the foundation work. Geotechnical engineers: SME and Geolabs, Inc." },
  { year: "2017", title: "Waikīkī Beach Walk Phase 2", description: "Along Lewers Street, shops and open-air walkways bring street life into the heart of Waikīkī.", image: "waikiki-beach-walk", credit: "Prayitno", photoSource: {
    subject: "Waikīkī Beach Walk shops along Lewers Street",
    url: "https://commons.wikimedia.org/wiki/File:Waikiki_Beachwalk_(15212023058).jpg", license: "BY 2.0",
  } },
  { year: "2018", title: "Ritz-Carlton Residences", description: "The Ritz-Carlton Residences rise above Kalaimoku Street in Waikīkī.", image: "waikiki-ritz-carlton", credit: "Tony Webster", photoSource: {
    subject: "The Ritz-Carlton Residences, Waikīkī Beach entrance",
    url: "https://commons.wikimedia.org/wiki/File:The_Ritz-Carlton_Residences,_Waikiki_Beach_(49539697832).jpg", license: "BY 2.0",
  } },
  { year: "2019", title: "Queen Kapiʻolani Hotel", description: "The Queen Kapiʻolani Hotel pairs a concrete tower with an arched entrance and a decorative palm-frond screen.", image: "waikiki-queen-kapiolani", credit: "Warren LeMay", photoSource: {
    subject: "Queen Kapiʻolani Hotel exterior",
    url: "https://www.flickr.com/photos/warrenlemay/52268701450", license: "BY-SA 2.0",
  } },
  { year: "2022", title: "Royal Hawaiian Center", description: "Shops and restaurants line Kalākaua Avenue, with open-air passages leading into the center’s landscaped courtyard.", image: "waikiki-royal-hawaiian-center", credit: "Warren LeMay", photoSource: {
    subject: "Royal Hawaiian Center on Kalākaua Avenue",
    url: "https://www.flickr.com/photos/warrenlemay/52269509072", license: "BY-SA 2.0",
  } },
];

function StoryPhoto({ name, alt }: { name: string; alt: string }) {
  return <img src={image(name)} alt={alt} width={photoDimensions[name]?.[0]}
    height={photoDimensions[name]?.[1]} loading="lazy" decoding="async" data-subject={name} />;
}

/** Photographic regional chronology; source concepts remain distinct from verified work. */
export function RegionalStories({ compact = false }: { compact?: boolean }) {
  const [params] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();
  const milestoneButtons = useRef<(HTMLButtonElement | null)[]>([]);
  const waikiki = params.get("region") !== "ko-olina";
  const milestones = waikiki ? waikikiConcept : koOlinaConcept;
  const displayTitle = (item: Milestone) => compact ? item.photoSource?.subject ?? item.title : item.title;
  const requestedIndex = milestones.findIndex(item => item.year === params.get("milestone"));
  const selectedIndex = requestedIndex >= 0 ? requestedIndex : 1;
  const selected = milestones[selectedIndex];
  const region = waikiki ? "Waikīkī" : "Ko Olina";
  const photo = selected.image;
  const photoSource = selected.photoSource;
  const projectReturnTo = location.pathname === "/projects"
    ? `${location.pathname}${location.search}#project-regional-stories` : undefined;
  const storyState = projectReturnTo ? { projectReturnTo } : undefined;
  const updateSelection = (next: URLSearchParams) => navigate({
    pathname: location.pathname, search: next.toString(), hash: location.hash,
  }, { replace: true, preventScrollReset: true });
  const selectRegion = (nextRegion: string) => {
    const next = new URLSearchParams(params);
    if (nextRegion === "ko-olina") next.set("region", nextRegion);
    else next.delete("region");
    next.delete("milestone");
    updateSelection(next);
  };
  const selectMilestone = (index: number, focus = false) => {
    const next = new URLSearchParams(params);
    next.set("milestone", milestones[index].year);
    updateSelection(next);
    if (focus) milestoneButtons.current[index]?.focus();
  };

  return (
    <section id="project-regional-stories" className="container regional-stories" aria-labelledby="regional-stories-heading" tabIndex={-1}>
      <div className="regional-heading">
        <div>
          <h2 id="regional-stories-heading">{compact ? "Explore Waikīkī and Ko Olina" : "Places over time"}</h2>
        </div>
        <div className="regional-selector" role="group" aria-label="Choose a regional story">
          <button aria-pressed={!waikiki} aria-controls="regional-story-content" onClick={() => selectRegion("ko-olina")}>Ko Olina</button>
          <button aria-pressed={waikiki} aria-controls="regional-story-content" onClick={() => selectRegion("waikiki")}>Waikīkī</button>
        </div>
      </div>
      <div id="regional-story-content" className="regional-experience">
        <div className="regional-stage">
          <div className="regional-scene">
            {photo ? <figure className="regional-scene-media">
              <div className="regional-scene-image" key={photo}><StoryPhoto name={photo} alt={photoSource?.subject ?? selected.title} /></div>
              <figcaption>Photo: {photoSource ? <>
                <a href={photoSource.url}>{selected.credit}</a>
                {" · "}<a href={`https://creativecommons.org/licenses/${photoSource.license.toLowerCase().replace(" ", "/")}/`}>CC {photoSource.license}</a>
              </> : selected.credit}</figcaption>
            </figure> : <div className="regional-scene-media"><div className="regional-scene-image regional-placeholder"><ContourAccent /></div></div>}
            <div className="regional-scene-title"><h3>{region}</h3><p>{waikiki ? "2014–2022" : "1959–2025"}{!compact && <span>Proposed chronology</span>}</p></div>
          </div>
          <div className="regional-chapter" id="regional-selected-chapter" aria-labelledby="regional-chapter-title">
            <div className="regional-chapter-top">{(selected.verified || !compact) && <span className="regional-status">{selected.verified ? "Completed August 2016" : "Draft chronology"}</span>}<span>{selectedIndex + 1} / {milestones.length}</span></div>
            <div className="regional-chapter-copy" key={`${region}-${selected.year}`}>
              <span className="regional-selected-year">{selected.year}</span>
              <h4 id="regional-chapter-title">{displayTitle(selected)}</h4>
              {(selected.description || !compact) && <p>{selected.description || selected.pending || "Confirm the date and Geolabs’ role."}</p>}
              {!compact && selected.description && selected.pending && <p>{selected.pending}.</p>}
              {selected.to && (selected.verified || !compact) && <Link to={selected.to} state={storyState}>{selected.verified ? "Read the project story" : "Explore the draft story"} <ArrowUpRight size={18} aria-hidden="true" /></Link>}
            </div>
            <div className="regional-step-controls">
              <span>Explore the timeline</span>
              <button aria-label={compact ? "Previous location" : "Previous milestone"} disabled={selectedIndex === 0} onClick={() => selectMilestone(selectedIndex - 1)}><ArrowLeft size={19} aria-hidden="true" /></button>
              <button aria-label={compact ? "Next location" : "Next milestone"} disabled={selectedIndex === milestones.length - 1} onClick={() => selectMilestone(selectedIndex + 1)}><ArrowRight size={19} aria-hidden="true" /></button>
            </div>
          </div>
        </div>
        <ol className={`regional-timeline${waikiki ? " regional-timeline-text" : ""}`} aria-label={`${region} ${compact ? "timeline" : "proposed milestones"}`} aria-describedby={compact ? undefined : "regional-concept-note"}>
          {milestones.map((milestone, index) => <li key={`${region}-${milestone.year}`}>
            <button ref={element => { milestoneButtons.current[index] = element; }} aria-pressed={selectedIndex === index} aria-controls="regional-selected-chapter" aria-label={`${milestone.year}: ${displayTitle(milestone)}`} onClick={() => selectMilestone(index)} onKeyDown={event => {
              const target = event.key === "ArrowRight" ? (index + 1) % milestones.length : event.key === "ArrowLeft" ? (index + milestones.length - 1) % milestones.length : event.key === "Home" ? 0 : event.key === "End" ? milestones.length - 1 : -1;
              if (target >= 0) { event.preventDefault(); selectMilestone(target, true); }
            }}>
              <span className="regional-timeline-node" aria-hidden="true" />
              <span className="regional-year">{milestone.year}</span>
              {!waikiki && <span className="regional-timeline-image">{milestone.image ? <StoryPhoto name={milestone.image} alt="" /> : <span className="regional-placeholder"><ContourAccent /></span>}</span>}
              <span className="regional-milestone-title">{displayTitle(milestone)}</span>
              {waikiki && !compact && <small className="regional-milestone-status">{milestone.verified ? "Completed project" : "Draft chapter"}</small>}
            </button>
          </li>)}
        </ol>
        <p className="sr-only" role="status">{region}: {displayTitle(selected)} selected.</p>
      </div>
      {compact && <div className="regional-source-note"><p>The years shown are for regional context. The International Market Place project story lists Geolabs’ role and the documented completion date.</p></div>}
      {!compact && <div className="regional-source-note">
        <p id="regional-concept-note"><strong>Proposed {region} chronology.</strong> {waikiki ? "International Market Place was completed in August 2016. The other milestones reproduce the Wix concept. Their dates and Geolabs’ role await review." : "Years reproduce the Wix concept. Dates, photographs and Geolabs’ role are awaiting review."}</p>
        <Link className="regional-development-link" to="/drafts">Stories in development <ArrowUpRight size={15} aria-hidden="true" /></Link>
      </div>}
      {waikiki && !compact && <div className="waikiki-chapters">
        <ol className="waikiki-history">
          <li><span className="regional-year">1960s–1970s</span><h4>A gathering place</h4><p>The project story recalls Duke Kahanamoku’s restaurant and the crowds who came to hear Don Ho, followed by the open-air market’s small vendors.</p></li>
          <li><span className="regional-year">2016</span><h4>A new chapter</h4><p>Completed in August 2016, the reimagined International Market Place brought new shops and open-air courts around the protected banyan tree.</p><Link to="/projects/international-marketplace" state={storyState}>Read the project story <ArrowUpRight size={17} aria-hidden="true" /></Link></li>
        </ol>
        <figure className="waikiki-story-photo"><StoryPhoto name="marketplace" alt="The reimagined International Market Place in Waikīkī" /><figcaption>International Market Place · Photo: International Market Place</figcaption></figure>
      </div>}
      {waikiki && !compact && <div className="regional-related">
        <h4>More Waikīkī project stories in development</h4>
        <div className="regional-related-grid">
          <Link to="/drafts/hilton-grand-islander" state={storyState}><div><StoryPhoto name="gallery-hilton-grand-islander" alt="Hilton Grand Islander" /></div><span>Hilton Grand Islander <ArrowUpRight size={17} aria-hidden="true" /></span><small>Under construction</small></Link>
          <Link to="/drafts/hilton-grand-waikikian" state={storyState}><div><StoryPhoto name="hilton-grand-waikikian" alt="Hilton Grand Waikikian" /></div><span>Hilton Grand Waikikian <ArrowUpRight size={17} aria-hidden="true" /></span><small>Under construction · Photo: Booking.com</small></Link>
        </div>
      </div>}
    </section>
  );
}
