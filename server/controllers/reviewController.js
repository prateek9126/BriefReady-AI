import { mutateCollection, readCollection } from '../storage/jsonStore.js';
import { sanitizeText } from '../utils/sanitize.js';

function stripPrivateFields(review) {
  const { email: _privateEmail, ...safe } = review;
  return safe;
}

export async function listApprovedReviews(_req, res, next) {
  try {
    const all = await readCollection('reviews');
    const approved = all.filter((r) => r.approved === true).map(stripPrivateFields);
    res.json({ reviews: approved });
  } catch (err) {
    next(err);
  }
}

export async function submitReview(req, res, next) {
  try {
    const { name, email, rating, comment } = req.validated;
    const newReview = {
      id: `rev_${Date.now()}`,
      name: sanitizeText(name, 100),
      email: sanitizeText(email, 160).toLowerCase(),
      rating,
      comment: sanitizeText(comment, 1500),
      isSample: false,
      approved: true,
      label: 'Submitted Review',
      createdAt: new Date().toISOString().slice(0, 10),
    };

    await mutateCollection('reviews', (reviews) => [newReview, ...reviews]);
    res.status(201).json({ review: stripPrivateFields(newReview) });
  } catch (err) {
    next(err);
  }
}

export async function moderateReview(req, res, next) {
  try {
    const { approved } = req.body || {};
    if (typeof approved !== 'boolean') {
      return res.status(400).json({ error: 'Boolean "approved" flag is required.' });
    }

    const updated = await mutateCollection('reviews', (reviews) => {
      let target = null;
      const next = reviews.map((r) => {
        if (r.id !== req.params.id) return r;
        target = { ...r, approved, moderatedAt: new Date().toISOString() };
        return target;
      });
      return { data: next, value: target };
    });

    if (!updated) return res.status(404).json({ error: 'Review not found.' });
    return res.json({ review: stripPrivateFields(updated) });
  } catch (err) {
    return next(err);
  }
}
