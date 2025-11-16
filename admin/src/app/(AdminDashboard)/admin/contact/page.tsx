"use client";

import {
  useGetMessagesQuery,
  useDeleteMessageMutation,
} from "@/redux/features/contact/contactApi";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Loader2, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import { useState } from "react";
import ConfirmDeleteModal from "@/components/confirmDeleteModal/ConfirmDeleteModal";

export default function Contact() {
  const [contactId, setContactId] = useState("");
  const [open, setOpen] = useState(false);

  const { data: messagesRes, isLoading, isFetching } = useGetMessagesQuery();
  const [deleteMessage, { isLoading: deleting }] = useDeleteMessageMutation();

  const messages = messagesRes?.data || [];
  
  const handleDelete = (id: string) => {
    setContactId(id);
    setOpen(true);
  };

  const onDelete = async () => {
    try {
      await deleteMessage(contactId).unwrap();
      toast.success("Message deleted successfully");
      setOpen(false);
    } catch (error: any) {
      console.log(error.data);
      toast.error(error?.data?.data?.message || "Failed to delete message");
    }
  };

  return (
    <div className="min-h-screen bg-[#f9fafc] px-4 py-10">
      <div className="max-w-5xl mx-auto">
        <h2 className="text-2xl font-bold mb-6 text-gray-800">
          📩 All Messages
        </h2>

        {/* Loading State */}
        {isLoading || isFetching ? (
          <div className="flex justify-center items-center py-20">
            <Loader2 className="animate-spin text-gray-500 w-6 h-6" />
            <span className="ml-2 text-gray-500">Loading messages...</span>
          </div>
        ) : messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-gray-600">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={1.5}
              stroke="currentColor"
              className="w-16 h-16 text-gray-400 mb-4"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M21 12c0 4.97-4.03 9-9 9S3 16.97 3 12 7.03 3 12 3s9 4.03 9 9zM9.75 9h.008v.008H9.75V9zm4.5 0h.008v.008H14.25V9zM8.25 15h7.5"
              />
            </svg>
            <h3 className="text-lg font-medium text-gray-700">
              No Messages Found
            </h3>
            <p className="text-sm text-gray-500 mt-1">
              You haven’t received any messages yet.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {messages?.map((msg: any) => (
              <Card
                key={msg._id}
                className="border border-gray-200 shadow-sm hover:shadow-md transition-all duration-300"
              >
                <CardContent className="p-5">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-semibold text-gray-900">{msg.name}</h3>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => handleDelete(msg._id)}
                      disabled={deleting}
                      className="flex items-center gap-1"
                    >
                      <Trash2 className="w-4 h-4" />
                      Delete
                    </Button>
                  </div>
                  <p className="text-sm text-gray-600 mb-2">
                    📞{" "}
                    <span className="font-medium">{msg?.phone || "N/A"}</span>
                  </p>
                  <p className="text-gray-800 leading-relaxed">
                    {msg?.message}
                  </p>
                  <p className="text-xs text-gray-400 mt-3">
                    {new Date(msg?.createdAt).toLocaleString("bn-BD")}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {contactId && open && (
          <ConfirmDeleteModal
            open={open}
            close={() => setOpen(false)}
            onDelete={onDelete}
            isLoading={deleting}
          />
        )}
      </div>
    </div>
  );
}
