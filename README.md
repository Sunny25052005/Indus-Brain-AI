# 🧠 Indus Brain

**AI-Powered Industrial Document Intelligence Platform**

Indus Brain is an enterprise-grade AI platform that revolutionizes how industrial organizations manage, analyze, and extract insights from their technical documentation. Using advanced multi-agent AI architecture, it transforms scattered PDFs into actionable intelligence.

![Indus Brain](https://img.shields.io/badge/Indus-Brain-blue) ![Hackathon](https://img.shields.io/badge/Hackathon-Project-green) ![AI](https://img.shields.io/badge/AI-Multi--Agent-purple)

---

## 🌟 Features

### 🤖 Multi-Agent AI System
- **Coordinator Agent**: Intelligently routes questions to specialized AI agents
- **Expert Knowledge Agent**: Provides accurate technical answers from documents
- **Compliance Agent**: Analyzes documents for safety and regulatory compliance
- **Maintenance Agent**: Predicts equipment failures and suggests preventive maintenance
- **Lessons Learned Agent**: Extracts insights from incident reports

### 📊 Intelligent Dashboard
- Real-time document analytics
- Equipment health monitoring
- Risk distribution visualization
- Compliance issue tracking
- Recent activity feed
- Smart notifications

### 🔍 Advanced Document Processing
- PDF upload and ingestion
- Semantic search with vector embeddings
- Source-referenced answers
- Confidence scoring
- Related equipment suggestions

### 📈 Knowledge Graph
- Interactive force-directed graph visualization
- Equipment-maintenance-safety relationships
- Dynamic node coloring by category
- Real-time graph updates

### 📄 Downloadable Reports
- Maintenance Analysis Reports
- Compliance Audit Reports
- Risk Assessment Reports
- Incident Summary Reports
- Professional PDF formatting with company branding

---

## 🛠️ Tech Stack

### Frontend
- **React 18** - Modern UI framework
- **Vite** - Fast build tool
- **Tailwind CSS v4** - Utility-first styling
- **Recharts** - Data visualization
- **React Force Graph 2D** - Knowledge graph visualization
- **Lucide Icons** - Beautiful icon set

### Backend
- **FastAPI** - High-performance Python web framework
- **LangChain** - AI orchestration framework
- **Google Gemini AI** - Generative AI model (gemini-1.5-flash)
- **HuggingFace Transformers** - Embeddings (all-MiniLM-L6-v2)
- **ChromaDB** - Vector database for semantic search
- **ReportLab** - PDF report generation
- **PyPDF** - PDF text extraction

---

## 🚀 Installation

### Prerequisites
- Python 3.8+
- Node.js 18+
- Google Gemini API Key

### Backend Setup

```bash
cd indus-brain-backend

# Install dependencies
pip install fastapi uvicorn python-multipart langchain langchain-community chromadb sentence-transformers google-generativeai pypdf reportlab

# Set environment variable
set GEMINI_API_KEY=your_api_key_here

# Run backend
python -m uvicorn main:app --reload
```

Backend will run on: `http://127.0.0.1:8000`

### Frontend Setup

```bash
cd indus-brain-frontend

# Install dependencies
npm install

# Run frontend
npm run dev
```

Frontend will run on: `http://localhost:5173`

---

## 📁 Project Structure

```
ET Hackthon/
├── indus-brain-backend/
│   ├── main.py              # FastAPI application
│   ├── rag.py               # AI agents and RAG logic
│   ├── uploads/             # Uploaded PDF storage
│   ├── sample_documents/    # Demo PDF documents
│   ├── reports/             # Generated PDF reports
│   └── requirements.txt     # Python dependencies
├── indus-brain-frontend/
│   ├── src/
│   │   ├── App.jsx         # Main React component
│   │   ├── index.css       # Global styles
│   │   └── main.jsx        # React entry point
│   ├── package.json        # Node dependencies
│   └── vite.config.js      # Vite configuration
└── README.md              # This file
```

---

## 🎯 API Endpoints

### Document Management
- `POST /upload` - Upload and ingest PDF documents
- `GET /documents` - List uploaded documents

### AI Chat & Analysis
- `POST /chat` - Ask questions about documents (RAG)
- `POST /compliance` - Analyze document compliance
- `POST /maintenance` - Get maintenance intelligence
- `POST /lessons-learned` - Analyze incident reports
- `POST /coordinator` - Multi-agent coordination

### Reports
- `POST /generate-report` - Generate downloadable PDF reports

---

## 💡 Usage Examples

### Upload a Document
```bash
curl -X POST "http://127.0.0.1:8000/upload" \
  -F "file=@pump_manual.pdf"
```

### Ask a Question
```bash
curl -X POST "http://127.0.0.1:8000/chat" \
  -H "Content-Type: application/json" \
  -d '{"question": "Why did Pump P101 fail?"}'
```

### Check Compliance
```bash
curl -X POST "http://127.0.0.1:8000/compliance" \
  -H "Content-Type: application/json" \
  -d '{"filename": "safety_sop.pdf"}'
```

### Generate Report
```bash
curl -X POST "http://127.0.0.1:8000/generate-report" \
  -H "Content-Type: application/json" \
  -d '{"report_type": "maintenance", "data": {"equipment_name": "P-101", "risk_score": 8}}' \
  --output report.pdf
```

---

## 🎨 Screenshots

### Dashboard
![Dashboard](#) - Professional industrial dashboard with real-time metrics

### Document Upload
![Upload](#) - Drag-and-drop PDF upload with progress tracking

### AI Chat
![Chat](#) - Interactive Q&A with confidence scores and recommendations

### Knowledge Graph
![Graph](#) - Interactive equipment relationship visualization

### Analytics
![Analytics](#) - Document types, risk distribution, and equipment health charts

---

## 🏆 Hackathon Highlights

- **Multi-Agent Architecture**: First industrial platform with coordinated AI agents
- **Real-Time Analytics**: Live dashboard with 6 key metrics
- **Professional Reports**: Downloadable PDFs with company branding
- **Knowledge Graph**: Visual equipment-maintenance-safety relationships
- **Smart Recommendations**: AI-suggested next actions after every query

---

## 🤝 Team

Built for the ET Hackathon by the Industrial AI Team.

---

## 📝 License

This project is open source and available under the MIT License.

---

## 🔮 Future Scope

- Integration with industrial IoT sensors
- Real-time equipment monitoring
- Predictive maintenance scheduling
- Multi-language support
- Mobile application
- Cloud deployment scalability
- Enterprise authentication (SSO, RBAC)

---

## 📞 Support

For questions or support, please open an issue on GitHub or contact the development team.

---

**Built with ❤️ for Industrial Excellence**

