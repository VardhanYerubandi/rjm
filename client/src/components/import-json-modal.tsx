import { useState, useRef } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Upload, FileJson, AlertCircle, Check, Loader2 } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";

interface ImportJSONModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onImport: (file: File) => Promise<{ imported: number; skipped: number }>;
}

export function ImportJSONModal({
  open,
  onOpenChange,
  onImport,
}: ImportJSONModalProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ imported: number; skipped: number } | null>(null);
  const [isImporting, setIsImporting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.name.endsWith(".json")) {
        setError("Please select a JSON file");
        setSelectedFile(null);
        return;
      }
      setSelectedFile(file);
      setError(null);
      setResult(null);
    }
  };

  const handleImport = async () => {
    if (!selectedFile) return;
    
    setIsImporting(true);
    setError(null);
    
    try {
      const importResult = await onImport(selectedFile);
      setResult(importResult);
      setSelectedFile(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to import file");
    } finally {
      setIsImporting(false);
    }
  };

  const handleClose = () => {
    setSelectedFile(null);
    setError(null);
    setResult(null);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileJson className="h-5 w-5" />
            Import Journal Entries
          </DialogTitle>
          <DialogDescription>
            Upload a JSON file containing journal entries to import them into your library.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div
            className="relative border-2 border-dashed rounded-lg p-8 text-center hover-elevate transition-all cursor-pointer"
            onClick={() => fileInputRef.current?.click()}
            data-testid="dropzone-import"
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".json"
              className="absolute inset-0 opacity-0 cursor-pointer"
              onChange={handleFileSelect}
              data-testid="input-import-file"
            />
            <Upload className="mx-auto h-10 w-10 text-muted-foreground mb-3" />
            <p className="text-sm font-medium">
              {selectedFile ? selectedFile.name : "Click to select a JSON file"}
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              or drag and drop
            </p>
          </div>

          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {result && (
            <Alert>
              <Check className="h-4 w-4" />
              <AlertDescription data-testid="text-import-result">
                Successfully imported {result.imported} entries.
                {result.skipped > 0 && ` Skipped ${result.skipped} invalid entries.`}
              </AlertDescription>
            </Alert>
          )}

          <div className="text-xs text-muted-foreground">
            <p className="font-medium mb-1">Expected JSON format:</p>
            <pre className="bg-muted p-2 rounded text-[10px] overflow-x-auto">
{`[
  {
    "title": "Required title",
    "authors": ["Author 1", "Author 2"],
    "abstract": "Optional abstract",
    "tags": ["tag1", "tag2"],
    "status": "draft|submitted|published|archived",
    "notes": "Optional notes"
  }
]`}
            </pre>
          </div>
        </div>

        <DialogFooter className="gap-2 sm:gap-0">
          <Button variant="outline" onClick={handleClose} data-testid="button-cancel-import">
            {result ? "Close" : "Cancel"}
          </Button>
          {!result && (
            <Button
              onClick={handleImport}
              disabled={!selectedFile || isImporting}
              data-testid="button-confirm-import"
            >
              {isImporting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Import
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
