import { useState, useEffect } from "react";
import "./ReviewModal.css";

const API = "http://localhost:5000/api";

function ReviewModal({ product, user, language, darkMode, onClose, onReviewSaved }) {
  const [rating, setRating]     = useState(0);
  const [hovered, setHovered]   = useState(0);
  const [comment, setComment]   = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [existing, setExisting] = useState(null); // recenzia existentă din DB

  // Încarcă recenzia existentă a userului pentru acest produs
  useEffect(() => {
    if (!user || !product?.id) return;
    fetch(`${API}/reviews/${product.id}`, { credentials: "include" })
      .then(r => r.json())
      .then(data => {
        if (!Array.isArray(data)) return;
        // Găsește recenzia userului curent
        const mine = data.find(r => r.user_name === user.name || r.nickname === user.nickname);
        if (mine) {
          setExisting(mine);
          setRating(mine.rating);
          setComment(mine.comment || "");
        }
      })
      .catch(() => {});
  }, [product?.id, user]);

  const handleSubmit = async () => {
    if (!rating || !user) return;
    try {
      const res = await fetch(`${API}/reviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          product_id: product.id,
          rating,
          comment,
        }),
      });

      if (!res.ok) throw new Error("Eroare server");

      setSubmitted(true);
      if (onReviewSaved) onReviewSaved(); // reîncarcă recenziile în ProductCard
      setTimeout(onClose, 1500);
    } catch (err) {
      console.error("Eroare salvare recenzie:", err);
    }
  };

  const productName = language === "ro" ? product.nameRO : product.nameEN;

  return (
    <div className="review-overlay" onClick={onClose}>
      <div
        className={`review-modal${darkMode ? " dark" : ""}`}
        onClick={e => e.stopPropagation()}
      >
        <button className="review-close" onClick={onClose}>✕</button>

        <h3 className="review-modal-title">
          {language === "ro" ? "Lasă o recenzie" : "Leave a review"}
        </h3>
        <p className="review-product-name">{productName}</p>

        {submitted ? (
          <div className="review-success">
            ✅ {language === "ro" ? "Recenzie salvată!" : "Review saved!"}
          </div>
        ) : (
          <>
            {/* STELE */}
            <div className="star-picker">
              {[1, 2, 3, 4, 5].map(s => (
                <span
                  key={s}
                  className={`star${s <= (hovered || rating) ? " active" : ""}`}
                  onMouseEnter={() => setHovered(s)}
                  onMouseLeave={() => setHovered(0)}
                  onClick={() => setRating(s)}
                >★</span>
              ))}
            </div>
            <p className="star-label">
              {rating === 1 ? (language === "ro" ? "Slab"       : "Poor")      :
               rating === 2 ? (language === "ro" ? "Acceptabil" : "Fair")      :
               rating === 3 ? (language === "ro" ? "Bun"        : "Good")      :
               rating === 4 ? (language === "ro" ? "Foarte bun" : "Very good") :
               rating === 5 ? (language === "ro" ? "Excelent!"  : "Excellent!") : ""}
            </p>

            {/* COMENTARIU */}
            <textarea
              className={`review-textarea${darkMode ? " dark" : ""}`}
              rows={4}
              placeholder={language === "ro" ? "Spune-ne părerea ta..." : "Share your thoughts..."}
              value={comment}
              onChange={e => setComment(e.target.value)}
            />

            {!user && (
              <p className="review-login-warn">
                ⚠️ {language === "ro"
                  ? "Trebuie să fii conectat pentru a lăsa o recenzie."
                  : "You must be logged in to leave a review."}
              </p>
            )}

            <button
              className="review-submit-btn"
              onClick={handleSubmit}
              disabled={!rating || !user}
            >
              {existing
                ? (language === "ro" ? "Actualizează recenzia" : "Update review")
                : (language === "ro" ? "Trimite recenzia"      : "Submit review")}
            </button>
          </>
        )}
      </div>
    </div>
  );
}

export default ReviewModal;