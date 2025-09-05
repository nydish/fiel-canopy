"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Loader2 } from "lucide-react";

const formSchema = z.object({
  message: z.string().min(10, {
    message: "Message must be at least 10 characters.",
  }).max(500, {
    message: "Message cannot be longer than 500 characters."
  }),
  relationshipStage: z.enum(['Just Met', 'Dating', 'Serious', 'Complicated']),
});

export type FormData = z.infer<typeof formSchema>;

interface DecoderFormProps {
  onAnalyze: (data: FormData) => void;
  isAnalyzing: boolean;
}

export function DecoderForm({ onAnalyze, isAnalyzing }: DecoderFormProps) {
  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      message: "",
      relationshipStage: "Dating",
    },
  });

  function onSubmit(values: FormData) {
    onAnalyze(values);
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <FormField
          control={form.control}
          name="message"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-base font-semibold">The Message</FormLabel>
              <FormControl>
                <Textarea
                  placeholder="Paste a text message or describe a conversation..."
                  className="min-h-[140px] resize-y rounded-lg text-base"
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="relationshipStage"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-base font-semibold">Relationship Stage</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger className="rounded-lg text-base">
                    <SelectValue placeholder="Select the stage of your relationship" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="Just Met">Just Met</SelectItem>
                  <SelectItem value="Dating">Dating</SelectItem>
                  <SelectItem value="Serious">Serious</SelectItem>
                  <SelectItem value="Complicated">It's Complicated</SelectItem>
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" disabled={isAnalyzing} className="w-full font-bold text-lg" size="lg">
          {isAnalyzing ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Analyzing...
            </>
          ) : (
            "Decode Message"
          )}
        </Button>
      </form>
    </Form>
  );
}
