---
source: blearning/openu-cs/data-science-workshop/02-the-notebooks/_index.md
---
| File                                                             | Covers |
| ---------------------------------------------------------------- | ------ |
| [`1-2-3-basics.ipynb`](https://github.com/Barakkol33/openu/blob/main/data-science-workshop/1-2-3-basics.ipynb)                       | Python & Jupyter tooling (profiling, debugging) · pandas · visualization & dimensionality reduction (PCA, manifold learning, plotly) — **plus a general cheatsheet** (numpy / pandas / matplotlib / Jupyter magics) at the end |
| [`4-unsupervised-learning.ipynb`](https://github.com/Barakkol33/openu/blob/main/data-science-workshop/4-unsupervised-learning.ipynb) | K-means · GMM · agglomerative clustering · linear / isotonic / polynomial / logistic regression |
| [`5-supervised-learning.ipynb`](https://github.com/Barakkol33/openu/blob/main/data-science-workshop/5-supervised-learning.ipynb)     | KNN · decision trees & random forests · naive Bayes · SVM & SVR · train/test discipline |
| [`6-neural-networks.ipynb`](https://github.com/Barakkol33/openu/blob/main/data-science-workshop/6-neural-networks.ipynb)             | perceptron & XOR · feed-forward + back-propagation from scratch · `MLPClassifier` / `MLPRegressor` · activations · MNIST weight visualization |
| [`7-nlp.ipynb`](https://github.com/Barakkol33/openu/blob/main/data-science-workshop/7-nlp.ipynb)                                     | corpora & frequency analysis · concordance / similar / dispersion · bag-of-words classification · POS tagging · chunking & IOB · tweet sentiment (and its label leakage) — **plus a "beyond the basics" appendix**: TF-IDF, n-grams, stemming vs lemmatization, BPE, embeddings, LDA, NER, evaluation, transformers/LLMs, Hebrew NLP |
| [`7-nlp-talk.ipynb`](https://github.com/Barakkol33/openu/blob/main/data-science-workshop/7-nlp-talk.ipynb)                           | a compact companion for a talk: the bag-of-words pipeline end to end, plus one-slide demonstrations (tokenization, stop words and negation, what a bag of words discards, why one split is not enough, choosing the vocabulary size) |
| [`public_data.py`](https://github.com/Barakkol33/openu/blob/main/data-science-workshop/public_data.py)                               | one loader per dataset; downloads from the original publisher on first use and caches under `data/` |

Structure inside each part:

1. **Main ideas & strategy** — what the part is about.
2. **Problems it solves & how** — the motivation.
3. **Tools / algorithms** — for each: _input → output → how it works_, then the runnable version.
4. **Near-real-world examples** — end-to-end scenarios on real data.

Anything tied to one specific algorithm is documented in that algorithm's own section; only what is useful _everywhere_ goes in the cheatsheet.

## Data

Every dataset is public and fetched from its source by [`public_data.py`](https://github.com/Barakkol33/openu/blob/main/data-science-workshop/public_data.py) — nothing is redistributed in this repository.

| Dataset | Publisher |
| --- | --- |
| Iris; Wisconsin Diagnostic Breast Cancer | [UCI Machine Learning Repository](https://archive.ics.uci.edu/) |
| US death rates and life expectancy since 1900 | US National Center for Health Statistics, via [data.cdc.gov](https://data.cdc.gov/) |
| US heart-disease mortality by county | CDC Interactive Atlas of Heart Disease and Stroke, via [data.cdc.gov](https://data.cdc.gov/) |
| NYC air quality; NYC population by neighbourhood; NYC posted speed limits | [NYC Open Data](https://opendata.cityofnewyork.us/) |
| Ames house prices (De Cock, 2011); MNIST | [OpenML](https://www.openml.org/) |
| Handwritten digits (8×8) | bundled with scikit-learn |
| Gutenberg, Brown, film reviews, CoNLL-2000, tweets | [NLTK data](https://www.nltk.org/nltk_data/) |

Public datasets get updated, so a re-run can move a number slightly from what the stored outputs show.
