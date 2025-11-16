"use client";

import React, { useState } from "react";
import { useParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { useGetQuestionsByQuizQuery, useDeleteQuestionMutation } from "@/redux/features/quiz/quizApi";
import AddQuestionDialog from "../../_components/AddQuestionDialog";
import LoadingState from "@/components/shared/LoadingState";
import EmptyState from "@/components/shared/EmptyState";
import { toast } from "react-hot-toast";
import EditQuestionDialog from "../../_components/EditQuestionDialog";
import ConfirmDeleteModal from "@/components/confirmDeleteModal/ConfirmDeleteModal";

export default function Questions() {
  const { quizId } = useParams();
  const [questionId, setQuestionId] = useState("");
  const [openAdd, setOpenAdd] = useState(false);
  const [openDelete, setOpenDelete] = useState(false);
  const [editData, setEditData] = useState<any>(null);

  const { data, isLoading, refetch } = useGetQuestionsByQuizQuery(quizId as string);
  const [deleteQuestion, {isLoading: deleteing}] = useDeleteQuestionMutation();

  const questions = data?.data || [];

  const handleDelete = async (id: string) => {
        setQuestionId(id);
        setOpenDelete(true);
  };

  const onDelete = async() => {
    try {
      await deleteQuestion(questionId).unwrap();
      toast.success("Question deleted successfully");
      setOpenDelete(false);
    } catch (err: any) {
      toast.error("Failed to delete question");
    }
  }

  

  return (
    <section className="max-w-4xl mx-auto py-10 px-4">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Questions</h1>
        <Button onClick={() => setOpenAdd(true)}>+ Add Question</Button>
      </div>

      <AddQuestionDialog open={openAdd} onOpenChange={setOpenAdd} quizId={quizId as string} />
      {editData && (
        <EditQuestionDialog
          open={!!editData}
          onOpenChange={() => setEditData(null)}
          question={editData}
        />
      )}

      {isLoading ? (
        <LoadingState message="Questions Loading..." />
      ) : questions.length > 0 ? (
        <ul className="space-y-4">
          {questions.map((q: any) => (
            <li
              key={q._id}
              className="border border-gray-200 rounded-xl p-4 shadow-sm hover:shadow-md transition"
            >
              <div className="flex justify-between items-start mb-2">
                <p className="font-medium">{q.questionText}</p>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={() => setEditData(q)}>
                    Edit
                  </Button>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => handleDelete(q._id)}
                  >
                    Delete
                  </Button>
                </div>
              </div>

              <ul className="ml-5 list-disc space-y-1">
                {q.options.map((opt: any, i: number) => (
                  <li
                    key={i}
                    className={opt.isCorrect ? "text-green-600 font-semibold" : "text-gray-700"}
                  >
                    {opt.text}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState message="No questions added yet" />
      )}

      {openDelete && <ConfirmDeleteModal open={openDelete} close={()=>setOpenDelete(false)} onDelete={onDelete} isLoading={deleteing} />}
    </section>
  );
}
