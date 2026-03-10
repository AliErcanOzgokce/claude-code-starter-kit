# Project: TODO: Project Name

## Overview

<!-- TODO: customize — what problem does this solve? what data? -->

A data science / machine learning project built with Python for [analysis/modeling/pipeline].

## Architecture

```
/
├── data/
│   ├── raw/              # Original immutable data
│   ├── processed/        # Cleaned, transformed data
│   └── external/         # Third-party data sources
├── notebooks/            # Jupyter notebooks (exploration, reports)
├── src/
│   ├── data/             # Data loading, cleaning, transformation
│   ├── features/         # Feature engineering
│   ├── models/           # Model definitions, training, evaluation
│   ├── visualization/    # Plotting utilities
│   └── utils/            # Shared helpers
├── models/               # Serialized trained models (.pkl, .pt)
├── configs/              # Experiment configs (YAML/JSON)
├── tests/                # Unit and integration tests
├── pyproject.toml        # Project metadata and dependencies
└── Makefile              # Common commands
```

<!-- TODO: customize — adjust for your ML framework and workflow -->

## Build & Run

```bash
# Create virtual environment
python -m venv .venv
source .venv/bin/activate

# Install dependencies
pip install -e ".[dev]"

# Run tests
pytest

# Run specific test
pytest tests/test_features.py -v

# Start Jupyter Lab
jupyter lab

# Run training pipeline
# TODO: customize
python -m src.models.train --config configs/experiment.yaml

# Run inference
# TODO: customize
python -m src.models.predict --input data/processed/test.csv

# Lint and format
ruff check .
ruff format .

# Type check
mypy src/
```

## Code Style

### Data Processing

```python
# GOOD: pipeline functions, typed, documented transformations
def clean_user_data(df: pd.DataFrame) -> pd.DataFrame:
    """Remove duplicates and normalize email addresses."""
    return (
        df.drop_duplicates(subset=["user_id"])
        .assign(email=lambda x: x["email"].str.lower().str.strip())
        .dropna(subset=["email"])
    )

# BAD: mutation, no types, unnamed operations
def clean(df):
    df.drop_duplicates(inplace=True)
    df["email"] = df["email"].apply(lambda x: x.lower() if x else x)
    return df
```

### Model Training

```python
# GOOD: config-driven, reproducible, logged
@dataclass
class TrainConfig:
    learning_rate: float = 1e-3
    batch_size: int = 32
    epochs: int = 100
    seed: int = 42

def train(config: TrainConfig, train_data: Dataset) -> Model:
    set_seed(config.seed)
    model = create_model()
    optimizer = Adam(model.parameters(), lr=config.learning_rate)
    # ... training loop with logging
    return model

# BAD: magic numbers, no reproducibility
def train(data):
    model = SomeModel()
    model.fit(data, epochs=100, lr=0.001)
    return model
```

### Feature Engineering

```python
# GOOD: pure functions, composable, testable
def compute_rolling_mean(
    df: pd.DataFrame, column: str, window: int
) -> pd.Series:
    """Compute rolling mean for a given column and window size."""
    return df[column].rolling(window=window, min_periods=1).mean()

def build_features(df: pd.DataFrame) -> pd.DataFrame:
    """Build all features from raw data."""
    return df.assign(
        revenue_7d_avg=lambda x: compute_rolling_mean(x, "revenue", 7),
        revenue_30d_avg=lambda x: compute_rolling_mean(x, "revenue", 30),
        is_weekend=lambda x: x["date"].dt.dayofweek >= 5,
    )
```

### Notebooks

```python
# GOOD: notebooks for exploration and reporting ONLY
# Production code lives in src/ and is imported into notebooks:
from src.data.loader import load_training_data
from src.features.builder import build_features
from src.visualization.plots import plot_feature_importance

data = load_training_data()
features = build_features(data)
plot_feature_importance(model, features)

# BAD: 500-line notebook with all training logic, copy-pasted between notebooks
```

## Key Decisions

<!-- TODO: customize -->

- **Framework**: [scikit-learn / PyTorch / TensorFlow / XGBoost] — [rationale]
- **Experiment tracking**: [MLflow / Weights & Biases / DVC] — [rationale]
- **Data storage**: [Local files / S3 / BigQuery / DVC] — [rationale]
- **Environment**: [venv / conda / Docker] — [rationale]

## Testing

```python
# Test feature engineering
def test_compute_rolling_mean():
    df = pd.DataFrame({"value": [1.0, 2.0, 3.0, 4.0, 5.0]})
    result = compute_rolling_mean(df, "value", window=3)
    assert result.iloc[0] == 1.0  # min_periods=1
    assert result.iloc[2] == 2.0  # mean(1, 2, 3)
    assert result.iloc[4] == 4.0  # mean(3, 4, 5)

# Test data cleaning
def test_clean_user_data_removes_duplicates():
    df = pd.DataFrame({
        "user_id": [1, 1, 2],
        "email": ["A@B.com", "a@b.com", "c@d.com"],
    })
    result = clean_user_data(df)
    assert len(result) == 2
    assert result["email"].iloc[0] == "a@b.com"
```

- Test data transformations with small synthetic DataFrames
- Test model training converges on a tiny dataset (smoke test)
- Test feature engineering produces expected columns and dtypes
- Use fixtures for shared test data

## Never Do This

1. **Never modify raw data files** — raw data is immutable; write processed data separately
2. **Never hardcode file paths** — use config files or environment variables
3. **Never train without setting random seeds** — reproducibility is non-negotiable
4. **Never commit large data files or model artifacts** — use DVC, Git LFS, or cloud storage
5. **Never put production logic in notebooks** — notebooks are for exploration; refactor to `src/`

## Common Patterns

### Config-driven experiments

```yaml
# configs/experiment.yaml
model:
  type: xgboost
  params:
    max_depth: 6
    learning_rate: 0.1
    n_estimators: 500
data:
  train: data/processed/train.csv
  test: data/processed/test.csv
features:
  - revenue_7d_avg
  - revenue_30d_avg
  - is_weekend
```

### Reproducible environment

```toml
# pyproject.toml
[project]
name = "my-ml-project"
requires-python = ">=3.11"
dependencies = [
    "pandas>=2.0",
    "scikit-learn>=1.3",
    "numpy>=1.24",
]

[project.optional-dependencies]
dev = ["pytest", "ruff", "mypy", "jupyter"]
```

### Data versioning with DVC

```bash
# Track large files without committing to git
dvc add data/raw/dataset.csv
git add data/raw/dataset.csv.dvc data/raw/.gitignore
git commit -m "feat(data): add raw dataset v1"
dvc push
```

## Environment Variables

<!-- TODO: customize -->

| Variable | Required | Description |
|----------|----------|-------------|
| `DATA_DIR` | No | Override default data directory |
| `MLFLOW_TRACKING_URI` | No | MLflow server URL |
| `WANDB_API_KEY` | For W&B | Weights & Biases API key |
