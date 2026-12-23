# Project retrospective

## Objective

The project brings together a laboratory website and AI-focused learning work: appointment and account flows, CKD screening, blood-cell image classification, and a chatbot interface. The repository shows an effort to connect frontend features with independent APIs and model artifacts.

## Implemented components visible in source

- React/TypeScript single-page frontend built with Vite.
- Supabase client integration for authentication and appointment operations.
- CKD FastAPI service that loads a serialized preprocessing/classification pipeline.
- Browser-based LabVision inference using a TensorFlow.js graph model.
- Separate chatbot FastAPI service using the Google GenAI client.
- CKD and LabVision training/evaluation code and notebooks in the local working tree; some of these files are not currently tracked.

## Technical integration observations

The system keeps browser inference for LabVision separate from the CKD API. The CKD and chatbot features use HTTP APIs, while the frontend uses Supabase for account and appointment flows. Runtime assets have explicit paths, which makes preserving the current model locations important.

The working tree also contains multiple exported model packages, duplicate TensorFlow.js assets, local datasets, notebooks, and presentation material. Hash checks identify some exact duplicates, but several model archives differ and should remain preserved until their purpose is known.

## Challenges and constraints supported by the repository

- Python dependency declarations are incomplete for training: CKD scripts import `ucimlrepo`, which is absent from the current requirements; LabVision has no dedicated requirements file.
- Local datasets and parts of the ML work are not tracked, so a new clone cannot reproduce all training and evaluation workflows.
- CKD and malaria local-copy provenance need checking before public redistribution.
- Supabase schema and policy configuration are outside the repository, limiting what a new developer can verify from source alone.
- The browser TensorFlow.js export and Keras evaluation checkpoint are separate files, and their exact lineage is not documented.

## Known limitations

No independent clinical validation is established by the repository. Dataset splitting, evaluation artifacts, model lineage, and exact dependency compatibility need further verification. The application must not be represented as a diagnostic or treatment system.

## Future improvements

These are recommendations, not completed work:

1. Verify and document dataset identity, attribution, and redistribution rights.
2. Add tested dependency declarations for CKD training, LabVision, and chatbot services.
3. Record hashes, versions, and conversion steps linking training checkpoints to runtime exports.
4. Document Supabase schema, RPC contracts, auth settings, and RLS after dashboard verification.
5. Add a clean-clone setup/reproduction check and document its actual results.
6. Review screenshots, reports, presentations, and notebooks for privacy and publication rights before including them.
