import Link from "next/link";
import { ArrowUpRight, Star } from "lucide-react";
import { GOOGLE_BUSINESS_PROFILE_URL } from "@/lib/business-links";
import { GOOGLE_RATING, GOOGLE_WRITE_REVIEW_URL, googleReviews } from "@/lib/google-reviews";

export function GoogleRatingLink() {
  return (
    <Link className="rating-link" href="/#reviews">
      <Star aria-hidden="true" />
      <span>{GOOGLE_RATING.score} on Google</span>
    </Link>
  );
}

export function GoogleReviews() {
  return (
    <section id="reviews" className="band reviews" aria-labelledby="reviews-title">
      <div className="wrap">
        <div className="reviews__head">
          <h2 id="reviews-title">Rated {GOOGLE_RATING.score} on Google</h2>
          <p className="reviews__rating">
            <span aria-hidden="true">{[1, 2, 3, 4, 5].map((star) => <Star key={star} />)}</span>
            {GOOGLE_RATING.count} reviews, {GOOGLE_RATING.checkedOn}
          </p>
          <div className="reviews__actions">
            <a className="link" href={GOOGLE_BUSINESS_PROFILE_URL} target="_blank" rel="noopener noreferrer">
              Read all reviews <ArrowUpRight size={16} aria-hidden="true" />
            </a>
            <a className="link" href={GOOGLE_WRITE_REVIEW_URL} target="_blank" rel="noopener noreferrer">Write a review</a>
          </div>
        </div>
        <ul className="reviews__list">
          {googleReviews.map(({ name, text }) => (
            <li key={name}>
              <figure>
                <blockquote><p>“{text}”</p></blockquote>
                <figcaption>{name}</figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
