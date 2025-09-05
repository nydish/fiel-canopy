
"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import { Mic, Sparkles, Waves } from "lucide-react";
import { cn } from "@/lib/utils";

const formSchema = z.object({
  message: z.string().min(5, {
    message: "Message must be at least 5 characters.",
  }).max(500, {
    message: "Message cannot be longer than 500 characters."
  }),
  relationshipStage: z.enum(['Just Met', 'Dating', 'Serious', 'Complicated']).default('Dating'),
});

export type FormData = z.infer<typeof formSchema>;

interface DecoderFormProps {
  onAnalyze: (data: FormData) => void;
  isAnalyzing: boolean;
}

export function DecoderForm({ onAnalyze, isAnalyzing }: DecoderFormProps) {
  const [isRecording, setIsRecording] = useState(false);

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      message: "",
      relationshipStage: "Dating",
    },
  });

  const handleMicClick = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert("Speech recognition is not supported in your browser.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = 'en-US';

    recognition.onstart = () => {
      setIsRecording(true);
      form.setValue("message", "Listening...");
    };

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      form.setValue("message", transcript);
    };

    recognition.onerror = (event) => {
      console.error("Speech recognition error:", event.error);
      form.setValue("message", "");
    };
    
    recognition.onend = () => {
      setIsRecording(false);
       if (form.getValues("message") === "Listening...") {
        form.setValue("message", "");
      }
    };

    recognition.start();
  };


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
                    className="bg-card border-0 resize-none min-h-[60px] pr-12 focus-visible:ring-0 focus-visible:ring-offset-0"
                    {...field}
                    disabled={isRecording}
                  />
                  <button
                    type="button"
                    onClick={handleMicClick}
                    disabled={isRecording}
                    className="absolute top-1/2 right-3 -translate-y-1/2 p-1 rounded-full text-muted-foreground hover:bg-secondary disabled:opacity-50"
                  >
                    {isRecording ? (
                       <Waves className="h-5 w-5 text-primary animate-pulse" />
                    ) : (
                       <Mic className="h-5 w-5" />
                    )}
                    <span className="sr-only">Record message</span>
                  </button>
                </div>
              </FormControl>
               <FormMessage />
            </FormItem>
          )}
        />
        <Button 
          type="submit" 
          disabled={isAnalyzing || isRecording} 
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
