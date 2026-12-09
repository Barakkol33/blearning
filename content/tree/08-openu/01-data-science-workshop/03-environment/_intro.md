---
source: blearning/openu-cs/data-science-workshop/03-environment/_index.md
---
```bash
python -m venv .venv
.venv/bin/pip install -r requirements.txt          # Windows: .venv\Scripts\pip

# NLTK corpora for part 7 (~250 MB, one-off)
.venv/bin/python -c "import nltk; [nltk.download(p) for p in \
    ['punkt','punkt_tab','stopwords','wordnet','omw-1.4','gutenberg','brown', \
     'movie_reviews','conll2000','twitter_samples','averaged_perceptron_tagger_eng', \
     'tagsets_json','maxent_ne_chunker_tab','words']]"

.venv/bin/jupyter lab
```

Run the notebooks from this folder, so `import public_data` resolves. Python 3.12 is what `requirements.txt` is pinned against.

Environment notes worth keeping:

- **`setuptools` is required, not optional** — `memory_profiler` imports `distutils`, which Python 3.12 removed, and setuptools supplies the shim. Without it `%load_ext memory_profiler` fails.
- **Verify notebooks with the plain inline backend**, not `MPLBACKEND=Agg`. Jupyter closes figures at the end of each cell; Agg does not, so a 3-D axes from an earlier cell stays current and later cells fail with errors that don't exist in real use.
- Rendering trees with `export_graphviz` needs the system `graphviz` binary; `sklearn.tree.plot_tree` (used here) needs nothing.
