
"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Download, FileText, Link as LinkIcon, Loader2, Sparkles } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { generatePdf, improveHtmlWithAI } from "@/app/actions";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const formSchema = z.object({
  html: z.string(),
  url: z.string().url({ message: "Please enter a valid URL." }).optional().or(z.literal('')),
  pageSize: z.enum(['A4', 'Letter', 'Legal', 'Tabloid']),
  marginTop: z.coerce.number().min(0).default(20),
  marginRight: z.coerce.number().min(0).default(20),
  marginBottom: z.coerce.number().min(0).default(20),
  marginLeft: z.coerce.number().min(0).default(20),
  header: z.string().optional(),
  footer: z.string().optional(),
});

const defaultHtml = `<!DOCTYPE html>
<html>
<head>
  <title>Sample Document</title>
  <style>
    body { font-family: sans-serif; color: #333; }
    h1 { color: #800080; }
    strong { font-weight: bold; }
  </style>
</head>
<body>
  <h1>Welcome to Markup Maestro!</h1>
  <p>This is a sample document to demonstrate <strong>HTML to PDF</strong> conversion.</p>
  <ul>
    <li>Enter HTML directly or provide a URL.</li>
    <li>Use the AI assistant to improve your markup.</li>
    <li>Configure PDF options and generate your file.</li>
  </ul>
</body>
</html>`;

export default function MarkupMaestroClient() {
  const [inputMode, setInputMode] = useState<"direct" | "url">("direct");
  const [isGenerating, setIsGenerating] = useState(false);
  const [isImproving, setIsImproving] = useState(false);
  const [pdfReadyUrl, setPdfReadyUrl] = useState<string | null>(null);
  const [aiSuggestionsOpen, setAiSuggestionsOpen] = useState(false);
  const [aiSuggestions, setAiSuggestions] = useState("");
  const [aiImprovedHtml, setAiImprovedHtml] = useState("");

  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      html: defaultHtml,
      url: "",
      pageSize: "A4",
      marginTop: 20,
      marginRight: 20,
      marginBottom: 20,
      marginLeft: 20,
      header: "",
      footer: "",
    },
  });

  const htmlValue = form.watch("html");

  const handleImproveHtml = async () => {
    setIsImproving(true);
    const result = await improveHtmlWithAI({ html: htmlValue });
    setIsImproving(false);

    if (result.success) {
      setAiSuggestions(result.data.suggestions);
      setAiImprovedHtml(result.data.improvedHtml);
      setAiSuggestionsOpen(true);
    } else {
      toast({
        variant: "destructive",
        title: "AI Assistant Error",
        description: result.error,
      });
    }
  };

  const handleAcceptAiSuggestion = () => {
    form.setValue("html", aiImprovedHtml, { shouldValidate: true });
    setAiSuggestionsOpen(false);
    toast({
      title: "Success",
      description: "HTML has been updated with AI suggestions.",
    });
  };

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsGenerating(true);
    setPdfReadyUrl(null);

    const payload = {
      html: inputMode === 'direct' ? values.html : undefined,
      url: inputMode === 'url' ? values.url : undefined,
      options: {
        pageSize: values.pageSize,
        marginTop: values.marginTop,
        marginRight: values.marginRight,
        marginBottom: values.marginBottom,
        marginLeft: values.marginLeft,
        header: values.header,
        footer: values.footer,
      }
    }
    
    const result = await generatePdf(payload);
    setIsGenerating(false);

    if (result.success) {
      setPdfReadyUrl(result.pdfUrl);
      toast({
        title: "PDF Generated Successfully",
        description: "Your PDF is ready for download.",
      });
    } else {
      toast({
        variant: "destructive",
        title: "PDF Generation Failed",
        description: result.error,
      });
    }
  }

  return (
    <>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="grid grid-cols-1 lg:grid-cols-5 gap-8 items-start">
          <div className="lg:col-span-3">
            <Card className="h-full">
              <CardHeader>
                <CardTitle>HTML Input</CardTitle>
                <CardDescription>
                  Provide your HTML content below or enter a URL.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Tabs value={inputMode} onValueChange={(value) => setInputMode(value as any)} className="w-full">
                  <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="direct"><FileText className="mr-2" />Direct Input</TabsTrigger>
                    <TabsTrigger value="url"><LinkIcon className="mr-2" />From URL</TabsTrigger>
                  </TabsList>
                  <TabsContent value="direct">
                     <FormField
                        control={form.control}
                        name="html"
                        render={({ field }) => (
                          <FormItem>
                            <FormControl>
                              <Textarea
                                placeholder="Enter your HTML code here..."
                                className="min-h-[400px] font-code text-sm"
                                {...field}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                  </TabsContent>
                  <TabsContent value="url">
                    <FormField
                        control={form.control}
                        name="url"
                        render={({ field }) => (
                          <FormItem>
                            <FormControl>
                              <Input placeholder="https://example.com" {...field} />
                            </FormControl>
                            <FormDescription>
                              The content of the URL will be fetched and converted.
                            </FormDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                  </TabsContent>
                </Tabs>
              </CardContent>
               <CardFooter>
                <Button type="button" onClick={handleImproveHtml} disabled={isImproving || inputMode === 'url'}>
                  {isImproving ? (
                    <Loader2 className="animate-spin" />
                  ) : (
                    <Sparkles className="mr-2" />
                  )}
                  Improve with AI
                </Button>
              </CardFooter>
            </Card>
          </div>

          <div className="lg:col-span-2 space-y-8">
            <Card>
              <CardHeader>
                <CardTitle>Configuration</CardTitle>
                <CardDescription>
                  Adjust the settings for your PDF output.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <FormField
                  control={form.control}
                  name="pageSize"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Page Size</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select page size" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="A4">A4</SelectItem>
                          <SelectItem value="Letter">Letter</SelectItem>
                          <SelectItem value="Legal">Legal</SelectItem>
                           <SelectItem value="Tabloid">Tabloid</SelectItem>
                        </SelectContent>
                      </Select>
                    </FormItem>
                  )}
                />
                
                <div>
                    <FormLabel>Margins (in mm)</FormLabel>
                    <div className="grid grid-cols-2 gap-2 mt-2">
                        <FormField control={form.control} name="marginTop" render={({ field }) => (<FormItem><FormControl><Input type="number" placeholder="Top" {...field} /></FormControl></FormItem>)} />
                        <FormField control={form.control} name="marginRight" render={({ field }) => (<FormItem><FormControl><Input type="number" placeholder="Right" {...field} /></FormControl></FormItem>)} />
                        <FormField control={form.control} name="marginBottom" render={({ field }) => (<FormItem><FormControl><Input type="number" placeholder="Bottom" {...field} /></FormControl></FormItem>)} />
                        <FormField control={form.control} name="marginLeft" render={({ field }) => (<FormItem><FormControl><Input type="number" placeholder="Left" {...field} /></FormControl></FormItem>)} />
                    </div>
                </div>

                <Separator />
                
                <FormField control={form.control} name="header" render={({ field }) => (<FormItem><FormLabel>Header</FormLabel><FormControl><Input placeholder="e.g., My Document" {...field} /></FormControl></FormItem>)} />
                <FormField control={form.control} name="footer" render={({ field }) => (<FormItem><FormLabel>Footer</FormLabel><FormControl><Input placeholder="e.g., Page {pageNumber} of {totalPages}" {...field} /></FormControl><FormDescription>Use {'{pageNumber}'} and {'{totalPages}'} as placeholders.</FormDescription></FormItem>)} />

              </CardContent>
              <CardFooter className="flex-col items-stretch space-y-4">
                 <Button type="submit" disabled={isGenerating} size="lg" className="w-full">
                  {isGenerating ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Generating PDF...
                    </>
                  ) : (
                    "Generate PDF"
                  )}
                </Button>
                {pdfReadyUrl && (
                  <Button asChild variant="secondary" size="lg" className="w-full">
                    <a href={pdfReadyUrl} onClick={() => toast({ title: "Note", description: "Download would start in a real application." })}>
                      <Download className="mr-2" />
                      Download PDF
                    </a>
                  </Button>
                )}
              </CardFooter>
            </Card>
          </div>
        </form>
      </Form>
      <Dialog open={aiSuggestionsOpen} onOpenChange={setAiSuggestionsOpen}>
        <DialogContent className="sm:max-w-[625px]">
          <DialogHeader>
            <DialogTitle className="flex items-center"><Sparkles className="mr-2 text-primary" />AI Suggestions</DialogTitle>
            <DialogDescription>
              Our AI has analyzed your HTML and suggests the following improvements.
            </DialogDescription>
          </DialogHeader>
          <div className="prose prose-sm dark:prose-invert max-h-[400px] overflow-y-auto rounded-md border bg-muted/50 p-4">
             <pre className="whitespace-pre-wrap text-sm text-foreground">{aiSuggestions}</pre>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAiSuggestionsOpen(false)}>Cancel</Button>
            <Button onClick={handleAcceptAiSuggestion}>Accept & Update HTML</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
