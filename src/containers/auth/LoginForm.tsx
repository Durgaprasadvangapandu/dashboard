"use client";

import { useRouter } from "next/navigation";
import { useMutation } from "@tanstack/react-query";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { Loader2 } from "lucide-react";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import Typography from "@/components/ui/typography";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/components/ui/use-toast";
import FormTemplate from "./FormTemplate";
import { loginFields } from "./fields";
import { loginFormSchema } from "./schemas";
import loginImg from "public/assets/login.jpg";
import { useApi } from "@/context/ContextApi";

type FormData = z.infer<typeof loginFormSchema>;

export default function LoginForm() {
  const { toast } = useToast();
  const router = useRouter();
  const { loginUser } = useApi();

  const form = useForm<FormData>({
    resolver: zodResolver(loginFormSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const { mutate, isPending } = useMutation({
    mutationFn: async (formData: FormData) => {
      const result = await loginUser(formData);
      if (!result.success) {
        throw new Error(result.error);
      }
      return result.data;
    },
    onSuccess: (data) => {
      // Store token and user in localStorage
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));

      toast({
        title: "Login Success",
        description: "Redirecting...",
        variant: "success",
      });

      form.reset();

      // Redirect based on user role
      if (data.user.role === "admin") {
        router.push("/");
      } else {
        // Add any non-admin specific routing logic here
        router.push("/dashboard");
      }
    },
    onError: (error) => {
      toast({
        title: "Login Failed",
        description: error.message || "Something went wrong",
        variant: "destructive",
      });
      console.error(error);
    },
  });

  const onSubmit = (formData: FormData) => {
    mutate(formData);
  };

  return (
    <FormTemplate image={loginImg}>
      <div className="w-full">
        <Typography variant="h2" className="mb-8">
          Login
        </Typography>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            {loginFields.map((formField) => (
              <FormField
                key={`form-field-${formField.name}`}
                control={form.control}
                name={formField.name}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{formField.label}</FormLabel>
                    <FormControl>
                      <Input
                        type={formField.inputType}
                        placeholder={formField.placeholder}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            ))}

            <Button
              aria-disabled={isPending}
              type="submit"
              className="w-full"
              size="lg"
            >
              {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Login
            </Button>
          </form>
        </Form>

        <Separator className="my-12" />

        <div className="flex flex-wrap justify-center gap-4 w-full">
          <Typography
            variant="a"
            href="/forgot-password"
            className="md:!text-sm"
          >
            Forgot password?
          </Typography>
        </div>
      </div>
    </FormTemplate>
  );
}
