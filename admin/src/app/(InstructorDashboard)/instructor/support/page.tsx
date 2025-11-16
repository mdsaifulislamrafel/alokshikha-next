"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import AddSupportSession from "./_components/AddSupportSession";
import {
  useDeleteSupportSessionMutation,
  useGetSupportByInstructorIdQuery,
  useUpdateSupportStatusMutation,
} from "@/redux/features/support/supportApi";
import { useGetCurrentUserQuery } from "@/redux/features/auth/authApi";
import { Loader as Loader2, Calendar, Clock, Video, Trash2, Plus, Users, Activity, ExternalLink, Settings } from "lucide-react";
import toast from "react-hot-toast";
import { useState } from "react";
import ConfirmDeleteModal from "@/components/confirmDeleteModal/ConfirmDeleteModal";

export default function SupportDashboard() {
  const [sessionId, setSessionId] = useState("");
  const [open, setOpen] = useState(false);
  // 🔹 Get current user
  const { data: userData, isLoading: userLoading } = useGetCurrentUserQuery();
  const instructorId = userData?.data?._id;

  // 🔹 Fetch sessions by instructor
  const {
    data: sessionsRes,
    error: supportError,
    isLoading: supportLoading,
  } = useGetSupportByInstructorIdQuery(instructorId as string, {
    skip: !instructorId,
  });

  const sessions = sessionsRes?.data || [];
  const activeSessions = sessions.filter(session => session.isActive);

  const [updateSupportStatus] = useUpdateSupportStatusMutation();
  const [deleteSession, {isLoading: deleting}] = useDeleteSupportSessionMutation();

  const handleUpdateStatus = async(sessionId: string, isActive: boolean) => {
    if(!sessionId) return;
      try {
         await updateSupportStatus({id:sessionId, isActive: !isActive}).unwrap()
      } catch (error: any) {
         console.log(error.data);
      }
  }

  const handleDelete = async(sessionId: string) => {
      setSessionId(sessionId);
      setOpen(true);
  }

  const onDelete = async() => {
      try {
        await deleteSession(sessionId).unwrap();
        toast.success("Support session is deleted Successfully");
        setOpen(false)
      } catch (error: any) {
        console.log(error.data);
        toast.error("Failed to delete support session")
      }
  }

  // 🔹 Loader (User or Support sessions loading)
  if (userLoading || supportLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
        <div className="flex justify-center items-center h-96">
          <div className="text-center space-y-4">
            <div className="relative">
              <div className="w-16 h-16 border-4 border-blue-200 rounded-full animate-pulse"></div>
              <Loader2 className="h-8 w-8 animate-spin text-blue-600 absolute top-4 left-4" />
            </div>
            <p className="text-gray-600 font-medium">Loading your support dashboard...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
      <div className="container mx-auto p-6 space-y-8">
        {/* Header Section */}
        <div className="relative overflow-hidden bg-white rounded-3xl shadow-xl border border-white/20 backdrop-blur-sm">
          <div className="absolute inset-0 bg-gradient-to-r from-blue-600/10 via-purple-600/10 to-indigo-600/10"></div>
          <div className="relative p-8">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
              <div className="space-y-2">
                <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                  Support Sessions
                </h1>
                <p className="text-gray-600 text-lg">
                  Manage your student support sessions and availability
                </p>
              </div>
              
              {/* Stats Cards */}
              <div className="flex gap-4">
                <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-4 border border-white/40 shadow-lg">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-green-100 rounded-xl">
                      <Activity className="h-5 w-5 text-green-600" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold text-gray-900">{activeSessions.length}</p>
                      <p className="text-sm text-gray-600">Active Sessions</p>
                    </div>
                  </div>
                </div>
                
                <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-4 border border-white/40 shadow-lg">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-blue-100 rounded-xl">
                      <Users className="h-5 w-5 text-blue-600" />
                    </div>
                    <div>
                      <p className="text-2xl font-bold text-gray-900">{sessions.length}</p>
                      <p className="text-sm text-gray-600">Total Sessions</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="mt-6">
              <AddSupportSession />
            </div>
          </div>
        </div>

        {/* Error / Empty State */}
        {supportError || sessions.length === 0 ? (
          <Card className="border-0 shadow-2xl rounded-3xl bg-white/80 backdrop-blur-sm border-white/20">
            <CardContent className="flex flex-col items-center justify-center py-16 space-y-6 text-center">
              <div className="relative">
                <div className="w-24 h-24 bg-gradient-to-br from-blue-100 to-purple-100 rounded-full flex items-center justify-center">
                  <Video className="h-12 w-12 text-blue-600" />
                </div>
                <div className="absolute -top-2 -right-2 w-8 h-8 bg-gradient-to-r from-orange-400 to-pink-400 rounded-full flex items-center justify-center">
                  <Plus className="h-4 w-4 text-white" />
                </div>
              </div>
              
              <div className="space-y-2">
                <h3 className="text-2xl font-bold text-gray-900">No Support Sessions Yet</h3>
                <p className="text-gray-600 max-w-md">
                  Create your first support session to start helping students with their questions and provide guidance.
                </p>
              </div>
              
              <AddSupportSession />
            </CardContent>
          </Card>
        ) : (
          /* Session List */
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {sessions.map((session, index) => (
              <Card 
                key={session._id} 
                className="group border-0 shadow-xl rounded-3xl bg-white/90 backdrop-blur-sm border-white/20 hover:shadow-2xl hover:scale-[1.02] transition-all duration-300 overflow-hidden"
                style={{
                  animationDelay: `${index * 100}ms`,
                  animation: 'fadeInUp 0.6s ease-out forwards'
                }}
              >
                <div className="absolute inset-0 bg-gradient-to-br from-blue-50/50 to-purple-50/50 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                
                <CardHeader className="relative pb-4">
                  <div className="flex items-start justify-between">
                    <div className="space-y-2">
                      <CardTitle className="text-xl font-bold text-gray-900 group-hover:text-blue-600 transition-colors duration-300">
                        {session.category?.name || "Unnamed Category"}
                      </CardTitle>
                      <Badge 
                        variant={session.isActive ? "default" : "secondary"}
                        className={`${
                          session.isActive 
                            ? "bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600" 
                            : "bg-gray-100 text-gray-600"
                        } transition-all duration-300`}
                      >
                        {session.isActive ? "Active" : "Inactive"}
                      </Badge>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <Switch 
                        checked={session.isActive} 
                        onClick={() => handleUpdateStatus(session?._id as string, session.isActive)}
                        className="data-[state=checked]:bg-gradient-to-r data-[state=checked]:from-green-500 data-[state=checked]:to-emerald-500"
                      />
                    </div>
                  </div>
                </CardHeader>
                
                <CardContent className="relative space-y-4">
                  {/* Schedule Info */}
                  <div className="space-y-3">
                    <div className="flex items-center gap-3 p-3 bg-blue-50/80 rounded-2xl">
                      <div className="p-2 bg-blue-100 rounded-xl">
                        <Clock className="h-4 w-4 text-blue-600" />
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-900">Schedule</p>
                        <p className="text-xs text-gray-600">
                          {session.supportStartTime} - {session.supportEndTime}
                        </p>
                      </div>
                    </div>

                    {/* Meeting Link */}
                    <div className="flex items-center gap-3 p-3 bg-purple-50/80 rounded-2xl">
                      <div className="p-2 bg-purple-100 rounded-xl">
                        <Video className="h-4 w-4 text-purple-600" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900">Meeting Link</p>
                        <a
                          href={session.meetingLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs text-purple-600 hover:text-purple-800 truncate block group-hover:underline transition-colors duration-300"
                        >
                          {session.meetingLink}
                        </a>
                      </div>
                      <ExternalLink className="h-4 w-4 text-purple-400" />
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex gap-2 pt-2">
                    
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDelete(session._id!)}
                      className="border-red-200 text-red-600 hover:bg-red-50 hover:border-red-300 hover:text-red-700 transition-all duration-300"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
      
      {open && <ConfirmDeleteModal open={open} close={() => setOpen(false)} onDelete={onDelete} isLoading={deleting} />}
      <style jsx>{`
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </div>
  );
}
