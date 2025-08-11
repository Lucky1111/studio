
'use server';

import { improveHtml as improveHtmlFlow, type ImproveHtmlInput, type ImproveHtmlOutput } from '@/ai/flows/improve-html';
import { z } from 'zod';

const pdfOptionsSchema = z.object({
  pageSize: z.string().default('A4'),
  marginTop: z.coerce.number().min(0).default(20),
  marginRight: z.coerce.number().min(0).default(20),
  marginBottom: z.coerce.number().min(0).default(20),
  marginLeft: z.coerce.number().min(0).default(20),
  header: z.string().optional(),
  footer: z.string().optional(),
});

const generatePdfSchema = z.object({
  html: z.string().optional(),
  url: z.string().optional(),
  options: pdfOptionsSchema,
});

export async function improveHtmlWithAI(input: ImproveHtmlInput): Promise<{ success: true; data: ImproveHtmlOutput } | { success: false; error: string }> {
  try {
    const result = await improveHtmlFlow(input);
    return { success: true, data: result };
  } catch (error) {
    console.error("AI improvement failed:", error);
    return { success: false, error: "Failed to get AI improvements. Please try again later." };
  }
}

export async function generatePdf(input: z.infer<typeof generatePdfSchema>): Promise<{ success: true; pdfUrl: string } | { success: false; error: string }> {
  const validation = generatePdfSchema.safeParse(input);
  if (!validation.success) {
    return { success: false, error: "Invalid input provided for PDF generation." };
  }

  if(!validation.data.html && !validation.data.url) {
    return { success: false, error: "Either HTML content or a URL must be provided." };
  }

  console.log("Simulating PDF generation with options:", validation.data.options);
  if (validation.data.html) {
    console.log("HTML length:", validation.data.html.length);
  }
  if (validation.data.url) {
    console.log("From URL:", validation.data.url);
  }

  await new Promise(resolve => setTimeout(resolve, 2000));

  const dummyPdfUrl = '#';

  return { success: true, pdfUrl: dummyPdfUrl };
}
