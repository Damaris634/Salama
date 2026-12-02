"""Train and evaluate the model.  Run from the salama/ folder:

    python -m detector.train
"""
from collections import Counter

import joblib
import numpy as np
from sklearn.metrics import classification_report, confusion_matrix
from sklearn.model_selection import StratifiedKFold, cross_val_predict

from .model import MODEL_PATH, build_pipeline, load_dataset


def main():
    texts, labels = load_dataset()
    counts = Counter(labels)
    print("Dataset:", len(texts), "messages;", dict(counts))

    folds = min(5, min(counts.values()))
    cv = StratifiedKFold(n_splits=folds, shuffle=True, random_state=42)
    preds = cross_val_predict(build_pipeline(), texts, labels, cv=cv)

    print(f"\n=== {folds}-fold cross-validation, per category ===")
    print(classification_report(labels, preds, zero_division=0))

    # What matters most: scam vs safe
    y_true = np.array([l != "safe" for l in labels])
    y_pred = np.array([p != "safe" for p in preds])
    tp = int((y_true & y_pred).sum()); fp = int((~y_true & y_pred).sum())
    fn = int((y_true & ~y_pred).sum()); tn = int((~y_true & ~y_pred).sum())
    print("=== Scam vs safe ===")
    print(f"precision={tp / max(tp + fp, 1):.2f}  recall={tp / max(tp + fn, 1):.2f}")
    print(f"missed scams (false negatives)={fn}, honest messages flagged (false positives)={fp}")

    model = build_pipeline().fit(texts, labels)
    MODEL_PATH.parent.mkdir(parents=True, exist_ok=True)
    joblib.dump(model, MODEL_PATH)
    print("\nSaved model to", MODEL_PATH)


if __name__ == "__main__":
    main()
