import Link from "next/link";
import { ArrowUpRight, PenLine, Star } from "lucide-react";
import { GOOGLE_BUSINESS_PROFILE_URL } from "@/lib/business-links";
import { GOOGLE_RATING, GOOGLE_WRITE_REVIEW_URL, googleReviews } from "@/lib/google-reviews";

export function GoogleRatingLink() {
  return (
    <Link className="rating-link" href="/#reviews">
      <Star aria-hidden="true" />
      <span><strong>{GOOGLE_RATING.score}</strong> on Google</span>
    </Link>
  );
}

export function GoogleReviews() {
  return (
    <section id="reviews" className="band band--desk reviews" aria-labelledby="reviews-title">
      <div className="wrap reviews__grid">
        <div>
          <h2 id="reviews-title">What our customers say</h2>
          <p className="reviews__rating">
            <strong>{GOOGLE_RATING.score}</strong>
            <span aria-hidden="true">{[1, 2, 3, 4, 5].map((star) => <Star key={star} />)}</span>
          </p>
          <p>{GOOGLE_RATING.count} reviews on Google, {GOOGLE_RATING.checkedOn}</p>
          <div className="reviews__actions">
            <a className="btn btn--line" href={GOOGLE_BUSINESS_PROFILE_URL} target="_blank" rel="noopener noreferrer">
              Read all reviews <ArrowUpRight size={16} aria-hidden="true" />
            </a>
            <a className="link" href={GOOGLE_WRITE_REVIEW_URL} target="_blank" rel="noopener noreferrer">
              <PenLine size={16} aria-hidden="true" /> Write a review
            </a>
          </div>
        </div>
        <ul className="reviews__list">
          {googleReviews.map(({ name, text }) => (
            <li key={name}>
              <figure>
                <blockquote><p>“{text}”</p></blockquote>
                <figcaption><span aria-hidden="true" data-initial={name[0]} />{name}</figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
