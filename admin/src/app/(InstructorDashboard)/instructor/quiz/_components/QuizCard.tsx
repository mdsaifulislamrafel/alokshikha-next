"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowUp, Eye, EyeOff } from "lucide-react";
import Link from "next/link";
import Score from "./Score";
import ConfirmDeleteModal from "@/components/confirmDeleteModal/ConfirmDeleteModal";
import toast from "react-hot-toast";
import { useDeleteQuizMutation, useTogglePublishMutation } from "@/redux/features/quiz/quizApi";

interface QuizCardProps {
  quiz: any;
  onEdit: (quiz: any) => void;
}

const QuizCard: React.FC<QuizCardProps> = ({ quiz, onEdit }) => {
  const [quizId, setQuizId] = useState("");
  const [open, setOpen] = useState(false);
  const [showDetails, setShowDetails] = useState(false);

  const [deleteQuiz, { isLoading: quizDeleting }] = useDeleteQuizMutation();
  const [togglePublish, { isLoading: toggling }] = useTogglePublishMutation();

  const handleDeleteQuiz = (id: string) => {
    setQuizId(id);
    setOpen(true);
  };

  const onDelete = async () => {
    try {
      await deleteQuiz(quizId).unwrap();
      toast.success("Quiz deleted successfully");
      setOpen(false);
    } catch {
      toast.error("Failed to delete quiz");
    }
  };

  const handleTogglePublish = async () => {
    try {
      await togglePublish(quiz._id).unwrap();
      toast.success(
        quiz.isPublished ? "Quiz moved to draft" : "Quiz published!"
      );
    } catch {
      toast.error("Failed to update quiz status");
    }
  };

  return (
    <div className="py-3 px-5 border text-white border-slate-600 bg-slate-900 hover:border-slate-400 transition-all duration-300 rounded-lg relative">
      {/* Title row */}
      <span
        onClick={() => setShowDetails((prev) => !prev)}
        className="border-b cursor-pointer pb-3 mb-2 flex justify-between items-center border-slate-600"
      >
        <div className="flex items-center gap-3">
          <h3 className="text-xl font-semibold">{quiz.title}</h3>
          {/* Published/Draft badge */}
          <Badge
            variant={quiz.isPublished ? "default" : "secondary"}
            className={
              quiz.isPublished
                ? "bg-green-600 text-white"
                : "bg-yellow-500 text-black"
            }
          >
            {quiz.isPublished ? "Published" : "Draft"}
          </Badge>
        </div>
        <p
          className={`${
            !showDetails ? "rotate-180" : "rotate-0"
          } transition-all duration-300`}
        >
          <ArrowUp />
        </p>
      </span>

      <div className="flex flex-col md:flex-row gap-y-3 justify-between">
        <span>
          <p className="font-thin">Description: {quiz.description}</p>
          <p className="font-thin">Time: {quiz.timer} minutes</p>
        </span>

        <span className="flex gap-3 flex-wrap justify-end items-center">
          <Link
            href={`/admin/quiz/questions/${quiz._id}`}
            className="text-blue-400 hover:underline text-sm"
          >
            Questions
          </Link>

          {/* Publish / Draft toggle */}
          <Button
            variant="outline"
            size="sm"
            onClick={handleTogglePublish}
            disabled={toggling}
            className={
              quiz.isPublished
                ? "border-yellow-500 text-yellow-500 hover:bg-yellow-500 hover:text-black"
                : "border-green-500 text-green-500 hover:bg-green-500 hover:text-black"
            }
          >
            {toggling ? (
              "..."
            ) : quiz.isPublished ? (
              <>
                <EyeOff className="w-3 h-3 mr-1" />
                Unpublish
              </>
            ) : (
              <>
                <Eye className="w-3 h-3 mr-1" />
                Publish
              </>
            )}
          </Button>

          <Button
            onClick={() => handleDeleteQuiz(quiz._id)}
            className="w-max"
            variant="destructive"
            size="sm"
          >
            Delete
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={() => onEdit(quiz)}
            className="text-black"
          >
            Edit
          </Button>
        </span>
      </div>

      {showDetails && <Score />}
      {open && (
        <ConfirmDeleteModal
          open={open}
          close={() => setOpen(false)}
          onDelete={onDelete}
          isLoading={quizDeleting}
        />
      )}
    </div>
  );
};

export default QuizCard;