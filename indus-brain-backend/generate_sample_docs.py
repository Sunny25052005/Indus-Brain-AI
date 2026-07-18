"""
Generate sample industrial PDF documents for demo purposes.
Creates realistic pump manuals, safety SOPs, inspection reports, etc.
"""

from reportlab.lib.pagesizes import letter
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import inch
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, PageBreak
from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER, TA_LEFT
import os

# Create output directory
OUTPUT_DIR = "sample_documents"
os.makedirs(OUTPUT_DIR, exist_ok=True)

# Custom styles
styles = getSampleStyleSheet()
title_style = ParagraphStyle(
    'CustomTitle',
    parent=styles['Heading1'],
    fontSize=18,
    textColor=colors.darkblue,
    spaceAfter=20,
    alignment=TA_CENTER
)

heading_style = ParagraphStyle(
    'CustomHeading',
    parent=styles['Heading2'],
    fontSize=14,
    textColor=colors.darkblue,
    spaceAfter=12
)

def create_pump_manual():
    """Create a realistic pump maintenance manual."""
    filename = os.path.join(OUTPUT_DIR, "Pump_P101_Maintenance_Manual.pdf")
    doc = SimpleDocTemplate(filename, pagesize=letter)
    story = []
    
    # Title
    story.append(Paragraph("PUMP P-101 MAINTENANCE MANUAL", title_style))
    story.append(Spacer(1, 0.2*inch))
    
    # Equipment Information
    story.append(Paragraph("Equipment Information", heading_style))
    data = [
        ["Equipment ID", "P-101"],
        ["Type", "Centrifugal Pump"],
        ["Manufacturer", "Grundfos"],
        ["Model", "CR 15-12"],
        ["Capacity", "15 m³/h"],
        ["Head", "12 m"],
        ["Power", "1.5 kW"],
        ["Installation Date", "2020-03-15"]
    ]
    table = Table(data, colWidths=[2*inch, 3*inch])
    table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (0, -1), colors.lightgrey),
        ('TEXTCOLOR', (0, 0), (0, -1), colors.black),
        ('ALIGN', (0, 0), (-1, -1), 'LEFT'),
        ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
        ('GRID', (0, 0), (-1, -1), 1, colors.black)
    ]))
    story.append(table)
    story.append(Spacer(1, 0.3*inch))
    
    # Maintenance Procedures
    story.append(Paragraph("Maintenance Procedures", heading_style))
    procedures = [
        "1. Daily Inspection: Check for leaks, unusual vibrations, and noise levels.",
        "2. Weekly: Inspect coupling alignment and lubricate bearings if required.",
        "3. Monthly: Check seal condition and replace if wear exceeds 2mm.",
        "4. Quarterly: Perform complete pump disassembly and inspection.",
        "5. Annually: Replace mechanical seal and inspect impeller for cavitation damage.",
        "6. Emergency: If pump temperature exceeds 80°C, immediately shut down and investigate cooling system."
    ]
    for proc in procedures:
        story.append(Paragraph(proc, styles['Normal']))
        story.append(Spacer(1, 0.1*inch))
    
    story.append(Spacer(1, 0.2*inch))
    
    # Common Failures
    story.append(Paragraph("Common Failures & Solutions", heading_style))
    failures = [
        ("Bearing Failure", "Replace bearings, check alignment, ensure proper lubrication"),
        ("Seal Leakage", "Replace mechanical seal, check shaft runout, verify seal face condition"),
        ("Cavitation", "Check NPSH available, reduce suction lift, install strainer"),
        ("Overheating", "Check cooling system, verify flow rate, inspect for blockages"),
        ("Low Flow", "Check impeller wear, verify valve positions, inspect suction line")
    ]
    for failure, solution in failures:
        story.append(Paragraph(f"<b>{failure}:</b> {solution}", styles['Normal']))
        story.append(Spacer(1, 0.1*inch))
    
    doc.build(story)
    print(f"Created: {filename}")

def create_safety_sop():
    """Create a safety standard operating procedure."""
    filename = os.path.join(OUTPUT_DIR, "Safety_SOP_Pump_Operations.pdf")
    doc = SimpleDocTemplate(filename, pagesize=letter)
    story = []
    
    story.append(Paragraph("SAFETY STANDARD OPERATING PROCEDURE", title_style))
    story.append(Paragraph("Pump Operations & Maintenance", heading_style))
    story.append(Spacer(1, 0.2*inch))
    
    # Safety Requirements
    story.append(Paragraph("Personal Protective Equipment (PPE)", heading_style))
    ppe = [
        "• Safety goggles or face shield",
        "• Chemical-resistant gloves",
        "• Steel-toed safety boots",
        "• Hearing protection (85dB+ areas)",
        "• Hard hat (construction areas)"
    ]
    for item in ppe:
        story.append(Paragraph(item, styles['Normal']))
    story.append(Spacer(1, 0.2*inch))
    
    # Pre-Start Checklist
    story.append(Paragraph("Pre-Start Safety Checklist", heading_style))
    checklist = [
        ["Item", "Status"],
        ["Area cleared of personnel", "☐"],
        ["Emergency stop tested", "☐"],
        ["PPE verified", "☐"],
        ["Lockout/Tagout removed", "☐"],
        ["Ventilation adequate", "☐"],
        ["Fire extinguisher accessible", "☐"]
    ]
    table = Table(checklist, colWidths=[3*inch, 1.5*inch])
    table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), colors.lightgrey),
        ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
        ('GRID', (0, 0), (-1, -1), 1, colors.black)
    ]))
    story.append(table)
    story.append(Spacer(1, 0.3*inch))
    
    # Emergency Procedures
    story.append(Paragraph("Emergency Procedures", heading_style))
    emergency = [
        "1. <b>Leak Detection:</b> Evacuate area, isolate source, notify supervisor, use appropriate containment.",
        "2. <b>Electrical Fault:</b> Do not touch equipment, isolate power, call electrician.",
        "3. <b>Fire:</b> Activate alarm, use appropriate extinguisher, evacuate, call emergency services.",
        "4. <b>Injury:</b> Stop work, provide first aid, call medical services, secure area."
    ]
    for proc in emergency:
        story.append(Paragraph(proc, styles['Normal']))
        story.append(Spacer(1, 0.1*inch))
    
    doc.build(story)
    print(f"Created: {filename}")

def create_inspection_report():
    """Create a realistic inspection report."""
    filename = os.path.join(OUTPUT_DIR, "Inspection_Report_Pump_P101.pdf")
    doc = SimpleDocTemplate(filename, pagesize=letter)
    story = []
    
    story.append(Paragraph("EQUIPMENT INSPECTION REPORT", title_style))
    story.append(Spacer(1, 0.2*inch))
    
    # Report Details
    data = [
        ["Report ID", "INS-2024-0456"],
        ["Equipment", "Pump P-101"],
        ["Inspection Date", "2024-06-15"],
        ["Inspector", "John Smith"],
        ["Department", "Mechanical Maintenance"]
    ]
    table = Table(data, colWidths=[2*inch, 3*inch])
    table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (0, -1), colors.lightgrey),
        ('GRID', (0, 0), (-1, -1), 1, colors.black)
    ]))
    story.append(table)
    story.append(Spacer(1, 0.3*inch))
    
    # Inspection Results
    story.append(Paragraph("Inspection Findings", heading_style))
    findings = [
        ("Motor Condition", "Pass", "No abnormalities detected"),
        ("Bearing Temperature", "Pass", "65°C (within limits)"),
        ("Vibration Level", "Warning", "4.2 mm/s (slightly elevated)"),
        ("Seal Condition", "Pass", "Minor wear within tolerance"),
        ("Coupling Alignment", "Pass", "Within specification"),
        ("Electrical Connections", "Pass", "All secure, no corrosion"),
        ("Lubrication", "Pass", "Adequate levels, clean")
    ]
    table_data = [["Component", "Status", "Notes"]]
    for comp, status, notes in findings:
        color = colors.lightgreen if status == "Pass" else colors.lightyellow
        table_data.append([comp, status, notes])
    
    table = Table(table_data, colWidths=[2*inch, 1*inch, 2.5*inch])
    table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), colors.lightgrey),
        ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
        ('GRID', (0, 0), (-1, -1), 1, colors.black)
    ]))
    story.append(table)
    story.append(Spacer(1, 0.3*inch))
    
    # Recommendations
    story.append(Paragraph("Recommendations", heading_style))
    recommendations = [
        "1. Monitor vibration levels closely over next 30 days",
        "2. Schedule bearing inspection if vibration exceeds 5 mm/s",
        "3. Consider vibration analysis during next maintenance cycle",
        "4. Continue routine lubrication schedule"
    ]
    for rec in recommendations:
        story.append(Paragraph(rec, styles['Normal']))
        story.append(Spacer(1, 0.1*inch))
    
    doc.build(story)
    print(f"Created: {filename}")

def create_incident_report():
    """Create a realistic incident report."""
    filename = os.path.join(OUTPUT_DIR, "Incident_Report_Bearing_Failure.pdf")
    doc = SimpleDocTemplate(filename, pagesize=letter)
    story = []
    
    story.append(Paragraph("INCIDENT REPORT", title_style))
    story.append(Spacer(1, 0.2*inch))
    
    # Incident Details
    data = [
        ["Incident ID", "INC-2024-0123"],
        ["Date", "2024-06-10"],
        ["Time", "14:32"],
        ["Equipment", "Pump P-101"],
        ["Location", "Pump Room B"],
        ["Reported By", "Operator Mike Johnson"]
    ]
    table = Table(data, colWidths=[2*inch, 3*inch])
    table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (0, -1), colors.lightgrey),
        ('GRID', (0, 0), (-1, -1), 1, colors.black)
    ]))
    story.append(table)
    story.append(Spacer(1, 0.3*inch))
    
    # Incident Description
    story.append(Paragraph("Incident Description", heading_style))
    description = """
    During routine operation, Pump P-101 experienced sudden bearing failure resulting in 
    complete pump shutdown. The operator reported unusual noise approximately 5 minutes 
    before failure. Emergency shutdown was initiated immediately. No personnel injuries occurred.
    Process was transferred to standby pump P-102 without production impact.
    """
    story.append(Paragraph(description, styles['Normal']))
    story.append(Spacer(1, 0.3*inch))
    
    # Root Cause Analysis
    story.append(Paragraph("Root Cause Analysis", heading_style))
    rca = [
        "<b>Immediate Cause:</b> Bearing inner race failure due to lubrication breakdown",
        "<b>Contributing Factors:</b>",
        "• Lubrication schedule delayed by 3 days",
        "• Bearing temperature monitoring sensor malfunctioning",
        "• Recent maintenance work may have introduced contamination",
        "<b>Root Cause:</b> Inadequate lubrication monitoring system and delayed maintenance schedule"
    ]
    for item in rca:
        story.append(Paragraph(item, styles['Normal']))
        story.append(Spacer(1, 0.1*inch))
    
    story.append(Spacer(1, 0.2*inch))
    
    # Corrective Actions
    story.append(Paragraph("Corrective Actions Taken", heading_style))
    actions = [
        "1. Replaced both pump bearings with OEM parts",
        "2. Replaced lubrication and flushed bearing housing",
        "3. Repaired temperature monitoring sensor",
        "4. Updated lubrication schedule with automated reminders",
        "5. Added bearing temperature to daily inspection checklist"
    ]
    for action in actions:
        story.append(Paragraph(action, styles['Normal']))
        story.append(Spacer(1, 0.1*inch))
    
    doc.build(story)
    print(f"Created: {filename}")

def create_compressor_manual():
    """Create a compressor maintenance manual."""
    filename = os.path.join(OUTPUT_DIR, "Compressor_C201_Manual.pdf")
    doc = SimpleDocTemplate(filename, pagesize=letter)
    story = []
    
    story.append(Paragraph("COMPRESSOR C-201 MAINTENANCE MANUAL", title_style))
    story.append(Spacer(1, 0.2*inch))
    
    data = [
        ["Equipment ID", "C-201"],
        ["Type", "Screw Compressor"],
        ["Manufacturer", "Atlas Copco"],
        ["Model", "GA 37"],
        ["Capacity", "5.5 m³/min"],
        ["Pressure", "8 bar"],
        ["Power", "37 kW"]
    ]
    table = Table(data, colWidths=[2*inch, 3*inch])
    table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (0, -1), colors.lightgrey),
        ('GRID', (0, 0), (-1, -1), 1, colors.black)
    ]))
    story.append(table)
    story.append(Spacer(1, 0.3*inch))
    
    story.append(Paragraph("Maintenance Schedule", heading_style))
    schedule = [
        "Daily: Check oil level, drain condensate, monitor discharge temperature",
        "Weekly: Inspect air filters, check belt tension, verify safety valve operation",
        "Monthly: Change oil filter, sample oil for analysis, inspect cooling system",
        "Quarterly: Complete oil change, inspect airend condition, test safety devices",
        "Annually: Major overhaul, replace bearings, inspect motor, calibrate controls"
    ]
    for item in schedule:
        story.append(Paragraph(item, styles['Normal']))
        story.append(Spacer(1, 0.1*inch))
    
    doc.build(story)
    print(f"Created: {filename}")

def create_valve_checklist():
    """Create a valve inspection checklist."""
    filename = os.path.join(OUTPUT_DIR, "Valve_Inspection_Checklist.pdf")
    doc = SimpleDocTemplate(filename, pagesize=letter)
    story = []
    
    story.append(Paragraph("VALVE INSPECTION CHECKLIST", title_style))
    story.append(Spacer(1, 0.2*inch))
    
    story.append(Paragraph("Valve V-201 - Control Valve", heading_style))
    
    checklist = [
        ["Inspection Item", "Pass/Fail", "Comments"],
        ["Visual inspection for damage", "☐", ""],
        ["Valve operation test", "☐", ""],
        ["Leak test (seat leakage)", "☐", ""],
        ["Actuator operation", "☐", ""],
        ["Positioner calibration", "☐", ""],
        ["Pneumatic supply pressure", "☐", ""],
        ["Valve stem packing condition", "☐", ""],
        ["Body gasket condition", "☐", ""],
        ["Bolt torque verification", "☐", ""]
    ]
    table = Table(checklist, colWidths=[2.5*inch, 1*inch, 2*inch])
    table.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), colors.lightgrey),
        ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
        ('GRID', (0, 0), (-1, -1), 1, colors.black)
    ]))
    story.append(table)
    story.append(Spacer(1, 0.3*inch))
    
    story.append(Paragraph("Notes:", heading_style))
    story.append(Paragraph("Inspect valve during scheduled shutdown. Refer to manufacturer specifications for acceptable leakage rates.", styles['Normal']))
    
    doc.build(story)
    print(f"Created: {filename}")

if __name__ == "__main__":
    print("Generating sample industrial documents...")
    create_pump_manual()
    create_safety_sop()
    create_inspection_report()
    create_incident_report()
    create_compressor_manual()
    create_valve_checklist()
    print(f"\nAll documents generated in '{OUTPUT_DIR}' directory")
    print(f"Upload these documents to the Indus Brain application for testing")
