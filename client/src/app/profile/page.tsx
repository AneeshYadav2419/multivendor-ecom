"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useForm, Control } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { motion } from "framer-motion";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  CheckCircle2,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";

import { StorefrontShell } from "@/components/layout/storefront-shell";
import { useAuthStore } from "@/store/useAuthStore";
import { useHasMounted } from "@/hooks/use-has-mounted";
import {
  getProfile,
  updateProfile,
  changePassword,
  UserProfile,
} from "@/lib/api/user.api";
import { getApiErrorMessage } from "@/lib/api/get-api-error";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { EmptyState } from "@/components/ui/empty-state";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";

const profileSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters").max(50),
  email: z.string().email("Please enter a valid email"),
});

const passwordSchema = z
  .object({
    currentPassword: z.string().min(1, "Current password is required"),
    newPassword: z.string().min(8, "Must be at least 8 characters"),
    confirmPassword: z.string().min(1, "Please confirm your password"),
  })
  .refine((d) => d.newPassword === d.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

type ProfileValues = z.infer<typeof profileSchema>;
type PasswordValues = z.infer<typeof passwordSchema>;

const ProfilePage: React.FC = () => {
  const mounted = useHasMounted();
  const queryClient = useQueryClient();
  const { user, accessToken, setUser } = useAuthStore();
  const isLoggedIn = mounted && Boolean(user && accessToken);

  const {
    data: profile = null,
    isLoading: isLoadingProfile,
  } = useQuery({
    queryKey: ["user-profile"],
    queryFn: getProfile,
    enabled: isLoggedIn,
  });

  if (!mounted || (isLoggedIn && isLoadingProfile)) {
    return (
      <StorefrontShell>
        <div className="mx-auto max-w-2xl space-y-5 px-4 py-12">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-36 animate-pulse rounded-2xl bg-slate-800/50" />
          ))}
        </div>
      </StorefrontShell>
    );
  }

  if (!isLoggedIn) {
    return (
      <StorefrontShell>
        <main className="mx-auto flex min-h-[70vh] max-w-lg items-center justify-center px-4 py-16">
          <EmptyState
            className="w-full"
            icon={<User className="h-7 w-7" aria-hidden="true" />}
            title="Sign in to manage your profile"
            description="Access your account details and password security settings."
            action={
              <Button asChild className="rounded-full bg-white px-7 text-slate-950 hover:bg-slate-200">
                <Link href="/login?redirect=/profile">Sign in</Link>
              </Button>
            }
          />
        </main>
      </StorefrontShell>
    );
  }

  const initial = profile?.name?.trim()?.charAt(0)?.toUpperCase() || "U";

  return (
    <StorefrontShell>
      <main className="mx-auto max-w-2xl px-4 py-10 sm:px-6 lg:px-8">
        <Breadcrumbs
          items={[{ label: "Home", href: "/" }, { label: "Profile" }]}
          className="mb-6"
        />

        <div className="mb-8">
          <div className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-indigo-500/20 bg-indigo-500/10 px-3 py-1 text-xs font-medium text-indigo-300">
            <Sparkles className="h-3 w-3" aria-hidden="true" />
            Account settings
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            My Profile
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            Manage your personal information and security settings.
          </p>
        </div>

        <div className="mb-6 flex items-center gap-3.5">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-fuchsia-500 text-xl font-bold text-white shadow-lg shadow-indigo-500/20">
            {initial}
          </div>
          <div>
            <p className="font-semibold text-white">{profile?.name ?? user?.name}</p>
            <span className="mt-1 inline-flex items-center gap-1 rounded-full border border-indigo-500/20 bg-indigo-500/10 px-2.5 py-0.5 text-xs font-medium text-indigo-300">
              <ShieldCheck className="h-3 w-3" aria-hidden="true" />
              {profile?.role ?? user?.role}
            </span>
          </div>
        </div>

        <div className="space-y-6">
          <ProfileForm
            profile={profile}
            onSuccess={(updated) => {
              queryClient.setQueryData(["user-profile"], updated);
              if (user) {
                setUser({ ...user, name: updated.name, email: updated.email });
              }
            }}
          />
          <PasswordForm />
        </div>
      </main>
    </StorefrontShell>
  );
};

const ProfileForm: React.FC<{
  profile: UserProfile | null;
  onSuccess: (updated: UserProfile) => void;
}> = ({ profile, onSuccess }) => {
  const [isSaving, setIsSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const form = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: profile?.name ?? "",
      email: profile?.email ?? "",
    },
  });

  useEffect(() => {
    if (profile) {
      form.reset({ name: profile.name, email: profile.email });
    }
  }, [profile, form]);

  const onSubmit = async (values: ProfileValues) => {
    setIsSaving(true);
    setSaved(false);
    try {
      const updated = await updateProfile(values);
      onSuccess(updated);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
      toast.success("Profile updated successfully");
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, "Update failed. Please try again."));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <SectionCard title="Personal information" icon={<User className="h-4 w-4" />}>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-slate-300">Full name</FormLabel>
                <div className="relative">
                  <User
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500"
                    aria-hidden="true"
                  />
                  <FormControl>
                    <Input
                      {...field}
                      placeholder="John Doe"
                      className="h-11 rounded-lg border-slate-800 bg-slate-950/50 pl-10 text-white"
                    />
                  </FormControl>
                </div>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-slate-300">Email address</FormLabel>
                <div className="relative">
                  <Mail
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500"
                    aria-hidden="true"
                  />
                  <FormControl>
                    <Input
                      {...field}
                      type="email"
                      placeholder="you@example.com"
                      className="h-11 rounded-lg border-slate-800 bg-slate-950/50 pl-10 text-white"
                    />
                  </FormControl>
                </div>
                <FormMessage />
              </FormItem>
            )}
          />

          <Button
            type="submit"
            isLoading={isSaving}
            loadingText="Saving…"
            className="h-11 rounded-lg bg-indigo-600 px-6 font-semibold text-white hover:bg-indigo-500"
          >
            {saved ? (
              <>
                <CheckCircle2 className="mr-2 h-4 w-4 text-emerald-300" aria-hidden="true" />
                Saved!
              </>
            ) : (
              "Save changes"
            )}
          </Button>
        </form>
      </Form>
    </SectionCard>
  );
};

const PasswordForm: React.FC = () => {
  const [isSaving, setIsSaving] = useState(false);
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const form = useForm<PasswordValues>({
    resolver: zodResolver(passwordSchema),
    defaultValues: { currentPassword: "", newPassword: "", confirmPassword: "" },
  });

  const onSubmit = async (values: PasswordValues) => {
    setIsSaving(true);
    try {
      await changePassword({
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      });
      toast.success("Password changed successfully");
      form.reset();
    } catch (err: unknown) {
      toast.error(getApiErrorMessage(err, "Couldn't change password."));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <SectionCard title="Change password" icon={<Lock className="h-4 w-4" />}>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <PasswordField
            control={form.control}
            name="currentPassword"
            label="Current password"
            show={showCurrent}
            onToggle={() => setShowCurrent((v) => !v)}
          />
          <PasswordField
            control={form.control}
            name="newPassword"
            label="New password"
            show={showNew}
            onToggle={() => setShowNew((v) => !v)}
          />
          <PasswordField
            control={form.control}
            name="confirmPassword"
            label="Confirm new password"
            show={showConfirm}
            onToggle={() => setShowConfirm((v) => !v)}
          />

          <Button
            type="submit"
            isLoading={isSaving}
            loadingText="Updating…"
            className="h-11 rounded-lg bg-indigo-600 px-6 font-semibold text-white hover:bg-indigo-500"
          >
            Change password
          </Button>
        </form>
      </Form>
    </SectionCard>
  );
};

const PasswordField: React.FC<{
  control: Control<PasswordValues>;
  name: "currentPassword" | "newPassword" | "confirmPassword";
  label: string;
  show: boolean;
  onToggle: () => void;
}> = ({ control, name, label, show, onToggle }) => (
  <FormField
    control={control}
    name={name}
    render={({ field }) => (
      <FormItem>
        <FormLabel className="text-slate-300">{label}</FormLabel>
        <div className="relative">
          <Lock
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500"
            aria-hidden="true"
          />
          <FormControl>
            <Input
              {...field}
              type={show ? "text" : "password"}
              placeholder="••••••••"
              className="h-11 rounded-lg border-slate-800 bg-slate-950/50 pl-10 pr-10 text-white"
            />
          </FormControl>
          <button
            type="button"
            aria-label={show ? `Hide ${label}` : `Show ${label}`}
            onClick={onToggle}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 transition-colors hover:text-slate-300"
          >
            {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
        <FormMessage />
      </FormItem>
    )}
  />
);

const SectionCard: React.FC<{
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}> = ({ title, icon, children }) => (
  <motion.div
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    className="rounded-2xl border border-white/10 bg-slate-900/55 p-6 backdrop-blur-xl"
  >
    <div className="mb-5 flex items-center gap-2.5">
      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-500/10 text-indigo-400">
        {icon}
      </div>
      <h2 className="text-base font-semibold text-white">{title}</h2>
    </div>
    {children}
  </motion.div>
);

export default ProfilePage;
