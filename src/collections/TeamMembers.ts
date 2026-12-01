import type { Access, CollectionConfig, FieldAccess } from "payload"

const isPayloadAdmin: Access = ({ req }) => req.user?.collection === "admins"
const isPayloadAdminField: FieldAccess = ({ req }) =>
  req.user?.collection === "admins"

export const TeamMembers: CollectionConfig = {
  slug: "team-members",
  admin: {
    useAsTitle: "name",
    defaultColumns: ["name", "role", "email", "available", "updatedAt"],
    group: "Team",
  },
  access: {
    // Availability is intentionally visible to everyone using this team dashboard.
    read: () => true,
    create: isPayloadAdmin,
    delete: isPayloadAdmin,
    // Field-level rules below limit public updates to the availability switch.
    update: () => true,
  },
  fields: [
    {
      name: "name",
      type: "text",
      required: true,
      access: {
        update: isPayloadAdminField,
      },
    },
    {
      name: "email",
      type: "email",
      required: true,
      unique: true,
      index: true,
      access: {
        update: isPayloadAdminField,
      },
    },
    {
      name: "role",
      type: "text",
      required: true,
      access: {
        update: isPayloadAdminField,
      },
    },
    {
      name: "available",
      type: "checkbox",
      defaultValue: true,
      required: true,
      admin: {
        position: "sidebar",
      },
    },
  ],
  timestamps: true,
  versions: false,
}
