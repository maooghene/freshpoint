"use client";

import * as React from "react";
import { useActionState } from "react";
import { useRouter } from "next/navigation";
import { createBusiness, type RegisterState } from "./actions";
import { Button } from "@/components/ui/button";
import { toast } from "@/lib/toast";
import { Loader2, RefreshCw, XCircle, Store } from "lucide-react";

import { BasicInfoFields } from "./BasicInfoFields";
import { ImageAndCategoryFields } from "./ImageAndCategoryFields";
import { FormContactFields } from "@/components/checkout/FormContactFields";
import { FormLocationCapacityFields } from "@/components/checkout/FormLocationCapacityFields";
import { FormDescriptionField } from "@/components/checkout/FormDescriptionField";
import { PendingApproval } from "./PendingApproval";

interface CategoryOption {
  label: string;
  value: string;
}

const initialState: RegisterState = { success: false, message: "" };

export function RegisterBusinessForm({
  categories,
}: {
  categories: CategoryOption[];
}): React.JSX.Element {
  const router = useRouter();
  const [state, formAction, isPending] = useActionState(
    createBusiness,
    initialState,
  );
  const [slugValue, setSlugValue] = React.useState<string>("");

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>): void => {
    const generatedStr = e.target.value
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-");
    setSlugValue(generatedStr);
  };

  const handleSlugChange = (e: React.ChangeEvent<HTMLInputElement>): void => {
    setSlugValue(e.target.value.toLowerCase().replace(/\s+/g, "-"));
  };

  const handleSubmitIntercept = (e: React.FormEvent<HTMLFormElement>): void => {
    const formData = new FormData(e.currentTarget);
    const imageFile = formData.get("image") as File | null;

    if (!imageFile || imageFile.size === 0) {
      e.preventDefault();
      toast.warning(
        "Please add a photo of your shop to continue.",
      );
    }
  };

  React.useEffect(() => {
    if (state.message && !state.isRejectedByFilter) {
      if (state.success && state.approved === false) {
        toast.info("We got your details. We will check your shop soon.");
      } else if (state.success && state.finalizedSlug) {
        toast.success("Your shop is ready!");
        router.push(`/business/${state.finalizedSlug}`);
      } else if (state.success) {
        // Defensive fallback: success but no slug returned — avoid building a broken URL
        toast.success("Your shop is ready! Taking you to your dashboard...");
        router.push("/workspace-selector");
      } else {
        toast.error(state.message);
      }
    }
  }, [state, router]);

  // Instant approval is off: show the waiting screen, not the dashboard.
  if (state.success && state.approved === false) {
    return <PendingApproval />;
  }

  if (!state.success && state.isRejectedByFilter) {
    return (
      <div className="fp-pop w-full max-w-xl bg-card border border-destructive/30 rounded-3xl p-6 sm:p-8 text-center shadow-xl">
        <div className="flex justify-center mb-5">
          <div className="flex items-center justify-center w-16 h-16 bg-destructive/10 rounded-full border border-destructive/20">
            <XCircle className="h-9 w-9 text-destructive" />
          </div>
        </div>
        <h1 className="text-xl font-black text-foreground tracking-tight">
          {"We could not create your shop"}
        </h1>
        <p className="mt-4 text-sm text-muted-foreground leading-relaxed bg-destructive/5 p-4 rounded-2xl border border-destructive/10 text-left whitespace-normal break-words">
          {state.message}
        </p>
        <p className="text-xs text-muted-foreground mt-4 leading-normal whitespace-normal break-words">
          {
            "If you think this is a mistake, change your shop name or description and try again."
          }
        </p>
        <div className="mt-6 pt-5 border-b border-border" />
        <Button
          onClick={() => window.location.reload()}
          className="w-full mt-4 font-bold bg-secondary hover:bg-secondary/80 text-foreground h-12 rounded-full flex items-center justify-center gap-2 cursor-pointer border border-border"
        >
          <RefreshCw className="h-4 w-4" />
          {"Try again"}
        </Button>
      </div>
    );
  }

  return (
    <div className="fp-pop w-full max-w-xl bg-card border border-border rounded-3xl p-5 sm:p-8 shadow-xl">
      <div className="mb-6 pb-5 border-b border-border">
        <div className="mb-3 flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <Store className="h-6 w-6" />
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">
          Open your{" "}
          <span className="bg-gradient-to-r from-primary to-emerald-500 bg-clip-text text-transparent">
            shop
          </span>
        </h1>
        <p className="text-sm text-muted-foreground mt-1.5 leading-relaxed">
          Tell us about your business. It takes about 2 minutes, and customers can start booking you right after.
        </p>
      </div>

      <form
        action={formAction}
        onSubmit={handleSubmitIntercept}
        className="space-y-5"
      >
        <BasicInfoFields
          isPending={isPending}
          state={state}
          slugValue={slugValue}
          onNameChange={handleNameChange}
          onSlugChange={handleSlugChange}
        />

        <ImageAndCategoryFields
          isPending={isPending}
          state={state}
          categories={categories}
        />
        <FormContactFields isPending={isPending} state={state} />
        <FormLocationCapacityFields isPending={isPending} state={state} />
        <FormDescriptionField isPending={isPending} />

        <Button
          type="submit"
          disabled={isPending}
          className="w-full font-bold bg-primary hover:bg-primary/90 text-primary-foreground fp-press h-12 shadow-md hover:shadow-lg transition-all rounded-full mt-2 text-base flex items-center justify-center gap-2 cursor-pointer"
        >
          {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
          {isPending ? "Setting up your shop..." : "Open my shop"}
        </Button>
      </form>
    </div>
  );
}
