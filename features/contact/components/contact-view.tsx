"use client";

import { PageContainer } from "@/components/shared/page-container";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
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
import { apiRequest, jsonRequest } from "@/lib/api-client";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { Loader2, Send } from "lucide-react";
import { type Control, useForm } from "react-hook-form";
import { toast } from "sonner";
import { type ContactInput, contactSchema } from "../schema";

export function ContactView() {
  const form = useForm<ContactInput>({
    resolver: zodResolver(contactSchema),
    defaultValues: { name: "", email: "", subject: "", message: "" },
  });

  const { isPending, mutate } = useMutation({
    mutationFn: (data: ContactInput) =>
      apiRequest(
        "/api/send",
        jsonRequest("POST", data),
        "Failed to send message",
      ),
    onSuccess: () => {
      toast.success("Message sent successfully");
      form.reset();
    },
    onError: (error) => toast.error(`Failed to send message: ${error.message}`),
  });

  return (
    <PageContainer size="2xl" className="space-y-12">
      <PageHeader
        title="Contact"
        description="Have a question or want to work together? Send me a message and I'll get back to you as soon as possible."
      />

      <Form {...form}>
        <form
          onSubmit={form.handleSubmit((data) => mutate(data))}
          className="space-y-6"
        >
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <ContactField
              control={form.control}
              name="name"
              label="Name"
              placeholder="Enter your name"
            />
            <ContactField
              control={form.control}
              name="email"
              label="Email"
              placeholder="Enter your email"
              type="email"
            />
          </div>
          <ContactField
            control={form.control}
            name="subject"
            label="Subject"
            placeholder="What is this about?"
          />
          <ContactField
            control={form.control}
            name="message"
            label="Message"
            placeholder="Your message here..."
            multiline
          />

          <Button type="submit" className="w-full" disabled={isPending}>
            {isPending ? (
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            ) : (
              <Send className="size-4" aria-hidden="true" />
            )}
            {isPending ? "Sending..." : "Send Message"}
          </Button>
        </form>
      </Form>
    </PageContainer>
  );
}

function ContactField({
  control,
  name,
  label,
  placeholder,
  type = "text",
  multiline = false,
}: {
  control: Control<ContactInput>;
  name: keyof ContactInput;
  label: string;
  placeholder: string;
  type?: string;
  multiline?: boolean;
}) {
  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <FormLabel>{label}</FormLabel>
          <FormControl>
            {multiline ? (
              <Textarea
                placeholder={placeholder}
                className="min-h-30 resize-y"
                {...field}
              />
            ) : (
              <Input type={type} placeholder={placeholder} {...field} />
            )}
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  );
}
