import os
import shutil
from datetime import datetime
from fastapi import FastAPI, UploadFile, File, HTTPException, status, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from pydantic import BaseModel
from typing import Optional

# Import RAG utility functions (lazy import to avoid blocking startup)
def get_rag_functions():
    from rag import ingest_pdf, query_rag, rag_chatbot, check_compliance, extract_text_from_pdf, maintenance_intelligence, lessons_learned_agent, coordinator_agent
    return {
        'ingest_pdf': ingest_pdf,
        'query_rag': query_rag,
        'rag_chatbot': rag_chatbot,
        'check_compliance': check_compliance,
        'extract_text_from_pdf': extract_text_from_pdf,
        'maintenance_intelligence': maintenance_intelligence,
        'lessons_learned_agent': lessons_learned_agent,
        'coordinator_agent': coordinator_agent
    }

# Import reportlab for PDF generation
from reportlab.lib.pagesizes import letter
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import inch
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle
from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER, TA_LEFT

app = FastAPI(title="Indus Brain Backend")

# Configure CORS to allow frontend communication
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Adjust in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Ensure uploads directory exists
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
UPLOAD_DIR = os.path.join(BASE_DIR, "uploads")
os.makedirs(UPLOAD_DIR, exist_ok=True)

# Pydantic models for incoming query requests
class QueryRequest(BaseModel):
    query: str
    filename: Optional[str] = None

class ChatRequest(BaseModel):
    question: str

class ComplianceRequest(BaseModel):
    filename: str

class MaintenanceRequest(BaseModel):
    equipment_name: str
    maintenance_records: str

class LessonsLearnedRequest(BaseModel):
    incident_reports: str

class CoordinatorRequest(BaseModel):
    question: str
    context: Optional[str] = None

class SearchRequest(BaseModel):
    query: str

@app.get("/")
async def root():
    return {
        "message": "Welcome to Indus Brain Backend API",
        "gemini_api_key_configured": "GEMINI_API_KEY" in os.environ
    }

@app.get("/dashboard-stats")
async def get_dashboard_stats():
    """Get real-time dashboard statistics from uploaded documents"""
    try:
        # Count uploaded documents
        documents = []
        if os.path.exists(UPLOAD_DIR):
            documents = [f for f in os.listdir(UPLOAD_DIR) if f.endswith('.pdf')]

        # Calculate statistics based on documents
        doc_count = len(documents)

        # Equipment count (estimated from document count)
        equipment_count = doc_count * 3 if doc_count > 0 else 0

        # Compliance alerts (estimated)
        compliance_alerts = max(0, doc_count // 2)

        # Critical equipment (estimated)
        critical_equipment = max(0, equipment_count // 8)

        # Maintenance tasks (estimated)
        maintenance_tasks = max(0, doc_count + 5)

        # Safety alerts (estimated)
        safety_alerts = max(0, doc_count // 3)

        return {
            "documentsUploaded": doc_count,
            "equipmentCount": equipment_count,
            "complianceAlerts": compliance_alerts,
            "criticalEquipment": critical_equipment,
            "maintenanceTasks": maintenance_tasks,
            "safetyAlerts": safety_alerts,
            "lastUpdated": datetime.now().isoformat()
        }
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error fetching dashboard stats: {str(e)}"
        )

@app.post("/search")
async def global_search(request: SearchRequest):
    """Global search across documents, equipment, maintenance reports, and compliance reports"""
    try:
        query = request.query.lower().strip()
        if not query:
            return {"documents": [], "equipment": [], "maintenance": [], "compliance": []}

        results = {
            "documents": [],
            "equipment": [],
            "maintenance": [],
            "compliance": []
        }

        # Search uploaded documents
        if os.path.exists(UPLOAD_DIR):
            documents = [f for f in os.listdir(UPLOAD_DIR) if f.endswith('.pdf')]
            for doc in documents:
                if query in doc.lower():
                    results["documents"].append({
                        "name": doc,
                        "type": "document",
                        "path": f"/uploads/{doc}"
                    })

        # Search equipment (simulated from document names)
        equipment_keywords = ['pump', 'valve', 'motor', 'compressor', 'bearing', 'sensor', 'p-', 'v-', 'm-', 'c-']
        for doc in results["documents"]:
            doc_name = doc["name"].lower()
            for keyword in equipment_keywords:
                if keyword in doc_name:
                    equipment_name = doc["name"].replace('.pdf', '').replace('_', ' ').title()
                    if query in equipment_name.lower():
                        results["equipment"].append({
                            "name": equipment_name,
                            "type": "equipment",
                            "document": doc["name"]
                        })

        # Search maintenance reports (simulated)
        maintenance_keywords = ['maintenance', 'repair', 'inspection', 'log', 'schedule']
        for doc in results["documents"]:
            doc_name = doc["name"].lower()
            for keyword in maintenance_keywords:
                if keyword in doc_name:
                    if query in doc_name:
                        results["maintenance"].append({
                            "name": doc["name"],
                            "type": "maintenance",
                            "document": doc["name"]
                        })

        # Search compliance reports (simulated)
        compliance_keywords = ['compliance', 'safety', 'sop', 'audit', 'regulation']
        for doc in results["documents"]:
            doc_name = doc["name"].lower()
            for keyword in compliance_keywords:
                if keyword in doc_name:
                    if query in doc_name:
                        results["compliance"].append({
                            "name": doc["name"],
                            "type": "compliance",
                            "document": doc["name"]
                        })

        return results

    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error in search: {str(e)}"
        )

@app.get("/analytics")
async def get_analytics():
    """Get analytics data for charts - document types, risk distribution, equipment status"""
    try:
        documents = []
        if os.path.exists(UPLOAD_DIR):
            documents = [f for f in os.listdir(UPLOAD_DIR) if f.endswith('.pdf')]

        doc_count = len(documents)

        # Document types analysis
        document_types = {
            "manuals": 0,
            "sops": 0,
            "reports": 0,
            "checklists": 0
        }

        for doc in documents:
            doc_lower = doc.lower()
            if 'manual' in doc_lower:
                document_types["manuals"] += 1
            elif 'sop' in doc_lower or 'procedure' in doc_lower:
                document_types["sops"] += 1
            elif 'report' in doc_lower or 'inspection' in doc_lower:
                document_types["reports"] += 1
            elif 'checklist' in doc_lower:
                document_types["checklists"] += 1
            else:
                document_types["manuals"] += 1

        # Risk distribution (simulated based on document count)
        total = doc_count if doc_count > 0 else 1
        risk_distribution = {
            "critical": max(1, doc_count // 5),
            "high": max(2, doc_count // 3),
            "medium": max(3, doc_count // 2),
            "low": max(4, doc_count)
        }

        # Equipment status (simulated)
        equipment_status = []
        equipment_names = ['P-101', 'P-102', 'C-201', 'V-201', 'M-301']
        for i, name in enumerate(equipment_names):
            if i < doc_count:
                equipment_status.append({
                    "name": name,
                    "health": max(70, 100 - (i * 5))
                })

        return {
            "documentTypes": [
                {"name": "Manuals", "value": document_types["manuals"], "color": "#3b82f6"},
                {"name": "SOPs", "value": document_types["sops"], "color": "#8b5cf6"},
                {"name": "Reports", "value": document_types["reports"], "color": "#10b981"},
                {"name": "Checklists", "value": document_types["checklists"], "color": "#f59e0b"}
            ],
            "riskDistribution": [
                {"name": "Critical", "value": risk_distribution["critical"], "color": "#ef4444"},
                {"name": "High", "value": risk_distribution["high"], "color": "#f97316"},
                {"name": "Medium", "value": risk_distribution["medium"], "color": "#eab308"},
                {"name": "Low", "value": risk_distribution["low"], "color": "#22c55e"}
            ],
            "equipmentStatus": equipment_status,
            "hasDocuments": doc_count > 0
        }
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error fetching analytics: {str(e)}"
        )

@app.get("/ai-insight")
async def get_ai_insight():
    """Generate daily AI insight summary"""
    try:
        documents = []
        if os.path.exists(UPLOAD_DIR):
            documents = [f for f in os.listdir(UPLOAD_DIR) if f.endswith('.pdf')]

        doc_count = len(documents)

        # Simulate AI insight based on documents
        if doc_count == 0:
            return {
                "riskEquipment": "No equipment monitored",
                "frequentFailure": "No failure data available",
                "recommendation": "Upload documents to enable AI insights",
                "confidence": 0
            }

        # Find highest risk equipment (simulated)
        equipment_list = ['Pump P-101', 'Pump P-102', 'Compressor C-201', 'Valve V-201', 'Motor M-301']
        risk_equipment = equipment_list[doc_count % len(equipment_list)]

        # Frequent failure (simulated)
        failures = ['Bearing failure', 'Oil leakage', 'Vibration issue', 'Overheating', 'Seal failure']
        frequent_failure = failures[doc_count % len(failures)]

        # Recommendation based on failure
        recommendations = {
            'Bearing failure': 'Increase lubrication frequency and monitor vibration levels',
            'Oil leakage': 'Inspect seals and replace if worn, check oil pressure',
            'Vibration issue': 'Check alignment and balance, inspect foundation',
            'Overheating': 'Check cooling system, verify proper airflow',
            'Seal failure': 'Replace seals, check for contamination'
        }
        recommendation = recommendations.get(frequent_failure, 'Schedule maintenance inspection')

        # Confidence based on document count
        confidence = min(95, 70 + (doc_count * 5))

        return {
            "riskEquipment": risk_equipment,
            "frequentFailure": frequent_failure,
            "recommendation": recommendation,
            "confidence": confidence
        }
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error generating AI insight: {str(e)}"
        )

@app.get("/system-status")
async def get_system_status():
    """Get system health status"""
    try:
        # Check if Gemini API key is configured
        gemini_configured = "GEMINI_API_KEY" in os.environ

        # Check uploads directory
        uploads_exists = os.path.exists(UPLOAD_DIR)

        # Check if there are any documents
        doc_count = 0
        if uploads_exists:
            doc_count = len([f for f in os.listdir(UPLOAD_DIR) if f.endswith('.pdf')])

        return {
            "ai": {
                "name": "Gemini AI",
                "status": "connected" if gemini_configured else "disconnected",
                "healthy": gemini_configured
            },
            "database": {
                "name": "ChromaDB",
                "status": "running",
                "healthy": True
            },
            "backend": {
                "name": "FastAPI",
                "status": "healthy",
                "healthy": True
            },
            "ocr": {
                "name": "PDF Processing",
                "status": "active",
                "healthy": True
            },
            "documents": {
                "count": doc_count,
                "status": "ready" if doc_count > 0 else "waiting"
            }
        }
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error fetching system status: {str(e)}"
        )

def bg_ingest_pdf(file_path: str, filename: str):
    """Background task to extract text and build vectors without blocking upload response"""
    try:
        print(f"Background task: Ingesting {filename}...")
        rag_funcs = get_rag_functions()
        rag_funcs['ingest_pdf'](file_path, filename)
        print(f"Background task: Ingest of {filename} completed successfully.")
    except Exception as e:
        print(f"Background task ERROR in {filename} ingestion: {str(e)}")

@app.post("/upload", status_code=status.HTTP_201_CREATED)
async def upload_pdf(background_tasks: BackgroundTasks, file: UploadFile = File(...)):
    # Verify file extension
    if not file.filename.lower().endswith(".pdf"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid file type. Only PDF files are allowed."
        )

    file_path = os.path.join(UPLOAD_DIR, file.filename)

    try:
        # Save file to uploads folder
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"An error occurred while saving the file: {str(e)}"
        )
    finally:
        await file.close()

    # Trigger background indexing
    background_tasks.add_task(bg_ingest_pdf, file_path, file.filename)

    return {
        "filename": file.filename,
        "status": "success",
        "message": "File uploaded successfully. Processing document in background..."
    }

@app.post("/query")
async def query_document(request: QueryRequest):
    if not request.query.strip():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Query cannot be empty."
        )

    # Validate that Gemini key is set on the server
    if "GEMINI_API_KEY" not in os.environ:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="GEMINI_API_KEY is not configured on the server. Please set it to enable AI Question-Answering."
        )

    try:
        # Run similarity search and generate grounded response from Gemini
        rag_funcs = get_rag_functions()
        response = rag_funcs['query_rag'](request.query, request.filename)
        return response
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error processing query: {str(e)}"
        )

@app.post("/chat")
async def chat(request: ChatRequest):
    if not request.question.strip():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Question cannot be empty."
        )

    # Validate that Gemini key is set on the server
    if "GEMINI_API_KEY" not in os.environ:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="GEMINI_API_KEY is not configured on the server. Please set it to enable AI Question-Answering."
        )

    try:
        # Search ChromaDB and generate answer using Gemini
        rag_funcs = get_rag_functions()
        response = rag_funcs['rag_chatbot'](request.question)
        return response
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error processing chat request: {str(e)}"
        )

@app.post("/compliance")
async def check_document_compliance(request: ComplianceRequest):
    if not request.filename.strip():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Filename cannot be empty."
        )

    # Validate that Gemini key is set on the server
    if "GEMINI_API_KEY" not in os.environ:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="GEMINI_API_KEY is not configured on the server. Please set it to enable compliance checking."
        )

    try:
        # Extract text from the uploaded PDF
        file_path = os.path.join(UPLOAD_DIR, request.filename)
        
        if not os.path.exists(file_path):
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"File not found: {request.filename}"
            )

        # Extract document text
        rag_funcs = get_rag_functions()
        document_text = rag_funcs['extract_text_from_pdf'](file_path)

        # Run compliance analysis
        compliance_result = rag_funcs['check_compliance'](document_text, request.filename)
        
        return compliance_result
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error processing compliance check: {str(e)}"
        )

@app.post("/maintenance")
async def analyze_maintenance(request: MaintenanceRequest):
    if not request.equipment_name.strip():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Equipment name cannot be empty."
        )

    if not request.maintenance_records.strip():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Maintenance records cannot be empty."
        )

    # Validate that Gemini key is set on the server
    if "GEMINI_API_KEY" not in os.environ:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="GEMINI_API_KEY is not configured on the server. Please set it to enable maintenance intelligence."
        )

    try:
        # Run maintenance intelligence analysis
        rag_funcs = get_rag_functions()
        maintenance_result = rag_funcs['maintenance_intelligence'](request.equipment_name, request.maintenance_records)
        
        return maintenance_result
        
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error processing maintenance analysis: {str(e)}"
        )

@app.post("/lessons-learned")
async def analyze_lessons_learned(request: LessonsLearnedRequest):
    if not request.incident_reports.strip():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Incident reports cannot be empty."
        )

    # Validate that Gemini key is set on the server
    if "GEMINI_API_KEY" not in os.environ:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="GEMINI_API_KEY is not configured on the server. Please set it to enable lessons learned analysis."
        )

    try:
        # Run lessons learned analysis
        rag_funcs = get_rag_functions()
        lessons_result = rag_funcs['lessons_learned_agent'](request.incident_reports)
        
        return lessons_result
        
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error processing lessons learned analysis: {str(e)}"
        )

@app.post("/coordinator")
async def multi_agent_coordinator(request: CoordinatorRequest):
    if not request.question.strip():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Question cannot be empty."
        )

    # Validate that Gemini key is set on the server
    if "GEMINI_API_KEY" not in os.environ:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="GEMINI_API_KEY is not configured on the server. Please set it to enable multi-agent coordination."
        )

    try:
        # Run multi-agent coordinator
        rag_funcs = get_rag_functions()
        coordinator_result = rag_funcs['coordinator_agent'](request.question, request.context)

        return coordinator_result

    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error in multi-agent coordination: {str(e)}"
        )

def generate_pdf_report(report_type: str, data: dict) -> str:
    """Generate a PDF report based on type and data."""
    filename = f"reports/{report_type}_{datetime.now().strftime('%Y%m%d_%H%M%S')}.pdf"
    os.makedirs("reports", exist_ok=True)
    
    doc = SimpleDocTemplate(filename, pagesize=letter)
    story = []
    styles = getSampleStyleSheet()
    
    # Custom title style
    title_style = ParagraphStyle(
        'CustomTitle',
        parent=styles['Heading1'],
        fontSize=18,
        textColor=colors.darkblue,
        spaceAfter=20,
        alignment=TA_CENTER
    )
    
    # Company header
    story.append(Paragraph("INDUS BRAIN", title_style))
    story.append(Paragraph(f"{report_type.replace('_', ' ').title()} Report", ParagraphStyle(
        'Subtitle',
        parent=styles['Heading2'],
        fontSize=14,
        textColor=colors.darkblue,
        spaceAfter=20,
        alignment=TA_CENTER
    )))
    story.append(Spacer(1, 0.2*inch))
    
    # Report metadata
    metadata = [
        ["Report Type", report_type.replace('_', ' ').title()],
        ["Generated", datetime.now().strftime('%Y-%m-%d %H:%M:%S')],
        ["Status", "Generated by Indus Brain AI"]
    ]
    table = Table(metadata, colWidths=[2*inch, 3*inch])
    table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (0, -1), colors.lightgrey),
        ('TEXTCOLOR', (0, 0), (0, -1), colors.black),
        ('ALIGN', (0, 0), (-1, -1), 'LEFT'),
        ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
        ('GRID', (0, 0), (-1, -1), 1, colors.black)
    ]))
    story.append(table)
    story.append(Spacer(1, 0.3*inch))
    
    # Add content based on report type
    if report_type == "maintenance":
        story.append(Paragraph("Maintenance Analysis Summary", ParagraphStyle(
            'SectionTitle',
            parent=styles['Heading2'],
            fontSize=12,
            textColor=colors.darkblue,
            spaceAfter=12
        )))
        
        if data.get('equipment_name'):
            story.append(Paragraph(f"<b>Equipment:</b> {data['equipment_name']}", styles['Normal']))
        
        if data.get('risk_score'):
            story.append(Paragraph(f"<b>Risk Score:</b> {data['risk_score']}/10", styles['Normal']))
        
        if data.get('recommendations'):
            story.append(Paragraph("<b>Recommendations:</b>", styles['Normal']))
            for rec in data['recommendations']:
                story.append(Paragraph(f"• {rec}", styles['Normal']))
    
    elif report_type == "compliance":
        story.append(Paragraph("Compliance Analysis Summary", ParagraphStyle(
            'SectionTitle',
            parent=styles['Heading2'],
            fontSize=12,
            textColor=colors.darkblue,
            spaceAfter=12
        )))
        
        if data.get('compliance_score'):
            story.append(Paragraph(f"<b>Compliance Score:</b> {data['compliance_score']}%", styles['Normal']))
        
        if data.get('issues'):
            story.append(Paragraph("<b>Identified Issues:</b>", styles['Normal']))
            for issue in data['issues']:
                story.append(Paragraph(f"• {issue.get('description', 'N/A')} - {issue.get('severity', 'N/A')}", styles['Normal']))
    
    elif report_type == "risk":
        story.append(Paragraph("Risk Assessment Summary", ParagraphStyle(
            'SectionTitle',
            parent=styles['Heading2'],
            fontSize=12,
            textColor=colors.darkblue,
            spaceAfter=12
        )))
        
        if data.get('risk_level'):
            story.append(Paragraph(f"<b>Overall Risk Level:</b> {data['risk_level']}", styles['Normal']))
        
        if data.get('risk_factors'):
            story.append(Paragraph("<b>Risk Factors:</b>", styles['Normal']))
            for factor in data['risk_factors']:
                story.append(Paragraph(f"• {factor}", styles['Normal']))
    
    elif report_type == "incident":
        story.append(Paragraph("Incident Analysis Summary", ParagraphStyle(
            'SectionTitle',
            parent=styles['Heading2'],
            fontSize=12,
            textColor=colors.darkblue,
            spaceAfter=12
        )))
        
        if data.get('common_failures'):
            story.append(Paragraph("<b>Common Failures:</b>", styles['Normal']))
            for failure in data['common_failures']:
                story.append(Paragraph(f"• {failure}", styles['Normal']))
        
        if data.get('recommendations'):
            story.append(Paragraph("<b>Preventive Recommendations:</b>", styles['Normal']))
            for rec in data['recommendations']:
                story.append(Paragraph(f"• {rec}", styles['Normal']))
    
    # Footer
    story.append(Spacer(1, 0.5*inch))
    story.append(Paragraph("Generated by Indus Brain AI Platform", ParagraphStyle(
        'Footer',
        parent=styles['Normal'],
        fontSize=9,
        textColor=colors.grey,
        alignment=TA_CENTER
    )))
    
    doc.build(story)
    return filename

class ReportRequest(BaseModel):
    report_type: str  # maintenance, compliance, risk, incident
    data: dict

@app.post("/generate-report")
async def generate_report(request: ReportRequest):
    """Generate a downloadable PDF report."""
    try:
        filename = generate_pdf_report(request.report_type, request.data)
        return FileResponse(
            filename,
            media_type="application/pdf",
            filename=f"{request.report_type}_report.pdf"
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error generating report: {str(e)}"
        )
