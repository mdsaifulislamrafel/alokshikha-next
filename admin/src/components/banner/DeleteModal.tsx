import toast from "react-hot-toast";
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { useDeleteBannerMutation } from "@/redux/features/banner/bannerApi";

interface BannerDeleteProps {
    bannerId: string;
    open: boolean;
    close: () => void;
}

const DeleteModal = ({bannerId, open, close}: BannerDeleteProps) => {

    const [deleteBanner, {isLoading}] = useDeleteBannerMutation();

     const handleDeleteBanner = async () => {
    try {
      await deleteBanner(bannerId).unwrap();
      toast.success("Banner deleted successfully");
      close();
    } catch (error) {
      console.error(error);
      toast.error("Failed to delete Banner");
    }
  };
    
  return (
    <>
           <Dialog open={open} onOpenChange={close}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Confirm Delete</DialogTitle>
        </DialogHeader>
        <div className="py-4">
          <p>Are you sure you want to delete this user?</p>
        </div>
        <DialogFooter className="flex justify-end gap-2">
          <Button onClick={close} variant="outline" disabled={isLoading}>
            Cancel
          </Button>
          <Button 
            onClick={handleDeleteBanner} 
            disabled={isLoading}
            className="bg-red-600 hover:bg-red-700"
          >
            {isLoading ? "Deleting..." : "Delete"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
    
    </>
  )
}

export default DeleteModal