import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "../ui/dialog";
import { Button } from "../ui/button";


interface DeleteProps {
    open: boolean;
    close: () => void;
    onDelete: () => void;
    isLoading: boolean;
}

const ConfirmDeleteModal = ({open, close, onDelete, isLoading}: DeleteProps) => {

    
  return (
    <>
           <Dialog open={open} onOpenChange={close}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Confirm Delete</DialogTitle>
        </DialogHeader>
        <div className="py-4">
          <p>Are you sure you want to delete?</p>
        </div>
        <DialogFooter className="flex justify-end gap-2">
          <Button onClick={close} variant="outline" disabled={isLoading}>
            Cancel
          </Button>
          <Button 
            onClick={onDelete} 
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

export default ConfirmDeleteModal;