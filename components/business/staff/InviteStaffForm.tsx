"use client";

import { MULTI_LOCATION_ENABLED } from "@/lib/launch-config";

import { useState } from "react";
import {
  MailIcon,
  BriefcaseIcon,
  Loader2Icon,
  MapPinIcon,
  UserRound,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { Location } from "./types";

interface InviteStaffFormProps {
  addingStaff: boolean;
  onInvite: (
    name: string,
    email: string,
    role: string,
    locationId: string | null,
  ) => Promise<void>;
  onCancel: () => void;
  locations: Location[];
}

export default function InviteStaffForm({
  addingStaff,
  onInvite,
  onCancel,
  locations,
}: InviteStaffFormProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("Specialist");

  // Only meaningful once a business has 2+ locations. Below that, every
  // invite is implicitly scoped to the single location (or business-wide,
  // functionally identical when there's nowhere else to be scoped to) and
  // there's nothing for the owner to choose.
  const showLocationPicker = MULTI_LOCATION_ENABLED && locations.length > 1;
  const primaryLocationId = MULTI_LOCATION_ENABLED
    ? (locations.find((l) => l.isPrimary)?.id ?? locations[0]?.id ?? null)
    : null;
  const [locationId, setLocationId] = useState<string>(primaryLocationId ?? "");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // "" (the "All locations" option) means business-wide access -> null.
    onInvite(name, email, role, locationId === "" ? null : locationId);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="fp-pop bg-card border border-border rounded-3xl p-5 space-y-5 shadow-sm sm:p-6"
    >
      <h3 className="font-extrabold text-foreground text-lg">
        Invite a team member
      </h3>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-semibold text-foreground flex items-center gap-1.5">
            <UserRound size={14} className="text-primary" /> Full name
          </label>
          <Input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Example: Samuel Okafor"
            className="rounded-2xl h-12 bg-background text-base sm:text-sm"
            disabled={addingStaff}
            required
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-semibold text-foreground flex items-center gap-1.5">
            <MailIcon size={14} className="text-primary" /> Email address
          </label>
          <Input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="samuel@gmail.com"
            className="rounded-2xl h-12 bg-background text-base sm:text-sm"
            disabled={addingStaff}
            required
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-semibold text-foreground flex items-center gap-1.5">
            <BriefcaseIcon size={14} className="text-primary" /> What they do
          </label>
          <select
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className="border border-border rounded-2xl px-4 h-12 bg-background outline-none text-base sm:text-sm font-semibold text-foreground w-full cursor-pointer focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/20 transition-all"
            disabled={addingStaff}
          >
            <option value="Barber"> Barber</option>
            <option value="Hair Stylist"> Hair Stylist</option>
            <option value="Nail Technician"> Nail Technician</option>
            <option value="Therapist"> Massage therapist</option>
            <option value="Specialist"> General staff</option>
          </select>
        </div>

        {showLocationPicker && (
          <div className="flex flex-col gap-1.5 md:col-span-3">
            <label className="text-sm font-semibold text-foreground flex items-center gap-1.5">
              <MapPinIcon size={14} className="text-primary" /> Location
            </label>
            <select
              value={locationId}
              onChange={(e) => setLocationId(e.target.value)}
              className="border border-border rounded-2xl px-4 h-12 bg-background outline-none text-base sm:text-sm font-semibold text-foreground w-full cursor-pointer focus:border-primary focus-visible:ring-2 focus-visible:ring-primary/20 transition-all"
              disabled={addingStaff}
            >
              <option value="">All locations</option>
              {locations.map((loc) => (
                <option key={loc.id} value={loc.id}>
                  {loc.name}
                  {loc.isPrimary ? " (Primary)" : ""}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      <div className="flex justify-end gap-2.5 border-t border-border pt-4">
        <Button
          type="button"
          onClick={onCancel}
          variant="outline"
          className="rounded-full h-11 px-5 text-sm font-bold cursor-pointer"
          disabled={addingStaff}
        >
          Cancel
        </Button>
        <Button
          type="submit"
          disabled={addingStaff}
          className="fp-press rounded-full font-bold px-6 h-11 text-sm cursor-pointer shadow-sm"
        >
          {addingStaff ? (
            <>
              <Loader2Icon className="animate-spin w-3.5 h-3.5 mr-2" />
              Sending...
            </>
          ) : (
            "Send Invitation"
          )}
        </Button>
      </div>
    </form>
  );
}
