"use client";

import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion } from "framer-motion";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Mail, Lock, Eye, EyeOff, ArrowRight, Sparkles } from "lucide-react";

import { useLoginMutation } from "../hooks/use-auth-mutations";
import { loginSchema, LoginFormValues } from "../validations/auth-schemas";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export const LoginForm: React.FC = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get("redirect");
  const [showPassword, setShowPassword] = useState(false);

  const { mutate: login, isPending } = useLoginMutation({
    onSuccess: (user) => {
      if (redirectTo && redirectTo.startsWith("/") && user.role === "CUSTOMER") {
        router.push(redirectTo);
        return;
      }
      if (user.role === "ADMIN") {
        router.push("/admin/dashboard");
      } else if (user.role === "VENDOR") {
        router.push("/vendor/dashboard");
      } else {
        router.push("/products");
      }
    },
  });

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = (values: LoginFormValues) => {
    login(values);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="z-10 w-full max-w-md"
    >
      <div className="mb-8 flex flex-col items-center space-y-2 text-center">
        <Link
          href="/"
          className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-tr from-indigo-500 to-fuchsia-500 shadow-lg shadow-indigo-500/30 transition-transform hover:scale-105"
          aria-label="Return to AuraMarket home"
        >
          <Sparkles className="h-6 w-6 text-white" aria-hidden="true" />
        </Link>
        <h1 className="text-3xl font-extrabold tracking-tight text-white">
          AuraMarket
        </h1>
        <p className="text-sm font-medium text-indigo-200/70">
          Curated multivendor commerce
        </p>
      </div>

      <Card className="border-white/10 bg-slate-900/70 backdrop-blur-xl shadow-2xl">
        <CardHeader className="space-y-1.5 pb-6">
          <CardTitle className="text-2xl font-bold text-white">
            Welcome Back
          </CardTitle>
          <CardDescription className="text-slate-400">
            Enter your credentials to access your account
          </CardDescription>
        </CardHeader>

        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-slate-300">
                      Email Address
                    </FormLabel>
                    <div className="relative">
                      <Mail
                        className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500"
                        aria-hidden="true"
                      />
                      <FormControl>
                        <Input
                          placeholder="you@example.com"
                          type="email"
                          autoComplete="email"
                          className="h-11 rounded-lg border-slate-800 bg-slate-950/60 pl-10 text-white"
                          {...field}
                        />
                      </FormControl>
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-slate-300">Password</FormLabel>
                    <div className="relative">
                      <Lock
                        className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500"
                        aria-hidden="true"
                      />
                      <FormControl>
                        <Input
                          type={showPassword ? "text" : "password"}
                          placeholder="••••••••"
                          autoComplete="current-password"
                          className="h-11 rounded-lg border-slate-800 bg-slate-950/60 pl-10 pr-10 text-white"
                          {...field}
                        />
                      </FormControl>
                      <button
                        type="button"
                        aria-label={showPassword ? "Hide password" : "Show password"}
                        onClick={() => setShowPassword((prev) => !prev)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 transition-colors hover:text-slate-300"
                      >
                        {showPassword ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <Button
                type="submit"
                isLoading={isPending}
                loadingText="Signing in…"
                className="mt-4 h-11 w-full rounded-lg bg-gradient-to-r from-indigo-500 to-fuchsia-500 font-semibold text-white hover:from-indigo-600 hover:to-fuchsia-600"
              >
                <span>Sign In</span>
                <ArrowRight className="ml-1.5 h-4 w-4" aria-hidden="true" />
              </Button>
            </form>
          </Form>
        </CardContent>

        <CardFooter className="flex flex-col space-y-3 border-t border-white/10 py-5 text-center text-sm text-slate-400">
          <div>
            Don&apos;t have an account?{" "}
            <Link
              href="/register"
              className="font-semibold text-indigo-400 underline underline-offset-4 hover:text-indigo-300"
            >
              Create an account
            </Link>
          </div>
          <Link
            href="/products"
            className="text-xs text-slate-500 transition-colors hover:text-slate-300"
          >
            Continue browsing store
          </Link>
        </CardFooter>
      </Card>
    </motion.div>
  );
};

export default LoginForm;
