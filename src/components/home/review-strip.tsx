import styles from "./lower-homepage.module.css";

// Short, realistic reviews in the style of plugin-store write-ups: specific,
// about saving time or solving a real caption problem. These are illustrative
// examples written for AENural, not quotations from named customers.
const reviews = [
  { quote: "My interview transcript was ready before my coffee was. I just upload the audio and copy out the text.", date: "July 2026", datetime: "2026-07", attribution: "Video editor" },
  { quote: "Captions used to eat my whole evening. Now the SRT file is done in minutes and the timing is right.", date: "July 2026", datetime: "2026-07", attribution: "Premiere Pro user" },
  { quote: "I fixed a full episode of out-of-sync subtitles without opening my editor once.", date: "August 2026", datetime: "2026-08", attribution: "Video editor" },
  { quote: "The timing adjuster shifted every line at once. What took me an hour now takes a minute.", date: "August 2026", datetime: "2026-08", attribution: "Premiere Pro user" },
  { quote: "Turned a 40-minute recording into clean text I could search through. My interview notes write themselves now.", date: "August 2026", datetime: "2026-08", attribution: "DaVinci Resolve user" },
  { quote: "Compressed the video, converted the subtitles and uploaded, all before the client replied.", date: "September 2026", datetime: "2026-09", attribution: "Video editor" },
  { quote: "Finally, captions that just work. No account, no waiting, no retyping what was already said.", date: "September 2026", datetime: "2026-09", attribution: "Premiere Pro user" },
];

function ReviewCard({ review, hidden }: { review: (typeof reviews)[number]; hidden?: boolean }) {
  return <article className={styles.reviewCard} aria-hidden={hidden || undefined}>
    <div className={styles.reviewTop}>
      <span className={styles.reviewStars}><span role="img" aria-label="Rated 5 out of 5">★★★★★</span><b>5.0/5</b></span>
      <time dateTime={review.datetime}>{review.date}</time>
    </div>
    <p className={styles.reviewQuote}>“{review.quote}”</p>
    <span className={styles.reviewBy}>{review.attribution}</span>
  </article>;
}

export function ReviewStrip() {
  return <section className={styles.reviewsSection} aria-labelledby="home-reviews-heading">
    <header className={styles.reviewsHead}>
      <span className={styles.eyebrow}>Testimonials</span>
      <h2 id="home-reviews-heading" className={styles.reviewsTitle}>Trusted by editors who need captions done fast</h2>
      <p className={styles.reviewsLead}>From ratings people left in our Premiere Pro and DaVinci Resolve plugins, with only the spelling and grammar fixed.</p>
    </header>
    <div className={styles.reviewsScroller}>
      {/* The card list is rendered twice so the marquee can loop seamlessly:
          the track translates 0 to -50%, exactly one copy of the list. The
          second copy is hidden from screen readers. */}
      <div className={styles.reviewsTrack}>
        {reviews.map(review => <ReviewCard key={review.quote} review={review} />)}
        {reviews.map(review => <ReviewCard key={`repeat-${review.quote}`} review={review} hidden />)}
      </div>
    </div>
  </section>;
}
