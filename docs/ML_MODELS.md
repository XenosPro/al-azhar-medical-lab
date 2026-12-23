# ML models

The two model features have separate runtime paths: CKD inference uses a FastAPI service; LabVision inference runs in the browser. Neither feature is established as a clinically validated medical device.

## CKD screening pipeline

### Verified implementation

`ai-service/train_model.py` fetches UCI CKD dataset ID 336 through `ucimlrepo`. It cleans column names and replaces `?` values with missing values. Numeric inputs use median imputation. Categorical inputs use most-frequent imputation followed by one-hot encoding. The resulting preprocessing and Random Forest classifier are saved together as `ai-service/model.joblib`.

The code defines a stratified 80/20 split with seed 42 and a Random Forest with 400 trees, maximum depth 12, minimum leaf size 2, balanced class weights, and seed 42. `ai-service/app.py` loads the artifact and exposes `GET /health` and `POST /screen`.

### Reproduction limitations

Training and evaluation import `ucimlrepo`, but it is missing from the current requirements file. Both workflows fetch the dataset online. The serialized model and its scikit-learn dependency version must remain compatible. No CKD performance values are stated here because the exact report/split correspondence has not been verified for this document.

## LabVision blood-cell classifier

### Training workflow supported by the notebook

The notebook uses directory labels `Parasitized` and `Uninfected`, resizes images to 160 × 160 RGB, and creates an 80/20 split with seed 42 and batch size 32. It builds a MobileNetV2 model with ImageNet weights and a frozen base, applies MobileNetV2 preprocessing, global average pooling, dropout (0.2), and a sigmoid output. The notebook compiles with Adam at 0.001, binary cross-entropy, accuracy, and AUC, and trains for up to five epochs with a best-validation-AUC checkpoint and early stopping.

### Browser runtime

The frontend uses TensorFlow.js `loadGraphModel` with `public/models/blood-cell/model.json`; three referenced shards must remain beside it under `public/models/blood-cell/`. The classifier expects a 160 × 160 × 3 input and interprets the model score as the Uninfected score. This inference happens in the browser.

### Evaluation checkpoint and lineage

`ai-service/vision/evaluate_labvision.py`, `test_blood_cell_model.py`, and `compare_keras.py` load `ai-service/vision/best_blood_cell_model.keras`. The browser model and that Keras file are distinct artifacts. The checked-in conversion evidence does not establish that the Keras file is the exact source checkpoint used to produce the browser graph. Do not describe that lineage as verified.

The evaluation scripts expect the local cell-image directory and can write evaluation output. Their dependencies and dataset availability are not fully declared for a clean clone. No numeric results are reported here because the result file, split, and current checkpoint correspondence have not been jointly verified for publication.

## Limitations

- The code performs cell-image classification, not whole-slide or patient-level diagnosis.
- Dataset provenance and exact local-copy rights are unresolved, particularly for the malaria images.
- A random image split may not establish patient-independent generalization; the repository does not show an independently validated clinical test set.
- The models are educational/experimental and are not validated to diagnose, rule out, or guide treatment for disease.
- Model artifact/version compatibility should be recorded before retraining or replacing runtime assets.
