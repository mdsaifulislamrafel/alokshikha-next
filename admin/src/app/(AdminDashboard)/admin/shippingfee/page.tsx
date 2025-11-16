"use client"

import { useForm } from 'react-hook-form';
import { useEffect } from 'react';
import { Loader2, Save } from 'lucide-react';
import toast from 'react-hot-toast';
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle 
} from '../../../../components/ui/card';
import { Label } from '../../../../components/ui/label';
import { Input } from '../../../../components/ui/input';
import { Button } from '../../../../components/ui/button';
import { useGetShippingFeesQuery, useUpdateShippingFeesMutation } from '@/redux/features/admin/adminApi';


// Define types based on API response structure
type ShippingFeeResponse = {
  data: {
    shippingFee: number;
    shippingFeeOutside: number;
    shippingFeeInternational: number;
  };
};

type ShippingFeeFormData = {
  shippingFee: number;
  shippingFeeOutside: number;
  shippingFeeInternational: number;
};

const ShippingFee = () => {
  const { data, isLoading } = useGetShippingFeesQuery();
  const [updateShippingFees, { isLoading: isUpdating }] = useUpdateShippingFeesMutation();
  
  const { 
    register, 
    handleSubmit, 
    reset,
    formState: { isDirty }
  } = useForm<ShippingFeeFormData>({
    defaultValues: {
      shippingFee: 0,
      shippingFeeOutside: 0,
      shippingFeeInternational: 0
    }
  });

  // Properly handle API response structure
  useEffect(() => {
    if (data) {
      const apiData = (data as ShippingFeeResponse).data;
      reset({
        shippingFee: apiData?.shippingFee || 0,
        shippingFeeOutside: apiData?.shippingFeeOutside || 0,
        shippingFeeInternational: apiData?.shippingFeeInternational || 0
      });
    }
  }, [data, reset]);

  const onSubmit = async (formData: ShippingFeeFormData) => {
    try {
      await updateShippingFees(formData).unwrap();
      toast.success("Shipping fees updated successfully");
    } catch (error) {
      console.error(error);
      toast.error("Failed to update shipping fees");
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <Card className="max-w-md mx-auto">
      <CardHeader>
        <CardTitle>Shipping Fee Management</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="shippingFee">Shipping Fee (Dhaka)</Label>
              <Input
                id="shippingFee"
                type="number"
                min="0"
                {...register('shippingFee', {
                  valueAsNumber: true,
                  required: "Shipping fee is required",
                  min: { value: 0, message: "Must be positive" }
                })}
              />
            </div>
            
            <div className="grid gap-2">
              <Label htmlFor="shippingFeeOutside">Shipping Fee (Outside Dhaka)</Label>
              <Input
                id="shippingFeeOutside"
                type="number"
                min="0"
                {...register('shippingFeeOutside', {
                  valueAsNumber: true,
                  required: "Shipping fee is required",
                  min: { value: 0, message: "Must be positive" }
                })}
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="shippingFeeOutside">Shipping Fee (International)</Label>
              <Input
                id="shippingFeeOutside"
                type="number"
                min="0"
                {...register('shippingFeeInternational', {
                  valueAsNumber: true,
                  required: "Shipping fee international is required",
                  min: { value: 0, message: "Must be positive" }
                })}
              />
            </div>
            
            <Button
              type="submit"
              className="w-full"
              disabled={isUpdating}
            >
            {isUpdating ? "Saving...": "Update Shipping Fee"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
};

export default ShippingFee;