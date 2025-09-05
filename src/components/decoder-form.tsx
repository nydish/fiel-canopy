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
} from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import { Mic, Sparkles } from "lucide-react";

const formSchema = z.object({
  message: z.string().min(5, {
    message: "Message must be at least 5 characters.",
  }).max(500, {
    message: "Message cannot be longer than 500 characters."
  }),
  // Keeping this in the schema but hiding from the form as per the new UI
  relationshipStage: z.enum(['Just Met', 'Dating', 'Serious', 'Complicated']).default('Dating'),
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
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-3">
        <FormField
          control={form.control}
          name="message"
          render={({ field }) => (
            <FormItem>
              <FormControl>
                <div className="relative">
                  <Textarea
                    placeholder="She said 'I'm fine.'... what does it mean? Or, use the mic to record."
                    className="bg-card border-0 resize-none min-h-[60px] pr-10 focus-visible:ring-0 focus-visible:ring-offset-0"
                    {...field}
                  />
                  <div className="absolute top-1/2 right-3 -translate-y-1/2">
                    <Mic className="h-5 w-5 text-muted-foreground" />
                  </div>
                </div>
              </FormControl>
            </FormItem>
          )}
        />
        <Button 
          type="submit" 
          disabled={isAnalyzing} 
          className="w-full font-bold text-base bg-primary hover:bg-primary/90 text-primary-foreground" 
          size="lg"
        >
          {isAnalyzing ? "Analyzing..." : (
            <>
              <Sparkles className="mr-2 h-4 w-4" />
              What She Means
            </>
          )}
        </Button>
      </form>
    </Form>
  );
}
