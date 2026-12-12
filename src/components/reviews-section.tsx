
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import ReviewForm from "@/components/review-form";

export default async function ReviewsSection() {
  await connection();

  const supabase = await createClient();

  const { data: reviews, error } = await supabase
    .from("reviews")
    .select("name, rating, service, comment, owner_response")
    .eq("status", "published")
    .order("created_at", { ascending: false });

  // Service names for the review form's dropdown.
  const { data: serviceRows } = await supabase
    .from("services")
    .select("name, is_active")
    .order("sort_order", { ascending: true });

  // Overall average of the published reviews (FR-03.5), rounded to one
  // decimal place like the Admin Portal.
  const ratings = (reviews ?? []).map((review) => Number(review.rating) || 0);
  const average = ratings.length
    ? (ratings.reduce((sum, rating) => sum + rating, 0) / ratings.length).toFixed(1)
    : null;

  const serviceNames = (serviceRows ?? [])
    .filter((row) => row.is_active !== false && row.name)
    .map((row) => row.name as string);

  return (
    <section
      id="reviews"
      aria-labelledby="reviews-heading"
      className="bg-[#f8e9e7] py-12"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        {/* Section heading */}
        <div className="mx-auto max-w-3xl text-center">
          {/* Teal heading accents */}
          <div className="mb-3 flex items-center justify-center gap-4">
            <span
              aria-hidden="true"
              className="h-px w-12 bg-[#9dd3cb] sm:w-24"
            />

            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#326b63]">
              Client Experiences
            </p>

            <span
              aria-hidden="true"
              className="h-px w-12 bg-[#9dd3cb] sm:w-24"
            />
          </div>

          {/* Decorative stars */}
          <div
            aria-hidden="true"
            className="mb-3 text-xl tracking-[0.3em] text-[#9dd3cb]"
          >
            {"\u2605\u2605\u2605\u2605\u2605"}
          </div>

          {/* Main headline */}
          <h2
            id="reviews-heading"
            className="font-display text-3xl font-medium leading-tight tracking-tight text-[#1d1b22] sm:text-4xl lg:text-[40px]"
          >
            Built on trust.
            <span className="mt-1 block italic text-[#70438f]">
              Delivered with care.
            </span>
          </h2>

          {/* Introduction */}
          <p className="mx-auto mt-4 max-w-2xl text-base leading-7 text-[#5f5a66]">
            I take pride in providing dependable, personalized service
            with attention to the little details that make a difference.
            Hear what my clients have to say about their experiences.
          </p>

          {/* Overall average rating */}
          {!error && average && (
            <p className="mx-auto mt-5 inline-flex items-center gap-2 rounded-full border border-[#ead9d7] bg-white px-5 py-2 text-sm text-[#3d3846] shadow-sm">
              <span aria-hidden="true" className="text-lg leading-none text-[#9dd3cb]">
                {"★"}
              </span>
              <span>
                <span className="font-semibold text-[#1d1b22]">{average}</span>{" "}
                out of 5 average from {ratings.length}{" "}
                {ratings.length === 1 ? "review" : "reviews"}
              </span>
            </p>
          )}
        </div>

        {/* Database error state */}
        {error ? (
          <div className="mx-auto mt-7 max-w-2xl rounded-2xl border border-[#ead9d7] bg-white px-6 py-8 text-center shadow-sm">
            <h3 className="text-lg font-semibold text-[#1d1b22]">
              Reviews are temporarily unavailable.
            </h3>

            <p className="mt-3 text-sm leading-6 text-[#5f5a66]">
              Please check back later for customer feedback.
            </p>
          </div>
        ) : reviews && reviews.length > 0 ? (
          /* Published customer reviews */
          <div className="mt-7 grid grid-cols-1 items-start gap-6 md:grid-cols-2 lg:grid-cols-3">
            {reviews.map((review, index) => {
              const rating = Math.min(
                5,
                Math.max(0, Math.round(Number(review.rating) || 0))
              );

              return (
                <article
                  key={`${review.name}-${index}`}
                  className="flex flex-col rounded-2xl border border-[#ead9d7] bg-white p-5 shadow-[0_6px_20px_rgba(29,27,34,0.08)] transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
                >
                  {/* Star rating */}
                  <div
                    role="img"
                    aria-label={`${rating} out of 5 stars`}
                    className="flex gap-1 text-xl text-[#9dd3cb]"
                  >
                    {Array.from({ length: 5 }, (_, starIndex) => (
                      <span key={starIndex} aria-hidden="true">
                        {starIndex < rating ? "\u2605" : "\u2606"}
                      </span>
                    ))}
                  </div>

                  {/* Decorative quotation mark */}
                  <div
                    aria-hidden="true"
                    className="mt-3 h-8 font-serif text-5xl leading-none text-[#a87bc7]"
                  >
                    {"\u201C"}
                  </div>

                  {/* Customer comment */}
                  <blockquote className="mt-2 text-sm leading-6 text-[#3d3846]">
                    {review.comment}
                  </blockquote>

                  {/* Customer information */}
                  <div className="mt-5 border-t border-[#e9e4ee] pt-4">
                    <p className="font-semibold text-[#1d1b22]">
                      {review.name}
                    </p>

                    {review.service && (
                      <p className="mt-1 text-xs font-medium text-[#326b63]">
                        {review.service}
                      </p>
                    )}
                  </div>

                  {/* Business response */}
                  {review.owner_response && (
                    <div className="mt-4 rounded-xl border border-[#e3d5ed] bg-[#f3edf8] p-3">
                      <p className="text-xs font-semibold uppercase tracking-wider text-[#70438f]">
                        A Note from Evelyn
                      </p>

                      <p className="mt-2 text-sm leading-6 text-[#3d3846]">
                        {review.owner_response}
                      </p>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        ) : (
          /* Empty reviews state */
          <div className="mx-auto mt-7 max-w-2xl rounded-2xl border border-[#ead9d7] bg-white px-6 py-8 text-center shadow-sm">
            <div
              className="text-2xl tracking-wider text-[#9dd3cb]"
              aria-hidden="true"
            >
              {"\u2605\u2605\u2605\u2605\u2605"}
            </div>

            <h3 className="mt-4 font-display text-xl font-semibold text-[#1d1b22]">
              Your feedback matters.
            </h3>

            <p className="mt-3 text-sm leading-6 text-[#5f5a66]">
              Verified customer reviews will appear here once they
              have been approved and published.
            </p>
          </div>
        )}

        <ReviewForm services={serviceNames} />
      </div>
    </section>
  );
}
