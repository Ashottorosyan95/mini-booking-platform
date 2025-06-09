import { createClient } from '@/utils/supabase/server'
import { NextResponse } from 'next/server'
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib'

export async function POST(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    console.log('Starting PDF generation for entity:', params.id)
    const supabase = await createClient()

    // Get the entity details
    const { data: entity, error: entityError } = await supabase
      .from('entities')
      .select('*')
      .eq('id', params.id)
      .single()

    if (entityError) {
      console.error('Error fetching entity:', entityError)
      throw entityError
    }
    if (!entity) {
      console.error('Entity not found:', params.id)
      return NextResponse.json(
        { error: 'Entity not found' },
        { status: 404 }
      )
    }

    console.log('Creating PDF document')
    // Create a new PDF document
    const pdfDoc = await PDFDocument.create()
    const page = pdfDoc.addPage([595.28, 841.89]) // A4 size
    const { width, height } = page.getSize()
    
    console.log('Embedding font')
    // Embed the standard font
    const font = await pdfDoc.embedFont(StandardFonts.Helvetica)
    
    // Set font size and color
    page.setFont(font)
    page.setFontSize(24)
    page.setFontColor(rgb(0, 0, 0))
    
    // Add title
    page.drawText('Entity Information', {
      x: width / 2 - 100,
      y: height - 50,
      size: 24,
    })
    
    // Add content
    page.setFontSize(12)
    const content = [
      `Name: ${entity.name}`,
      `Address: ${entity.address}`,
      `Capacity: ${entity.capacity}`,
      `Description: ${entity.description}`,
      `Created: ${new Date(entity.created_at).toLocaleDateString()}`,
    ]
    
    content.forEach((text, index) => {
      page.drawText(text, {
        x: 50,
        y: height - 100 - (index * 20),
        size: 12,
      })
    })

    console.log('Saving PDF')
    // Save the PDF
    const pdfBytes = await pdfDoc.save()

    // Return the PDF directly
    return new NextResponse(pdfBytes, {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="${entity.name}-info.pdf"`,
      },
    })
  } catch (error) {
    console.error('Error in PDF generation:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to generate PDF' },
      { status: 500 }
    )
  }
} 