# DocIntel — Document Version Comparison & Intelligence Platform

DocIntel is a full-stack web application that helps users manage document versions, compare revisions, and understand important changes through AI-assisted analysis. It combines line-by-line text comparison with summaries and risk insights generated using the Google Gemini API.

Developed as part of an **8-week remote internship at Sopra Steria, Noida (July–August 2026)**.


## Overview

Documents such as company policies, agreements, and technical reports often go through several revisions. Reviewing each version manually can be time-consuming, especially when changes affect important terms or requirements.

DocIntel brings document upload, version management, change detection, and AI-assisted analysis into a single application. It helps users identify what changed between versions and understand the potential impact of those changes.

## Key Features

1. **Multi-format Document Upload**  
   Upload PDF, DOCX, and TXT files, with support for single and batch uploads.

2. **Automatic Version Management**  
   Groups related documents based on their names and maintains version history, such as v1, v2, and v3.

3. **Image Tracking**  
   Detects embedded images in supported documents and tracks image additions or removals between versions.

4. **Visual Document Comparison**  
   Displays line-by-line differences with line numbers and color-coded highlights for additions, deletions, and modifications.

5. **AI-powered Change Analysis**  
   Uses Google Gemini to summarize changes and identify potential legal, financial, and operational risks.

6. **Multi-version Evolution Analysis**  
   Analyzes selected versions to summarize how a document has changed over time.

7. **AI Document Chat**  
   Allows users to ask questions about uploaded documents and retrieve document-specific information.

8. **Report Export**  
   Provides printable PDF reports for document analysis and comparison results.

9. **User Authentication**  
   Supports user authentication using JWT and password hashing with bcrypt.



## Technology Stack

| Component | Technology | Purpose |
|---|---|---|
| Frontend | React 18, Vite | Builds the user interface and manages interactive views. |
| Styling | CSS3 | Provides responsive layouts and print-specific styling for PDF reports. |
| Backend | Python 3.11+, FastAPI, Uvicorn | Handles API requests, document processing, and AI integration. |
| Database | MySQL 8.0 | Stores user accounts, document groups, version records, extracted text, and reports. |
| AI Integration | Google Gemini API, `google-genai` | Generates document summaries, change explanations, and risk assessments. |
| Document Processing | `pypdf`, `python-docx` | Extracts text and supports document content processing. |
| Text Comparison | Python `difflib.SequenceMatcher` | Identifies textual differences between document versions. |
| Authentication | `PyJWT`, `bcrypt` | Supports token-based authentication and secure password hashing. |


## How It Works

The application follows a workflow that combines document processing, version management, text comparison, and AI-generated insights.

1. Upload a PDF, DOCX, or TXT file
                 |
                 v
2. Extract document text and calculate file statistics
                 |
                 v
3. Store document information and version history in MySQL
                 |
                 v
4. Select document versions for comparison
                 |
                 v
5. Compare text using Python difflib
                 |
                 v
6. Send relevant changes to Gemini for analysis
                 |
                 v
7. Display the visual comparison and AI-generated report
                 |
                 v
8. Export the results as a PDF report

### How the comparison works

- **Text comparison:** Python's `difflib` identifies textual changes without relying on an AI model to calculate the differences.
- **AI analysis:** Gemini interprets the identified changes and generates explanations of their potential significance.
- **Version tracking:** MySQL maintains document records and their associated versions so users can review document history.

Separating text comparison from AI analysis helps distinguish the detected textual changes from the AI-generated interpretation of those changes.

## Project Structure

document-intelligence-platform/
├── frontend/
│   └── src/
│       ├── components/
│       ├── pages/
│       ├── services/
│       ├── styles/
│       ├── App.jsx
│       └── main.jsx
│
├── backend/
│   ├── main.py
│   ├── routes/
│   ├── services/
│   └── ...
│
├── README.md
└── .gitignore

*The directory names above are illustrative. Adjust this section to match the actual structure of your repository.*

## Getting Started

### Prerequisites

Install the following before running the application:

- Python 3.11 or later
- Node.js and npm
- MySQL 8.0 or later
- A Google Gemini API key

### 1. Clone the repository

```bash
git clone https://github.com/rhithika16/document-intelligence-platform.git
cd document-intelligence-platform
```

### 2. Configure the backend

Create and activate a Python virtual environment:

```bash
python -m venv .venv
```

On Windows PowerShell:

```powershell
.\.venv\Scripts\Activate.ps1
```

Install the backend dependencies using the dependency file available in your repository. For example, if you have a `requirements.txt` file:

```bash
pip install -r requirements.txt
```

Configure your MySQL connection and Gemini API key using environment variables or the configuration method implemented in your backend. Keep API keys and database passwords out of version control.

Start the FastAPI server using the entry point configured in your project. For example, if the application instance is `app` in `main.py`:

```bash
uvicorn main:app --reload
```

The API documentation is typically available at:

```text
http://127.0.0.1:8000/docs
```

### 3. Configure the frontend

Open a separate terminal and navigate to the frontend directory:

```bash
cd frontend
npm install
npm run dev
```

Open the local URL displayed by Vite in your terminal.

> **Note:** The commands and paths above assume a conventional project layout. Confirm the backend entry point, dependency file, environment variable names, and frontend configuration against your repository before using these instructions unchanged.

---

## Future Improvements

Potential areas for further development include:

- More detailed visual comparison of embedded images and diagrams.
- Retrieval-augmented generation (RAG) for document-grounded question answering.
- More granular role-based access control.
- Improved document processing and comparison for large files.
- Cloud object storage integration and deployment.

---

## Acknowledgements

Developed during an internship at **Sopra Steria, Noida**, as a project exploring document processing, version comparison, and AI-assisted analysis.
