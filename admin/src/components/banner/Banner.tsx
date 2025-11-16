"use client"

import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import BannerForm from "./BannerForm";
import {
  useGetBannerQuery,
} from "@/redux/features/banner/bannerApi";
import DeleteModal from "./DeleteModal";
import { ICategory } from "@/redux/features/category/category.types";

export default function Banner({categories}: {categories: ICategory[] | undefined}) {
  const [showForm, setShowForm] = useState(false);
  const [isOpen, setIsOpen] = useState(false)
  const { data: getBannerResponse } = useGetBannerQuery();
  const bannerData = getBannerResponse?.data || [];
  const [bannerId, setBannerId] = useState("");

  const deleteBanner = (id: string) => {
    setBannerId(id);
    setIsOpen(true);
  }

  if (showForm) {
    return <BannerForm categories={categories} onCancel={() => setShowForm(false)} />;
  }

 

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-bold">Banners</h2>
        <Button onClick={() => setShowForm(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Add Banner
        </Button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {bannerData.map((banner) => (
          <div key={banner._id} className="relative group">
            <img
              src={banner.bannerImage}
              alt="Banner"
              className="w-full h-40 object-cover rounded shadow"
            />
            <Button
              onClick={() => deleteBanner(banner._id)}
              className="absolute top-2 right-2 p-1 bg-red-600 text-white rounded-full transition-opacity"
            >
              <Trash2 size={16} />
            </Button>
          </div>
        ))}
      </div>

      {isOpen && <DeleteModal bannerId={bannerId} open={isOpen} close={() => setIsOpen(false)} />
  }
    </div>
  );
}
