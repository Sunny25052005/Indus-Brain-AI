import os
from typing import List, Dict, Any, Optional
import google.generativeai as genai
from langchain_community.document_loaders import PyPDFLoader
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_community.embeddings import HuggingFaceEmbeddings
from langchain_community.vectorstores import Chroma
from pypdf import PdfReader

# Base directories
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
CHROMA_DIR = os.path.join(BASE_DIR, "chroma_db")

# Initialize Hugging Face Embeddings (lazy loading to speed up startup)
embeddings = None

def get_embeddings():
    global embeddings
    if embeddings is None:
        embeddings = HuggingFaceEmbeddings(
            model_name="all-MiniLM-L6-v2",
            cache_folder=os.path.join(BASE_DIR, ".cache")
        )
    return embeddings

# Configure Gemini API client
gemini_key = os.environ.get("GEMINI_API_KEY")
if gemini_key:
    genai.configure(api_key=gemini_key)

def extract_text_from_pdf(pdf_path: str) -> str:
    """
    Extract all text from a PDF file using pypdf.
    
    Args:
        pdf_path: Path to the PDF file
        
    Returns:
        Extracted text as a string
        
    Raises:
        FileNotFoundError: If PDF file doesn't exist
        ValueError: If file is not a valid PDF or cannot be read
    """
    if not os.path.exists(pdf_path):
        raise FileNotFoundError(f"PDF file not found: {pdf_path}")
    
    try:
        reader = PdfReader(pdf_path)
        extracted_text = []
        
        for page in reader.pages:
            page_text = page.extract_text()
            if page_text and page_text.strip():
                extracted_text.append(page_text)
        
        return "\n\n".join(extracted_text)
        
    except Exception as e:
        raise ValueError(f"Error extracting text from PDF: {str(e)}")

def chunk_text(text: str, chunk_size: int = 500, chunk_overlap: int = 100) -> List[str]:
    """
    Split large text into chunks using LangChain's RecursiveCharacterTextSplitter.
    
    Args:
        text: Large text to be chunked
        chunk_size: Maximum size of each chunk in characters (default: 500)
        chunk_overlap: Number of characters to overlap between chunks (default: 100)
        
    Returns:
        List of text chunks
        
    Raises:
        ValueError: If text is empty or chunk parameters are invalid
    """
    if not text or not text.strip():
        raise ValueError("Input text cannot be empty")
    
    if chunk_size <= 0:
        raise ValueError("chunk_size must be greater than 0")
    
    if chunk_overlap < 0:
        raise ValueError("chunk_overlap cannot be negative")
    
    if chunk_overlap >= chunk_size:
        raise ValueError("chunk_overlap must be less than chunk_size")
    
    try:
        text_splitter = RecursiveCharacterTextSplitter(
            chunk_size=chunk_size,
            chunk_overlap=chunk_overlap,
            length_function=len,
            separators=["\n\n", "\n", " ", ""]
        )
        
        chunks = text_splitter.split_text(text)
        return chunks
        
    except Exception as e:
        raise ValueError(f"Error chunking text: {str(e)}")

def generate_embeddings(chunks: List[str]) -> Dict[str, Any]:
    """
    Generate embeddings for document chunks using sentence-transformers all-MiniLM-L6-v2.
    
    Args:
        chunks: List of text chunks to embed
        
    Returns:
        Dictionary containing:
        - 'embeddings': List of embedding vectors (numpy arrays)
        - 'chunks': Original text chunks
        
    Raises:
        ValueError: If chunks list is empty or embedding generation fails
    """
    if not chunks or len(chunks) == 0:
        raise ValueError("Chunks list cannot be empty")
    
    try:
        # Generate embeddings using the configured HuggingFaceEmbeddings
        # This uses all-MiniLM-L6-v2 model as configured globally
        embedding_vectors = get_embeddings().embed_documents(chunks)
        
        return {
            "embeddings": embedding_vectors,
            "chunks": chunks
        }
        
    except Exception as e:
        raise ValueError(f"Error generating embeddings: {str(e)}")

def store_in_chromadb(chunks: List[str], embedding_vectors: List, metadata: Optional[List[Dict[str, Any]]] = None) -> Dict[str, Any]:
    """
    Store document chunks and embeddings in ChromaDB collection 'industrial_docs'.
    
    Args:
        chunks: List of text chunks to store
        embedding_vectors: List of embedding vectors corresponding to chunks
        metadata: Optional list of metadata dictionaries for each chunk
        
    Returns:
        Dictionary containing:
        - 'status': Success status
        - 'count': Number of documents stored
        - 'collection': Collection name
        
    Raises:
        ValueError: If chunks or embeddings are empty or mismatched
    """
    if not chunks or len(chunks) == 0:
        raise ValueError("Chunks list cannot be empty")
    
    if not embedding_vectors or len(embedding_vectors) == 0:
        raise ValueError("Embedding vectors list cannot be empty")
    
    if len(chunks) != len(embedding_vectors):
        raise ValueError("Chunks and embeddings must have the same length")
    
    # Create metadata if not provided
    if metadata is None:
        metadata = [{"index": i} for i in range(len(chunks))]
    elif len(metadata) != len(chunks):
        raise ValueError("Metadata list must match chunks length")
    
    try:
        # Initialize or get the ChromaDB collection
        vectorstore = Chroma(
            persist_directory=CHROMA_DIR,
            embedding_function=get_embeddings(),
            collection_name="industrial_docs"
        )
        
        # Prepare documents with IDs
        documents = []
        ids = []
        
        for i, (chunk, meta) in enumerate(zip(chunks, metadata)):
            doc_id = f"doc_{i}_{hash(chunk) % 1000000}"
            documents.append({
                "id": doc_id,
                "text": chunk,
                "metadata": meta
            })
            ids.append(doc_id)
        
        # Add documents to the collection
        vectorstore.add_texts(
            texts=chunks,
            metadatas=metadata,
            ids=ids
        )
        
        return {
            "status": "success",
            "count": len(chunks),
            "collection": "industrial_docs"
        }
        
    except Exception as e:
        raise ValueError(f"Error storing in ChromaDB: {str(e)}")

def semantic_search(query: str, k: int = 5, filter_metadata: Optional[Dict[str, Any]] = None) -> Dict[str, Any]:
    """
    Perform semantic search on ChromaDB to find most relevant chunks.
    
    Args:
        query: User query text
        k: Number of top results to return (default: 5)
        filter_metadata: Optional metadata filter dictionary
        
    Returns:
        Dictionary containing:
        - 'results': List of dictionaries with 'text', 'score', and 'metadata'
        - 'query': Original query
        - 'count': Number of results returned
        
    Raises:
        ValueError: If query is empty or search fails
    """
    if not query or not query.strip():
        raise ValueError("Query cannot be empty")
    
    if k <= 0:
        raise ValueError("k must be greater than 0")
    
    try:
        # Initialize ChromaDB vector store
        vectorstore = Chroma(
            persist_directory=CHROMA_DIR,
            embedding_function=get_embeddings(),
            collection_name="industrial_docs"
        )
        
        # Build search kwargs
        search_kwargs = {"k": k}
        if filter_metadata:
            search_kwargs["filter"] = filter_metadata
        
        # Perform similarity search with scores
        results = vectorstore.similarity_search_with_score(query, **search_kwargs)
        
        # Format results
        formatted_results = []
        for doc, score in results:
            formatted_results.append({
                "text": doc.page_content,
                "score": float(score),
                "metadata": doc.metadata
            })
        
        return {
            "results": formatted_results,
            "query": query,
            "count": len(formatted_results)
        }
        
    except Exception as e:
        raise ValueError(f"Error performing semantic search: {str(e)}")

def rag_chatbot(question: str, filter_metadata: Optional[Dict[str, Any]] = None) -> Dict[str, Any]:
    """
    RAG chatbot using Gemini to answer questions based on retrieved document context.
    
    Args:
        question: User question
        filter_metadata: Optional metadata filter for document search
        
    Returns:
        Dictionary containing:
        - 'answer': Generated answer from Gemini
        - 'confidence': Confidence score (0-100)
        - 'sources': List of source references with content and metadata
        - 'suggested_action': Recommended next action
        - 'related_equipment': List of related equipment mentioned
        
    Raises:
        ValueError: If question is empty or Gemini API key not configured
    """
    if not question or not question.strip():
        raise ValueError("Question cannot be empty")
    
    # Verify Gemini API key is configured
    api_key = os.environ.get("GEMINI_API_KEY")
    if not api_key:
        raise ValueError("GEMINI_API_KEY environment variable is not configured on the server.")
    
    # Ensure Gemini client is configured
    genai.configure(api_key=api_key)
    
    try:
        # 1. Retrieve top 5 chunks from ChromaDB
        vectorstore = Chroma(
            persist_directory=CHROMA_DIR,
            embedding_function=get_embeddings(),
            collection_name="industrial_docs"
        )
        
        search_kwargs = {"k": 5}
        if filter_metadata:
            search_kwargs["filter"] = filter_metadata
        
        docs = vectorstore.similarity_search(question, **search_kwargs)
        
        # 2. Check if relevant context was found
        if not docs:
            return {
                "answer": "Information not available in uploaded documents.",
                "confidence": 0,
                "sources": [],
                "suggested_action": "Upload relevant documents to enable analysis.",
                "related_equipment": []
            }
        
        # 3. Format context with source references
        context_list = []
        sources = []
        for idx, doc in enumerate(docs):
            src_name = doc.metadata.get("source", "Unknown")
            page_num = doc.metadata.get("page", doc.metadata.get("index", 0) + 1)
            context_list.append(f"[Source: {src_name}, Page: {page_num}]\n{doc.page_content}")
            
            sources.append({
                "content": doc.page_content,
                "source": src_name,
                "page": page_num,
                "metadata": doc.metadata
            })
        
        context_str = "\n\n---\n\n".join(context_list)
        
        # 4. Construct enhanced Gemini prompt
        prompt = f"""You are an intelligent document assistant. Your task is to answer the user's question using only the provided document context.

Instructions:
1. Ground your answer strictly in the provided document context.
2. If the context does not contain the answer, state: "Information not available in uploaded documents."
3. Be professional, clear, and structured in your response.
4. Include source references in your answer when possible.
5. Provide a confidence score (0-100) based on how well the context supports your answer.
6. Suggest a specific next action the user should take.
7. Identify any related equipment mentioned in the context.

---
DOCUMENT CONTEXT:
{context_str}
---

USER QUESTION:
{question}

YOUR RESPONSE (JSON FORMAT):
{{
  "answer": "<your detailed answer>",
  "confidence": <number 0-100>,
  "suggested_action": "<specific next action for the user>",
  "related_equipment": ["<equipment names mentioned>"]
}}

Provide ONLY the JSON response, no additional text."""

        # 5. Generate answer using Gemini
        model = genai.GenerativeModel("gemini-1.5-flash")
        response = model.generate_content(prompt)
        
        # Parse JSON response
        import json
        try:
            result = json.loads(response.text.strip())
            
            # Validate required fields
            if 'answer' not in result:
                result['answer'] = response.text
            if 'confidence' not in result:
                result['confidence'] = 75  # Default confidence
            if 'suggested_action' not in result:
                result['suggested_action'] = "Review the provided documents for more details."
            if 'related_equipment' not in result:
                result['related_equipment'] = []
            
            result['sources'] = sources
            return result
            
        except json.JSONDecodeError:
            # Fallback if JSON parsing fails
            return {
                "answer": response.text,
                "confidence": 75,
                "sources": sources,
                "suggested_action": "Review the provided documents for more details.",
                "related_equipment": []
            }
        
    except Exception as e:
        raise ValueError(f"Error in RAG chatbot: {str(e)}")

def check_compliance(document_text: str, filename: str) -> Dict[str, Any]:
    """
    Compliance Agent: Analyzes document for safety and compliance issues using Gemini.
    
    Args:
        document_text: Full text content of the document
        filename: Name of the document being analyzed
        
    Returns:
        Dictionary containing:
        - 'compliance_score': Overall compliance score (0-100)
        - 'issues': List of identified compliance/safety issues
        - 'recommendations': List of remediation recommendations
        - 'severity_breakdown': Breakdown by severity level
        - 'summary': Overall compliance summary
        
    Raises:
        ValueError: If document text is empty or Gemini API key not configured
    """
    if not document_text or not document_text.strip():
        raise ValueError("Document text cannot be empty")
    
    # Verify Gemini API key is configured
    api_key = os.environ.get("GEMINI_API_KEY")
    if not api_key:
        raise ValueError("GEMINI_API_KEY environment variable is not configured on the server.")
    
    # Ensure Gemini client is configured
    genai.configure(api_key=api_key)
    
    try:
        # Construct compliance analysis prompt
        prompt = f"""You are a Compliance and Safety Agent specialized in industrial document analysis. Your task is to analyze the provided document for safety and compliance issues.

DOCUMENT: {filename}
---
DOCUMENT CONTENT:
{document_text[:15000]}
---

ANALYSIS REQUIREMENTS:
1. Identify safety hazards, compliance violations, and regulatory issues
2. Categorize issues by severity: CRITICAL, HIGH, MEDIUM, LOW
3. Provide specific page/section references when possible
4. Suggest actionable remediation steps
5. Calculate an overall compliance score (0-100, where 100 is fully compliant)

OUTPUT FORMAT (JSON):
{{
  "compliance_score": <number 0-100>,
  "issues": [
    {{
      "severity": "CRITICAL|HIGH|MEDIUM|LOW",
      "category": "Safety|Regulatory|Operational|Environmental",
      "description": "<brief description>",
      "location": "<page/section reference>",
      "reference": "<relevant standard or regulation>"
    }}
  ],
  "recommendations": [
    {{
      "priority": "CRITICAL|HIGH|MEDIUM|LOW",
      "action": "<specific remediation step>",
      "timeline": "<suggested timeline>"
    }}
  ],
  "severity_breakdown": {{
    "critical": <count>,
    "high": <count>,
    "medium": <count>,
    "low": <count>
  }},
  "summary": "<overall compliance assessment summary>"
}}

Provide ONLY the JSON response, no additional text."""

        # Generate compliance analysis using Gemini
        model = genai.GenerativeModel("gemini-1.5-flash")
        response = model.generate_content(prompt)
        
        # Parse JSON response
        import json
        try:
            result = json.loads(response.text.strip())
            
            # Validate required fields
            required_fields = ['compliance_score', 'issues', 'recommendations', 'severity_breakdown', 'summary']
            for field in required_fields:
                if field not in result:
                    result[field] = [] if field in ['issues', 'recommendations'] else {} if field == 'severity_breakdown' else ""
            
            result['filename'] = filename
            return result
            
        except json.JSONDecodeError:
            # Fallback if JSON parsing fails
            return {
                "compliance_score": 50,
                "issues": [],
                "recommendations": [],
                "severity_breakdown": {"critical": 0, "high": 0, "medium": 0, "low": 0},
                "summary": "Unable to parse compliance analysis. Please review document manually.",
                "filename": filename,
                "raw_response": response.text
            }
        
    except Exception as e:
        raise ValueError(f"Error in compliance check: {str(e)}")

def maintenance_intelligence(equipment_name: str, maintenance_records: str) -> Dict[str, Any]:
    """
    Maintenance Intelligence Agent: Analyzes maintenance records to identify patterns, 
    suggest preventive maintenance, and calculate risk scores.
    
    Args:
        equipment_name: Name of the equipment being analyzed
        maintenance_records: Text content of maintenance records and logs
        
    Returns:
        Dictionary containing:
        - 'equipment_name': Equipment identifier
        - 'risk_score': Overall risk score (0-10)
        - 'failures': List of identified failure patterns
        - 'common_causes': List of common failure causes
        - 'preventive_maintenance': List of preventive maintenance recommendations
        - 'maintenance_schedule': Generated maintenance schedule
        - 'summary': Overall maintenance intelligence summary
        
    Raises:
        ValueError: If input is empty or Gemini API key not configured
    """
    if not equipment_name or not equipment_name.strip():
        raise ValueError("Equipment name cannot be empty")
    
    if not maintenance_records or not maintenance_records.strip():
        raise ValueError("Maintenance records cannot be empty")
    
    # Verify Gemini API key is configured
    api_key = os.environ.get("GEMINI_API_KEY")
    if not api_key:
        raise ValueError("GEMINI_API_KEY environment variable is not configured on the server.")
    
    # Ensure Gemini client is configured
    genai.configure(api_key=api_key)
    
    try:
        # Construct maintenance intelligence prompt
        prompt = f"""You are a Maintenance Intelligence Agent specialized in industrial equipment analysis. Your task is to analyze maintenance records and provide actionable insights.

EQUIPMENT: {equipment_name}
---
MAINTENANCE RECORDS:
{maintenance_records[:15000]}
---

ANALYSIS REQUIREMENTS:
1. Identify recurring failure patterns
2. Determine common root causes
3. Suggest preventive maintenance strategies
4. Generate a maintenance schedule with frequencies
5. Calculate an overall risk score (0-10, where 10 is highest risk)
6. Provide specific recommendations for each identified issue

OUTPUT FORMAT (JSON):
{{
  "equipment_name": "{equipment_name}",
  "risk_score": <number 0-10>,
  "failures": [
    {{
      "type": "<failure type e.g., Bearing Failure, Oil Leakage>",
      "frequency": "<how often it occurs>",
      "impact": "<severity of impact>",
      "last_occurrence": "<date or timeframe>"
    }}
  ],
  "common_causes": [
    {{
      "cause": "<root cause>",
      "related_failures": ["<failure types>"],
      "contributing_factors": ["<factors>"]
    }}
  ],
  "preventive_maintenance": [
    {{
      "action": "<specific preventive action>",
      "frequency": "<e.g., Daily, Weekly, Monthly>",
      "reason": "<why this helps>"
    }}
  ],
  "maintenance_schedule": [
    {{
      "task": "<maintenance task>",
      "interval": "<time interval>",
      "priority": "HIGH|MEDIUM|LOW"
    }}
  ],
  "summary": "<overall maintenance intelligence summary>"
}}

Provide ONLY the JSON response, no additional text."""

        # Generate maintenance intelligence using Gemini
        model = genai.GenerativeModel("gemini-1.5-flash")
        response = model.generate_content(prompt)
        
        # Parse JSON response
        import json
        try:
            result = json.loads(response.text.strip())
            
            # Validate required fields
            required_fields = ['equipment_name', 'risk_score', 'failures', 'common_causes', 'preventive_maintenance', 'maintenance_schedule', 'summary']
            for field in required_fields:
                if field not in result:
                    result[field] = [] if field in ['failures', 'common_causes', 'preventive_maintenance', 'maintenance_schedule'] else 0 if field == 'risk_score' else ""
            
            return result
            
        except json.JSONDecodeError:
            # Fallback if JSON parsing fails
            return {
                "equipment_name": equipment_name,
                "risk_score": 5,
                "failures": [],
                "common_causes": [],
                "preventive_maintenance": [],
                "maintenance_schedule": [],
                "summary": "Unable to parse maintenance analysis. Please review records manually.",
                "raw_response": response.text
            }
        
    except Exception as e:
        raise ValueError(f"Error in maintenance intelligence: {str(e)}")

def lessons_learned_agent(incident_reports: str) -> Dict[str, Any]:
    """
    Lessons Learned Agent: Analyzes incident reports to identify common failures,
    root causes, and generate preventive recommendations.
    
    Args:
        incident_reports: Text content of incident reports and investigations
        
    Returns:
        Dictionary containing:
        - 'common_failures': List of recurring failure patterns
        - 'root_causes': List of identified root causes with frequency
        - 'preventive_recommendations': List of preventive actions
        - 'lessons_summary': Overall lessons learned summary
        - 'risk_trends': Identified risk trends
        
    Raises:
        ValueError: If input is empty or Gemini API key not configured
    """
    if not incident_reports or not incident_reports.strip():
        raise ValueError("Incident reports cannot be empty")
    
    # Verify Gemini API key is configured
    api_key = os.environ.get("GEMINI_API_KEY")
    if not api_key:
        raise ValueError("GEMINI_API_KEY environment variable is not configured on the server.")
    
    # Ensure Gemini client is configured
    genai.configure(api_key=api_key)
    
    try:
        # Construct lessons learned prompt
        prompt = f"""You are a Lessons Learned Agent specialized in industrial incident analysis. Your task is to analyze incident reports and extract actionable insights.

---
INCIDENT REPORTS:
{incident_reports[:15000]}
---

ANALYSIS REQUIREMENTS:
1. Identify common failure patterns across incidents
2. Determine root causes and their frequency
3. Generate preventive recommendations for each root cause
4. Identify risk trends and patterns
5. Create a comprehensive lessons learned summary

OUTPUT FORMAT (JSON):
{{
  "common_failures": [
    {{
      "failure_type": "<type of failure>",
      "occurrence_count": <number>,
      "affected_equipment": ["<equipment list>"],
      "impact_level": "HIGH|MEDIUM|LOW"
    }}
  ],
  "root_causes": [
    {{
      "cause": "<root cause description>",
      "frequency": <number>,
      "related_failures": ["<failure types>"],
      "contributing_factors": ["<factors>"]
    }}
  ],
  "preventive_recommendations": [
    {{
      "recommendation": "<preventive action>",
      "target_cause": "<which root cause this addresses>",
      "implementation_priority": "HIGH|MEDIUM|LOW",
      "estimated_impact": "<expected benefit>"
    }}
  ],
  "risk_trends": [
    {{
      "trend": "<identified trend>",
      "direction": "INCREASING|DECREASING|STABLE",
      "concern_level": "HIGH|MEDIUM|LOW"
    }}
  ],
  "lessons_summary": "<comprehensive lessons learned summary>"
}}

Provide ONLY the JSON response, no additional text."""

        # Generate lessons learned analysis using Gemini
        model = genai.GenerativeModel("gemini-1.5-flash")
        response = model.generate_content(prompt)
        
        # Parse JSON response
        import json
        try:
            result = json.loads(response.text.strip())
            
            # Validate required fields
            required_fields = ['common_failures', 'root_causes', 'preventive_recommendations', 'risk_trends', 'lessons_summary']
            for field in required_fields:
                if field not in result:
                    result[field] = [] if field in ['common_failures', 'root_causes', 'preventive_recommendations', 'risk_trends'] else ""
            
            return result
            
        except json.JSONDecodeError:
            # Fallback if JSON parsing fails
            return {
                "common_failures": [],
                "root_causes": [],
                "preventive_recommendations": [],
                "risk_trends": [],
                "lessons_summary": "Unable to parse lessons learned analysis. Please review incident reports manually.",
                "raw_response": response.text
            }
        
    except Exception as e:
        raise ValueError(f"Error in lessons learned analysis: {str(e)}")

def coordinator_agent(question: str, context: Optional[str] = None) -> Dict[str, Any]:
    """
    Multi-Agent Coordinator: Routes questions to appropriate specialized agents
    and combines their responses into a unified answer.
    
    Args:
        question: User's question or query
        context: Optional context about the user's intent or document context
        
    Returns:
        Dictionary containing:
        - 'answer': Combined response from relevant agents
        - 'agents_called': List of agents that were invoked
        - 'agent_responses': Individual responses from each agent
        - 'confidence': Overall confidence score
        - 'suggested_action': Recommended next action
        
    Raises:
        ValueError: If question is empty or Gemini API key not configured
    """
    if not question or not question.strip():
        raise ValueError("Question cannot be empty")
    
    # Verify Gemini API key is configured
    api_key = os.environ.get("GEMINI_API_KEY")
    if not api_key:
        raise ValueError("GEMINI_API_KEY environment variable is not configured on the server.")
    
    # Ensure Gemini client is configured
    genai.configure(api_key=api_key)
    
    try:
        # Step 1: Analyze the question to determine which agents to call
        classification_prompt = f"""You are a Multi-Agent Coordinator. Your task is to analyze the user's question and determine which specialized agents should handle it.

USER QUESTION: {question}

AVAILABLE AGENTS:
1. Expert Knowledge Agent - For general questions about documents, procedures, equipment specifications, and technical information
2. Compliance Agent - For questions about safety regulations, compliance issues, missing procedures, and safety gaps
3. Maintenance Agent - For questions about maintenance procedures, failure analysis, preventive maintenance, and equipment health
4. Lessons Learned Agent - For questions about incident analysis, root causes, failure patterns, and preventive recommendations from past incidents

OUTPUT FORMAT (JSON):
{{
  "agents_to_call": ["<agent names from the list above>"],
  "reasoning": "<brief explanation of why these agents were selected>",
  "primary_agent": "<the most relevant agent>",
  "question_type": "<GENERAL|COMPLIANCE|MAINTENANCE|LESSONS_LEARNED>"
}}

Provide ONLY the JSON response, no additional text."""

        model = genai.GenerativeModel("gemini-1.5-flash")
        classification_response = model.generate_content(classification_prompt)
        
        import json
        try:
            classification = json.loads(classification_response.text.strip())
        except json.JSONDecodeError:
            # Fallback classification
            classification = {
                "agents_to_call": ["Expert Knowledge Agent"],
                "reasoning": "Default to expert knowledge agent",
                "primary_agent": "Expert Knowledge Agent",
                "question_type": "GENERAL"
            }
        
        # Step 2: Call the appropriate agents
        agent_responses = {}
        agents_called = classification.get("agents_to_call", ["Expert Knowledge Agent"])
        
        for agent_name in agents_called:
            try:
                if agent_name == "Expert Knowledge Agent":
                    # Use the existing RAG chatbot
                    response = rag_chatbot(question)
                    agent_responses["expert_knowledge"] = response
                elif agent_name == "Compliance Agent":
                    # For compliance, we need document text - use context or search
                    if context:
                        response = check_compliance(context, "document")
                        agent_responses["compliance"] = response
                    else:
                        # Try to get context from RAG
                        try:
                            rag_response = rag_chatbot(question)
                            agent_responses["compliance"] = {
                                "message": "Compliance analysis requires document context. Using RAG response instead.",
                                "rag_response": rag_response
                            }
                        except:
                            agent_responses["compliance"] = {
                                "message": "No document context available for compliance analysis"
                            }
                elif agent_name == "Maintenance Agent":
                    # For maintenance, we need equipment name and records
                    # Try to extract from question or use RAG
                    try:
                        rag_response = rag_chatbot(question)
                        agent_responses["maintenance"] = {
                            "message": "Maintenance analysis requires equipment name and records. Using RAG response instead.",
                            "rag_response": rag_response
                        }
                    except:
                        agent_responses["maintenance"] = {
                            "message": "No maintenance records available"
                        }
                elif agent_name == "Lessons Learned Agent":
                    # For lessons learned, we need incident reports
                    try:
                        rag_response = rag_chatbot(question)
                        agent_responses["lessons_learned"] = {
                            "message": "Lessons learned analysis requires incident reports. Using RAG response instead.",
                            "rag_response": rag_response
                        }
                    except:
                        agent_responses["lessons_learned"] = {
                            "message": "No incident reports available"
                        }
            except Exception as e:
                agent_responses[agent_name.lower().replace(" ", "_")] = {
                    "error": str(e)
                }
        
        # Step 3: Combine responses using the coordinator
        combination_prompt = f"""You are a Multi-Agent Coordinator. Your task is to combine responses from multiple specialized agents into a unified, coherent answer.

USER QUESTION: {question}

CLASSIFICATION: {json.dumps(classification)}

AGENT RESPONSES:
{json.dumps(agent_responses, indent=2)}

INSTRUCTIONS:
1. Synthesize the information from all agent responses
2. Create a unified, coherent answer that addresses the user's question
3. Highlight insights from different agents
4. If there are conflicting answers, explain the differences
5. Provide a clear, actionable response
6. Include a confidence score (0-100) based on the quality and consistency of agent responses
7. Suggest a next action for the user

OUTPUT FORMAT (JSON):
{{
  "answer": "<unified answer combining all agent insights>",
  "confidence": <number 0-100>,
  "suggested_action": "<specific next action>",
  "key_insights": ["<key insights from each agent>"],
  "agent_contributions": {{
    "<agent_name>": "<summary of what this agent contributed>"
  }}
}}

Provide ONLY the JSON response, no additional text."""

        combination_response = model.generate_content(combination_prompt)
        
        try:
            result = json.loads(combination_response.text.strip())
            
            # Add metadata
            result["agents_called"] = agents_called
            result["agent_responses"] = agent_responses
            result["classification"] = classification
            
            # Validate required fields
            if 'answer' not in result:
                result['answer'] = "Unable to combine agent responses. Please see individual agent responses below."
            if 'confidence' not in result:
                result['confidence'] = 70
            if 'suggested_action' not in result:
                result['suggested_action'] = "Review the agent responses for more details."
            if 'key_insights' not in result:
                result['key_insights'] = []
            if 'agent_contributions' not in result:
                result['agent_contributions'] = {}
            
            return result
            
        except json.JSONDecodeError:
            # Fallback if JSON parsing fails
            return {
                "answer": combination_response.text,
                "confidence": 70,
                "suggested_action": "Review the agent responses for more details.",
                "key_insights": [],
                "agent_contributions": {},
                "agents_called": agents_called,
                "agent_responses": agent_responses,
                "classification": classification
            }
        
    except Exception as e:
        raise ValueError(f"Error in coordinator agent: {str(e)}")

def ingest_pdf(file_path: str, filename: str) -> Dict[str, Any]:
    """
    Ingests a PDF file: extracts text, splits it into chunks,
    generates embeddings, and stores them in ChromaDB.
    """
    if not os.path.exists(file_path):
        raise FileNotFoundError(f"File not found: {file_path}")

    # 1. Load PDF
    loader = PyPDFLoader(file_path)
    documents = loader.load()

    # 2. Split text into chunks
    text_splitter = RecursiveCharacterTextSplitter(
        chunk_size=800,
        chunk_overlap=150
    )
    chunks = text_splitter.split_documents(documents)

    # 3. Add metadata to chunks to allow filtering by source file
    for chunk in chunks:
        chunk.metadata["source"] = filename

    # 4. Initialize and persist in ChromaDB
    # If the collection already exists, new documents are added to it
    vectorstore = Chroma(
        persist_directory=CHROMA_DIR,
        embedding_function=get_embeddings(),
        collection_name="indus_brain_documents"
    )
    vectorstore.add_documents(chunks)

    return {
        "status": "success",
        "chunks_count": len(chunks),
        "filename": filename
    }

def query_rag(user_query: str, filename: Optional[str] = None, k: int = 4) -> Dict[str, Any]:
    """
    Queries ChromaDB for relevant document chunks and uses Gemini to answer.
    """
    # Verify Gemini API key is configured
    api_key = os.environ.get("GEMINI_API_KEY")
    if not api_key:
        raise ValueError("GEMINI_API_KEY environment variable is not configured on the server.")
    
    # Ensure Gemini client is configured
    genai.configure(api_key=api_key)

    # 1. Initialize vector store
    vectorstore = Chroma(
        persist_directory=CHROMA_DIR,
        embedding_function=get_embeddings(),
        collection_name="indus_brain_documents"
    )

    # 2. Search for relevant context
    search_kwargs = {}
    if filename:
        # Filter chunks by source metadata
        search_kwargs["filter"] = {"source": filename}

    # Retrieve matching chunks
    docs = vectorstore.similarity_search(user_query, k=k, **search_kwargs)
    
    if not docs:
        return {
            "answer": "No relevant context was found in the uploaded documents. Please make sure the document is successfully uploaded and ingested.",
            "sources": []
        }

    # 3. Format context
    context_list = []
    sources = []
    for idx, doc in enumerate(docs):
        src_name = doc.metadata.get("source", "Unknown")
        page_num = doc.metadata.get("page", 0) + 1  # 0-indexed in loader, convert to 1-indexed
        context_list.append(f"[Source: {src_name}, Page: {page_num}]\n{doc.page_content}")
        
        sources.append({
            "content": doc.page_content,
            "source": src_name,
            "page": page_num
        })

    context_str = "\n\n---\n\n".join(context_list)

    # 4. Construct Gemini prompt
    prompt = f"""You are "Indus Brain", an intelligent document assistant. Your task is to answer the user's question as accurately as possible using only the provided document context.

Instructions:
1. Ground your answer strictly in the provided document context.
2. If the context does not contain the answer, state that you cannot find the answer in the document, but try to be helpful based on what is available.
3. Be professional, clear, and structured in your response.

---
DOCUMENT CONTEXT:
{context_str}
---

USER QUESTION:
{user_query}

YOUR DETAILED RESPONSE:"""

    # 5. Invoke Gemini LLM
    try:
        model = genai.GenerativeModel("gemini-1.5-flash")
        response = model.generate_content(prompt)
        answer = response.text
    except Exception as e:
        raise RuntimeError(f"Error calling Gemini API: {str(e)}")

    return {
        "answer": answer,
        "sources": sources
    }
