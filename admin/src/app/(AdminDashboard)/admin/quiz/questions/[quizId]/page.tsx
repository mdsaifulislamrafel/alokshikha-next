"use client";

import React, { useState } from "react";
import { useParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  useGetQuestionsByQuizQuery,
  useDeleteQuestionMutation,
} from "@/redux/features/quiz/quizApi";
import AddQuestionDialog from "../../_components/AddQuestionDialog";
import LoadingState from "@/components/shared/LoadingState";
import EmptyState from "@/components/shared/EmptyState";
import { toast } from "react-hot-toast";
import EditQuestionDialog from "../../_components/EditQuestionDialog";
import ConfirmDeleteModal from "@/components/confirmDeleteModal/ConfirmDeleteModal";
import Image from "next/image";

export default function Questions() {
  const { quizId } = useParams();
  const [questionId, setQuestionId] = useState("");
  const [openAdd, setOpenAdd] = useState(false);
  const [openDelete, setOpenDelete] = useState(false);
  const [editData, setEditData] = useState<any>(null);

  const { data, isLoading } = useGetQuestionsByQuizQuery(quizId as string);
  const [deleteQuestion, { isLoading: deleting }] = useDeleteQuestionMutation();

  const questions = data?.data || [];

  const handleDelete = (id: string) => {
    setQuestionId(id);
    setOpenDelete(true);
  };

  const onDelete = async () => {
    try {
      await deleteQuestion(questionId).unwrap();
      toast.success("Question deleted successfully");
      setOpenDelete(false);
    } catch {
      toast.error("Failed to delete question");
    }
  };

  return (
    <section className="max-w-4xl mx-auto py-10 px-4">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">Questions</h1>
          <p className="text-sm text-gray-400 mt-1">
            {questions.length} question{questions.length !== 1 ? "s" : ""} total
          </p>
        </div>
        <Button onClick={() => setOpenAdd(true)}>+ Add Question</Button>
      </div>

      <AddQuestionDialog
        open={openAdd}
        onOpenChange={setOpenAdd}
        quizId={quizId as string}
      />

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
        <ul className="space-y-6">
          {questions.map((q: any, idx: number) => (
            <li
              key={q._id}
              className="border border-gray-200 rounded-xl p-4 shadow-sm hover:shadow-md transition bg-white"
            >
              {/* Question header */}
              <div className="flex justify-between items-start mb-3">
                <div className="flex-1">
                  <span className="text-xs text-gray-400 font-medium uppercase tracking-wide">
                    Q{idx + 1}
                  </span>
                  <p className="font-semibold text-gray-800 mt-0.5 text-base">
                    {q.questionText}
                  </p>
                </div>
                <div className="flex gap-2 ml-4 shrink-0">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setEditData(q)}
                  >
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

              {/* Question-level image */}
              {q.image && (
                <div className="relative w-full h-52 rounded-lg overflow-hidden border mb-4 bg-gray-50">
                  <Image
                    src={q.image}
                    alt="Question image"
                    fill
                    className="object-contain"
                  />
                </div>
              )}

              {/* Options */}
              <ul className="space-y-2 mb-3">
                {q.options.map((opt: any, i: number) => (
                  <li
                    key={i}
                    className={`flex items-center gap-3 px-3 py-2 rounded-lg border transition-colors ${
                      opt.isCorrect
                        ? "bg-green-50 border-green-200"
                        : "border-gray-100 bg-gray-50"
                    }`}
                  >
                    {/* Option letter */}
                    <span
                      className={`w-6 h-6 flex items-center justify-center rounded-full text-xs font-bold shrink-0 ${
                        opt.isCorrect
                          ? "bg-green-500 text-white"
                          : "bg-gray-200 text-gray-600"
                      }`}
                    >
                      {String.fromCharCode(65 + i)}
                    </span>

                    {/* Option content: image OR text */}
                    {opt.image ? (
                      <div className="relative w-24 h-16 rounded overflow-hidden border bg-white shrink-0">
                        <Image
                          src={opt.image}
                          alt={`Option ${String.fromCharCode(65 + i)}`}
                          fill
                          className="object-contain"
                        />
                      </div>
                    ) : (
                      <span
                        className={`text-sm flex-1 ${
                          opt.isCorrect
                            ? "text-green-700 font-semibold"
                            : "text-gray-700"
                        }`}
                      >
                        {opt.text}
                      </span>
                    )}

                    {/* Correct badge */}
                    {opt.isCorrect && (
                      <Badge className="ml-auto text-xs bg-green-600 shrink-0">
                        ✓ Correct
                      </Badge>
                    )}
                  </li>
                ))}
              </ul>

              {/* Explanation */}
              {q.explanation && (
                <div className="bg-blue-50 border border-blue-100 rounded-lg px-3 py-2 text-sm text-blue-700 mt-3">
                  <span className="font-semibold">Explanation: </span>
                  {q.explanation}
                </div>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState message="No questions added yet" />
      )}

      {openDelete && (
        <ConfirmDeleteModal
          open={openDelete}
          close={() => setOpenDelete(false)}
          onDelete={onDelete}
          isLoading={deleting}
        />
      )}
    </section>
  );
}