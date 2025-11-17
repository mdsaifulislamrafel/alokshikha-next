"use client"

import { Plus, Trash2, Edit } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import BannerForm from "./BannerForm";
import {
  useGetBannerQuery,
} from "@/redux/features/banner/bannerApi";
import DeleteModal from "./DeleteModal";
import { ICategory } from "@/redux/features/category/category.types";
import { IBanner } from "@/redux/features/banner/bannerTypes";

export default function Banner({categories}: {categories: ICategory[] | undefined}) {
  const [showForm, setShowForm] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [isUpdateMode, setIsUpdateMode] = useState(false);
  const [currentBanner, setCurrentBanner] = useState<IBanner | null>(null);
  const { data: getBannerResponse } = useGetBannerQuery();
  const bannerData = getBannerResponse?.data || [];
  const [bannerId, setBannerId] = useState("");

  const deleteBanner = (id: string) => {
    setBannerId(id);
    setIsOpen(true);
  };

  const openAddForm = () => {
    setIsUpdateMode(false);
    setCurrentBanner(null);
    setShowForm(true);
  };

  const openUpdateForm = (banner: IBanner) => {
    setIsUpdateMode(true);
    setCurrentBanner(banner);
    setShowForm(true);
  };

  const handleCancelForm = () => {
    setShowForm(false);
    setIsUpdateMode(false);
    setCurrentBanner(null);
  };

  if (showForm) {
    return (
      <BannerForm 
        categories={categories} 
        onCancel={handleCancelForm}
        isUpdateMode={isUpdateMode}
        currentBanner={currentBanner}
      />
    );
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-bold">Banners</h2>
        <Button onClick={openAddForm}>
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
            <div className="absolute top-2 right-2 flex gap-2">
              <Button
                onClick={() => openUpdateForm(banner)}
                className="p-1 bg-blue-600 text-white rounded-full hover:bg-blue-700 transition-opacity"
                size="sm"
              >
                <Edit size={16} />
              </Button>
              <Button
                onClick={() => deleteBanner(banner._id)}
                className="p-1 bg-red-600 text-white rounded-full hover:bg-red-700 transition-opacity"
                size="sm"
              >
                <Trash2 size={16} />
              </Button>
            </div>
            {banner.bannerOffer !== "0" && (
              <div className="absolute bottom-2 left-2 bg-red-500 text-white px-2 py-1 rounded text-sm font-bold">
                {banner.bannerOffer}% OFF
              </div>
            )}
          </div>
        ))}
      </div>

      {isOpen && (
        <DeleteModal 
          bannerId={bannerId} 
          open={isOpen} 
          close={() => setIsOpen(false)} 
        />
      )}
    </div>
  );
}