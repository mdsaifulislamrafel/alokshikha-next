import { Schema, model, Document} from "mongoose"

export interface IShippingFee extends Document {
  shippingFee: number
  shippingFeeOutside: number
  shippingFeeInternational: number
}



const shippingFeeSchema = new Schema<IShippingFee>({
  shippingFee: {
    type: Number,
    required: true,
  },
  shippingFeeOutside: {
    type: Number,
    required: true,
  },
  shippingFeeInternational: {
    type: Number,
    required: true,
  }
})


const ShippingFeeModel = model<IShippingFee>("Shipping", shippingFeeSchema);


export default ShippingFeeModel
