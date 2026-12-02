"""Machine-learning half of the detector: TF-IDF + logistic regression.

One multi-class model: labels are 'safe' plus each scam category. The scam
probability is 1 - P(safe), and the category is the most likely non-safe label.
"""
import csv
import re
from pathlib import Path

import joblib
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import FeatureUnion, Pipeline

BASE = Path(__file__).resolve().parent
DATASET = BASE / "data" / "dataset.csv"
MODEL_PATH = BASE / "models" / "salama.joblib"

_URL = re.compile(r"https?://\S+|\bwww\.\S+|\b\S+\.(?:com|co\.ke|xyz|top|click|info|site|online|icu|live|club)\S*", re.I)
_PHONE = re.compile(r"(?:\+?254|\b0)[17]\d{8}\b")
_CODE = re.compile(r"\b(?=[A-Z0-9]*\d)(?=[A-Z0-9]*[A-Z])[A-Z0-9]{10}\b")
_AMOUNT = re.compile(r"\b(?:ksh|kes|sh)\.?\s?[\d,]+(?:\.\d+)?", re.I)
_NUM = re.compile(r"\d+")


def normalize(text: str) -> str:
    """Replace personal / variable details with tokens. Also protects privacy."""
    text = _URL.sub(" <url> ", text)
    text = _PHONE.sub(" <phone> ", text)
    text = _CODE.sub(" <code> ", text)  # before lowercasing: codes are uppercase
    text = text.lower()
    text = _AMOUNT.sub(" <amt> ", text)
    text = _NUM.sub(" <num> ", text)
    return re.sub(r"\s+", " ", text).strip()


def build_pipeline() -> Pipeline:
    features = FeatureUnion([
        ("word", TfidfVectorizer(analyzer="word", ngram_range=(1, 2), min_df=1, sublinear_tf=True)),
        ("char", TfidfVectorizer(analyzer="char_wb", ngram_range=(3, 5), min_df=2, sublinear_tf=True)),
    ])
    clf = LogisticRegression(max_iter=3000, C=5.0, class_weight="balanced")
    return Pipeline([("features", features), ("clf", clf)])


def load_dataset(path=DATASET):
    texts, labels = [], []
    with open(path, newline="", encoding="utf-8") as f:
        for row in csv.DictReader(f):
            if row["text"].strip() and row["label"].strip():
                texts.append(normalize(row["text"]))
                labels.append(row["label"].strip())
    return texts, labels


_cached = None


def load_model(path=MODEL_PATH):
    """Return the trained pipeline, or None if it has not been trained yet."""
    global _cached
    if _cached is None and Path(path).exists():
        _cached = joblib.load(path)
    return _cached


def predict(text: str):
    """Return {'scam_probability', 'category', 'probabilities'} or None."""
    model = load_model()
    if model is None:
        return None
    probs = model.predict_proba([normalize(text)])[0]
    by_label = dict(zip(model.classes_, probs))
    scam_prob = 1.0 - by_label.get("safe", 0.0)
    scam_labels = {k: v for k, v in by_label.items() if k != "safe"}
    category = max(scam_labels, key=scam_labels.get) if scam_labels else "other"
    return {"scam_probability": float(scam_prob), "category": category,
            "probabilities": {k: round(float(v), 4) for k, v in by_label.items()}}
