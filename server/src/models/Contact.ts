import { Document, model, Schema } from "mongoose";


export interface IContact extends Document {
    name: string;
    phone: string;
    message: string;
    createdAt?: Date;
    updatedAt?: Date;
};

const contactSchema = new Schema<IContact>({
    name: {
        type: String,
        required: true,
        trim: true
    },
    phone: {
        type: String,
        required: true
    },
    message: {
        type: String,
        required: true
    }
}, {timestamps: true});

const ContactModel = model<IContact>("Contact", contactSchema);
export default ContactModel;