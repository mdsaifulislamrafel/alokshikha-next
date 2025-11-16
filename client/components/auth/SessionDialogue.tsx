"use client";

import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useState } from "react";

export default function SessionLimitDialog({userId}: {userId: string}) {
  const [open, setOpen] = useState(true);

  const handleLogoutOtherDevices = async () => {
    try {
      await 

      console.log("Logging out from other devices...");
      setOpen(false);
    } catch (error) {
      console.error("Error logging out from other devices:", error);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="sm:max-w-md rounded-2xl shadow-lg">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold text-red-600">
            Session Limit Reached
          </DialogTitle>
          <DialogDescription className="text-base text-gray-600">
            You are already logged in on another device or browser. For security reasons, we only allow one active session at a time.
          </DialogDescription>
        </DialogHeader>

        <div className="mt-4 text-gray-700">
          Please log out from your other device or click the button below to log out from all devices and continue with this session.
        </div>

        <DialogFooter className="mt-6">
          <Button
            onClick={handleLogoutOtherDevices}
            className="bg-red-600 hover:bg-red-700 text-white rounded-xl px-4 py-2"
          >
            Logout from other devices
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
