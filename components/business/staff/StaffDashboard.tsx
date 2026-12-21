"use client";

import React, { useState } from "react";
import { toast } from "@/lib/toast";
import InviteStaffForm from "./InviteStaffForm";
import StaffMemberRow from "./StaffMemberRow";
import StaffScheduleEditor from "./StaffScheduleEditor";

// Clean modular sub-module component mappings
import { DashboardHeaderCard } from "./components/DashboardHeaderCard";
import { EmptyStaffState } from "./components/EmptyStaffState";
import { Business, StaffMember } from "./types";

interface StaffDashboardProps {
  business: Business;
  businessId: string;
  businessSlug: string;
}

export default function StaffDashboard({
  business,
  businessId,
  businessSlug,
}: StaffDashboardProps): React.JSX.Element {
  const [staff, setStaff] = useState<StaffMember[]>(business.staff);
  const [showAddForm, setShowAddForm] = useState<boolean>(false);
  const [addingStaff, setAddingStaff] = useState<boolean>(false);
  const [selectedStaffForSchedule, setSelectedStaffForSchedule] =
    useState<StaffMember | null>(null);

  const handleInviteStaff = async (
    name: string,
    email: string,
    role: string,
    locationId: string | null,
  ): Promise<void> => {
    setAddingStaff(true);
    try {
      const res = await fetch(`/api/businesses/${businessId}/staff`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email: email.toLowerCase().trim(),
          role,
          locationId,
          businessId: businessId,
        }),
      });

      const data = (await res.json()) as { staff: StaffMember; error?: string };
      if (!res.ok) throw new Error(data.error || "Failed to add staff");

      setStaff((prev) => [
        { ...data.staff, schedules: [], user: null },
        ...prev,
      ]);
      setShowAddForm(false);
      toast.success(`Invitation sent to ${email.toLowerCase()}`);
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "We could not send the invitation.";
      toast.error(msg);
    } finally {
      setAddingStaff(false);
    }
  };

  const handleToggleActive = async (
    staffId: string,
    current: boolean,
  ): Promise<void> => {
    try {
      const res = await fetch(
        `/api/businesses/${businessId}/staff/${staffId}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ isActive: !current }),
        },
      );
      if (!res.ok) throw new Error("Failed validation schema update");

      setStaff((prev) =>
        prev.map((m) => (m.id === staffId ? { ...m, isActive: !current } : m)),
      );
      toast.success(`Team member ${!current ? "is now active" : "is now off"}`);
    } catch {
      toast.error("We could not update this team member");
    }
  };

  const handleUpdateName = async (
    staffId: string,
    newName: string,
  ): Promise<void> => {
    try {
      const res = await fetch(
        `/api/businesses/${businessId}/staff/${staffId}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name: newName }),
        },
      );
      if (!res.ok) throw new Error("Failed name adjustment update transaction");

      setStaff((prev) =>
        prev.map((m) => (m.id === staffId ? { ...m, name: newName } : m)),
      );
      toast.success("Name updated");
    } catch {
      toast.error("We could not update the name");
    }
  };

  const handleDeleteStaff = async (staffId: string): Promise<void> => {
    if (!confirm("Remove this team member?")) return;
    try {
      const res = await fetch(
        `/api/businesses/${businessId}/staff/${staffId}`,
        { method: "DELETE" },
      );
      if (!res.ok) throw new Error("Deletion failed");

      setStaff((prev) => prev.filter((m) => m.id !== staffId));
      toast.success("Team member removed");
    } catch {
      toast.error("We could not remove this team member");
    }
  };

  return (
    /* Safe spacing to accommodate the unified 16-unit top floating header onmobile & medium viewports */
    <div className="block w-full max-w-7xl space-y-5 pb-10">
      <DashboardHeaderCard
        staffList={staff}
        showAddForm={showAddForm}
        onToggleAddForm={() => setShowAddForm(!showAddForm)}
      />

      {showAddForm && (
        <InviteStaffForm
          addingStaff={addingStaff}
          onInvite={handleInviteStaff}
          onCancel={() => setShowAddForm(false)}
          locations={business.locations}
        />
      )}

      {staff.length === 0 ? (
        <EmptyStaffState />
      ) : (
        <div className="block w-full space-y-3">
          {staff.map((member) => (
            <StaffMemberRow
              key={member.id}
              member={member}
              onToggleActive={handleToggleActive}
              onUpdateName={handleUpdateName}
              onDelete={handleDeleteStaff}
              onManageSchedule={setSelectedStaffForSchedule}
            />
          ))}
        </div>
      )}

      {selectedStaffForSchedule && (
        <StaffScheduleEditor
          staff={selectedStaffForSchedule}
          businessId={businessId}
          businessSlug={businessSlug}
          onClose={() => setSelectedStaffForSchedule(null)}
          onUpdate={(updatedSchedules) => {
            setStaff((prev) =>
              prev.map((m) =>
                m.id === selectedStaffForSchedule.id
                  ? { ...m, schedules: updatedSchedules }
                  : m,
              ),
            );
          }}
        />
      )}
    </div>
  );
}
