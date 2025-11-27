import { useState } from "react";
import { Copy, Check, ChevronDown, ChevronRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";

const methodColors: Record<string, string> = {
  GET: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
  POST: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400",
  PATCH: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400",
  DELETE: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",
};

interface Endpoint {
  method: string;
  path: string;
  description: string;
  requestBody?: string;
  responseExample: string;
  parameters?: { name: string; type: string; required: boolean; description: string }[];
}

const endpoints: Endpoint[] = [
  {
    method: "GET",
    path: "/api/journals",
    description: "Retrieve all journal entries with optional search, filtering, and sorting via query parameters.",
    parameters: [
      { name: "status", type: "string", required: false, description: "Filter by status: draft, submitted, published, archived, or all" },
      { name: "tag", type: "string", required: false, description: "Filter by tag name" },
      { name: "search", type: "string", required: false, description: "Search in title, authors, and abstract (case-insensitive)" },
      { name: "sort", type: "string", required: false, description: "Sort order: newest (default), oldest, title-asc, title-desc" },
    ],
    responseExample: `[
  {
    "id": "abc123",
    "title": "Machine Learning Research",
    "authors": ["John Doe", "Jane Smith"],
    "abstract": "A study on ML algorithms...",
    "tags": ["AI", "ML", "Research"],
    "status": "published",
    "notes": "Accepted for publication",
    "createdAt": 1700000000000,
    "updatedAt": 1700100000000
  }
]`,
  },
  {
    method: "GET",
    path: "/api/journals/:id",
    description: "Retrieve a single journal entry by its unique identifier.",
    parameters: [
      { name: "id", type: "string", required: true, description: "The unique identifier of the journal entry" },
    ],
    responseExample: `{
  "id": "abc123",
  "title": "Machine Learning Research",
  "authors": ["John Doe", "Jane Smith"],
  "abstract": "A study on ML algorithms...",
  "tags": ["AI", "ML", "Research"],
  "status": "published",
  "notes": "Accepted for publication",
  "createdAt": 1700000000000,
  "updatedAt": 1700100000000
}`,
  },
  {
    method: "POST",
    path: "/api/journals",
    description: "Create a new journal entry. The id, createdAt, and updatedAt fields are automatically generated.",
    requestBody: `{
  "title": "My New Research Paper",
  "authors": ["Author Name"],
  "abstract": "Optional abstract text",
  "tags": ["tag1", "tag2"],
  "status": "draft",
  "notes": "Optional notes"
}`,
    responseExample: `{
  "id": "new-uuid",
  "title": "My New Research Paper",
  "authors": ["Author Name"],
  "abstract": "Optional abstract text",
  "tags": ["tag1", "tag2"],
  "status": "draft",
  "notes": "Optional notes",
  "createdAt": 1700200000000,
  "updatedAt": 1700200000000
}`,
    parameters: [
      { name: "title", type: "string", required: true, description: "The title of the journal entry" },
      { name: "authors", type: "string[]", required: true, description: "Array of author names" },
      { name: "abstract", type: "string", required: false, description: "Abstract or summary text" },
      { name: "tags", type: "string[]", required: true, description: "Array of tags for categorization" },
      { name: "status", type: "string", required: true, description: "One of: draft, submitted, published, archived" },
      { name: "notes", type: "string", required: false, description: "Additional notes" },
    ],
  },
  {
    method: "PATCH",
    path: "/api/journals/:id",
    description: "Update an existing journal entry. Only the provided fields will be updated.",
    parameters: [
      { name: "id", type: "string", required: true, description: "The unique identifier of the journal entry (URL param)" },
      { name: "title", type: "string", required: false, description: "The title of the journal entry" },
      { name: "authors", type: "string[]", required: false, description: "Array of author names" },
      { name: "abstract", type: "string", required: false, description: "Abstract or summary text" },
      { name: "tags", type: "string[]", required: false, description: "Array of tags for categorization" },
      { name: "status", type: "string", required: false, description: "One of: draft, submitted, published, archived" },
      { name: "notes", type: "string", required: false, description: "Additional notes" },
    ],
    requestBody: `{
  "status": "submitted",
  "notes": "Submitted to Nature journal"
}`,
    responseExample: `{
  "id": "abc123",
  "title": "Machine Learning Research",
  "authors": ["John Doe", "Jane Smith"],
  "abstract": "A study on ML algorithms...",
  "tags": ["AI", "ML", "Research"],
  "status": "submitted",
  "notes": "Submitted to Nature journal",
  "createdAt": 1700000000000,
  "updatedAt": 1700300000000
}`,
  },
  {
    method: "DELETE",
    path: "/api/journals/:id",
    description: "Delete a journal entry permanently.",
    parameters: [
      { name: "id", type: "string", required: true, description: "The unique identifier of the journal entry" },
    ],
    responseExample: `{
  "success": true
}`,
  },
  {
    method: "POST",
    path: "/api/journals/bulk-delete",
    description: "Delete multiple journal entries at once.",
    requestBody: `{
  "ids": ["id1", "id2", "id3"]
}`,
    parameters: [
      { name: "ids", type: "string[]", required: true, description: "Array of journal entry IDs to delete" },
    ],
    responseExample: `{
  "success": true,
  "deleted": 3
}`,
  },
  {
    method: "POST",
    path: "/api/journals/bulk-add-tag",
    description: "Add a tag to multiple journal entries at once.",
    requestBody: `{
  "ids": ["id1", "id2", "id3"],
  "tag": "important"
}`,
    parameters: [
      { name: "ids", type: "string[]", required: true, description: "Array of journal entry IDs to update" },
      { name: "tag", type: "string", required: true, description: "Tag to add to all selected entries" },
    ],
    responseExample: `{
  "success": true,
  "updated": 3
}`,
  },
];

function CodeBlock({ code, language = "json" }: { code: string; language?: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="relative group">
      <pre className="bg-muted p-4 rounded-md overflow-x-auto text-xs font-mono">
        <code>{code}</code>
      </pre>
      <Button
        variant="ghost"
        size="icon"
        className="absolute top-2 right-2 h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity"
        onClick={handleCopy}
        data-testid="button-copy-code"
      >
        {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
      </Button>
    </div>
  );
}

function EndpointCard({ endpoint }: { endpoint: Endpoint }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen}>
      <Card className="hover-elevate transition-all">
        <CollapsibleTrigger asChild>
          <CardHeader className="cursor-pointer py-4">
            <div className="flex items-center gap-3">
              <Badge className={`${methodColors[endpoint.method]} font-mono text-xs px-2 py-0.5`}>
                {endpoint.method}
              </Badge>
              <code className="text-sm font-mono flex-1">{endpoint.path}</code>
              {isOpen ? (
                <ChevronDown className="h-4 w-4 text-muted-foreground" />
              ) : (
                <ChevronRight className="h-4 w-4 text-muted-foreground" />
              )}
            </div>
            <p className="text-sm text-muted-foreground mt-2">{endpoint.description}</p>
          </CardHeader>
        </CollapsibleTrigger>
        
        <CollapsibleContent>
          <CardContent className="pt-0 space-y-4">
            {endpoint.parameters && endpoint.parameters.length > 0 && (
              <div>
                <h4 className="text-sm font-medium mb-2">Parameters</h4>
                <div className="border rounded-md overflow-hidden">
                  <table className="w-full text-sm">
                    <thead className="bg-muted">
                      <tr>
                        <th className="text-left p-2 font-medium">Name</th>
                        <th className="text-left p-2 font-medium">Type</th>
                        <th className="text-left p-2 font-medium">Required</th>
                        <th className="text-left p-2 font-medium">Description</th>
                      </tr>
                    </thead>
                    <tbody>
                      {endpoint.parameters.map((param) => (
                        <tr key={param.name} className="border-t">
                          <td className="p-2 font-mono text-xs">{param.name}</td>
                          <td className="p-2 font-mono text-xs text-muted-foreground">{param.type}</td>
                          <td className="p-2">
                            <Badge variant={param.required ? "default" : "secondary"} className="text-xs">
                              {param.required ? "Required" : "Optional"}
                            </Badge>
                          </td>
                          <td className="p-2 text-muted-foreground">{param.description}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            <Tabs defaultValue={endpoint.requestBody ? "request" : "response"}>
              <TabsList>
                {endpoint.requestBody && <TabsTrigger value="request">Request Body</TabsTrigger>}
                <TabsTrigger value="response">Response</TabsTrigger>
              </TabsList>
              {endpoint.requestBody && (
                <TabsContent value="request" className="mt-3">
                  <CodeBlock code={endpoint.requestBody} />
                </TabsContent>
              )}
              <TabsContent value="response" className="mt-3">
                <CodeBlock code={endpoint.responseExample} />
              </TabsContent>
            </Tabs>
          </CardContent>
        </CollapsibleContent>
      </Card>
    </Collapsible>
  );
}

export default function ApiDocs() {
  return (
    <ScrollArea className="h-full">
      <div className="p-6 max-w-4xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-semibold" data-testid="text-api-docs-title">API Documentation</h1>
          <p className="text-sm text-muted-foreground mt-1">
            RESTful API endpoints for integrating with the Research Journal Management System
          </p>
        </div>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Base URL</CardTitle>
          </CardHeader>
          <CardContent>
            <code className="text-sm font-mono bg-muted px-3 py-2 rounded block" data-testid="text-base-url">
              {typeof window !== "undefined" ? window.location.origin : ""}/api
            </code>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Data Model</CardTitle>
          </CardHeader>
          <CardContent>
            <CodeBlock
              code={`{
  "id": "string (UUID)",
  "title": "string (required)",
  "authors": "string[] (required)",
  "abstract": "string | null",
  "tags": "string[] (required)",
  "status": "draft | submitted | published | archived",
  "notes": "string | null",
  "createdAt": "number (timestamp in ms)",
  "updatedAt": "number (timestamp in ms)"
}`}
            />
          </CardContent>
        </Card>

        <div className="space-y-3">
          <h2 className="text-lg font-semibold">Endpoints</h2>
          {endpoints.map((endpoint) => (
            <EndpointCard key={`${endpoint.method}-${endpoint.path}`} endpoint={endpoint} />
          ))}
        </div>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Example: Create a Journal Entry</CardTitle>
          </CardHeader>
          <CardContent>
            <CodeBlock
              code={`// Using fetch
const response = await fetch('/api/journals', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    title: 'My Research Paper',
    authors: ['John Doe'],
    abstract: 'This paper explores...',
    tags: ['research', 'science'],
    status: 'draft',
    notes: 'Work in progress'
  })
});

const newEntry = await response.json();
console.log(newEntry.id); // New entry ID`}
              language="javascript"
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Error Responses</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm text-muted-foreground">
              All endpoints return appropriate HTTP status codes:
            </p>
            <div className="border rounded-md overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-muted">
                  <tr>
                    <th className="text-left p-2 font-medium">Status</th>
                    <th className="text-left p-2 font-medium">Description</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-t">
                    <td className="p-2 font-mono">200</td>
                    <td className="p-2 text-muted-foreground">Success</td>
                  </tr>
                  <tr className="border-t">
                    <td className="p-2 font-mono">201</td>
                    <td className="p-2 text-muted-foreground">Created (for POST requests)</td>
                  </tr>
                  <tr className="border-t">
                    <td className="p-2 font-mono">400</td>
                    <td className="p-2 text-muted-foreground">Bad Request - Invalid input data</td>
                  </tr>
                  <tr className="border-t">
                    <td className="p-2 font-mono">404</td>
                    <td className="p-2 text-muted-foreground">Not Found - Resource doesn't exist</td>
                  </tr>
                  <tr className="border-t">
                    <td className="p-2 font-mono">500</td>
                    <td className="p-2 text-muted-foreground">Internal Server Error</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </ScrollArea>
  );
}
