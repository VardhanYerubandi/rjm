import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Loader2 } from "lucide-react";
import type { Journal, JournalStatus } from "@shared/schema";

const formSchema = z.object({
  title: z.string().min(1, "Title is required").max(500, "Title is too long"),
  authors: z.string(),
  abstract: z.string().max(5000, "Abstract is too long").optional(),
  status: z.enum(["draft", "submitted", "published", "archived"]),
  tags: z.string(),
  notes: z.string().max(2000, "Notes are too long").optional(),
});

type FormValues = z.infer<typeof formSchema>;

interface EntryFormModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  entry: Journal | null;
  onSubmit: (data: FormValues) => void;
  isSubmitting: boolean;
}

export function EntryFormModal({
  open,
  onOpenChange,
  entry,
  onSubmit,
  isSubmitting,
}: EntryFormModalProps) {
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: "",
      authors: "",
      abstract: "",
      status: "draft",
      tags: "",
      notes: "",
    },
  });

  useEffect(() => {
    if (entry) {
      form.reset({
        title: entry.title,
        authors: entry.authors.join(", "),
        abstract: entry.abstract || "",
        status: entry.status,
        tags: entry.tags.join(", "),
        notes: entry.notes || "",
      });
    } else {
      form.reset({
        title: "",
        authors: "",
        abstract: "",
        status: "draft",
        tags: "",
        notes: "",
      });
    }
  }, [entry, form, open]);

  const handleSubmit = (values: FormValues) => {
    onSubmit(values);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle data-testid="modal-title">
            {entry ? "Edit Journal Entry" : "Add New Journal Entry"}
          </DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Title *</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Enter journal title..."
                      {...field}
                      data-testid="input-title"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="authors"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Authors</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Enter authors (comma-separated)..."
                      {...field}
                      data-testid="input-authors"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="abstract"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Abstract</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Enter abstract..."
                      className="min-h-[120px] resize-none"
                      {...field}
                      data-testid="input-abstract"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="status"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Status</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      value={field.value}
                    >
                      <FormControl>
                        <SelectTrigger data-testid="select-status">
                          <SelectValue placeholder="Select status" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="draft" data-testid="status-draft">Draft</SelectItem>
                        <SelectItem value="submitted" data-testid="status-submitted">Submitted</SelectItem>
                        <SelectItem value="published" data-testid="status-published">Published</SelectItem>
                        <SelectItem value="archived" data-testid="status-archived">Archived</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="tags"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Tags</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Enter tags (comma-separated)..."
                        {...field}
                        data-testid="input-tags"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="notes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Notes</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Additional notes..."
                      className="min-h-[80px] resize-none"
                      {...field}
                      data-testid="input-notes"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter className="gap-2 sm:gap-0">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={isSubmitting}
                data-testid="button-cancel"
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting} data-testid="button-save">
                {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {entry ? "Save Changes" : "Create Entry"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
