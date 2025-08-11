'use server';

/**
 * @fileOverview An AI-powered tool that analyzes HTML input and suggests improvements.
 *
 * - improveHtml - A function that handles the HTML improvement process.
 * - ImproveHtmlInput - The input type for the improveHtml function.
 * - ImproveHtmlOutput - The return type for the improveHtml function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ImproveHtmlInputSchema = z.object({
  html: z
    .string()
    .describe('The HTML content to be improved.'),
});
export type ImproveHtmlInput = z.infer<typeof ImproveHtmlInputSchema>;

const ImproveHtmlOutputSchema = z.object({
  improvedHtml: z.string().describe('The improved HTML content.'),
  suggestions: z.string().describe('Suggestions for improving the HTML.'),
});
export type ImproveHtmlOutput = z.infer<typeof ImproveHtmlOutputSchema>;

export async function improveHtml(input: ImproveHtmlInput): Promise<ImproveHtmlOutput> {
  return improveHtmlFlow(input);
}

const prompt = ai.definePrompt({
  name: 'improveHtmlPrompt',
  input: {schema: ImproveHtmlInputSchema},
  output: {schema: ImproveHtmlOutputSchema},
  prompt: `You are an AI expert in HTML and web accessibility.

You will analyze the given HTML code and suggest improvements to its structure, accessibility, and styling.

Provide the improved HTML code and a list of suggestions for the changes made.

HTML Code:
{{{html}}}`,
});

const improveHtmlFlow = ai.defineFlow(
  {
    name: 'improveHtmlFlow',
    inputSchema: ImproveHtmlInputSchema,
    outputSchema: ImproveHtmlOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
