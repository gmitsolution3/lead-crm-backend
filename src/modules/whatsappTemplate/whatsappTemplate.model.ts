import mongoose, { Schema } from "mongoose";

export interface IWhatsAppTemplate {
  name: string;
  content: string;
  createdBy?: {
    userId?: string;
    name?: string;
    email?: string;
  };
  createdAt?: Date;
  updatedAt?: Date;
}

const whatsappTemplateSchema = new Schema<IWhatsAppTemplate>(
  {
    name: { type: String, required: true, trim: true },
    content: { type: String, required: true, trim: true },
    createdBy: {
      userId: String,
      name: String,
      email: String,
    },
  },
  { timestamps: true },
);

export const WhatsAppTemplateModel = mongoose.model<IWhatsAppTemplate>(
  "WhatsAppTemplate",
  whatsappTemplateSchema,
);
