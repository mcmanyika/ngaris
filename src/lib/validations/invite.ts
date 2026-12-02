import { z } from "zod";

export const inviteRoles = ["client", "contractor"] as const;
export type InviteRole = (typeof inviteRoles)[number];

export const inviteRoleLabels: Record<InviteRole, string> = {
  client: "Client",
  contractor: "Contractor",
};

export const platformInviteSchema = z.object({
  email: z.string().trim().email("Enter a valid email.").max(254),
  fullName: z.string().trim().min(2, "Enter a name.").max(120),
  role: z.enum(inviteRoles),
});

export type PlatformInviteInput = z.infer<typeof platformInviteSchema>;
