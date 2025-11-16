"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ArrowUp } from "lucide-react";
import Link from "next/link";
import Score from "./Score";
import ConfirmDeleteModal from "@/components/confirmDeleteModal/ConfirmDeleteModal";
import toast from "react-hot-toast";
import { useDeleteQuizMutation } from "@/redux/features/quiz/quizApi";

interface Quiz {
  _id: string;
  title: string;
  description: string;
  timer: number;
  createdBy?: {
    _id?: string;
    name?: string;
  };
}

interface QuizCardProps {
  quiz: any;
  onEdit: (quiz: any) => void;
}

const QuizCard: React.FC<QuizCardProps> = ({ quiz, onEdit }) => {
  const [quizId, setQuizId] = useState("");
  const [open, setOpen] = useState(false);
  const [showDetails, setShowDetails] = useState<boolean>(false);

  const [deleteQuiz, { isLoading: quizDeleteting }] = useDeleteQuizMutation();

  const handleDeleteQuiz = (id: string) => {
    setQuizId(id);
    setOpen(true);
  };

  const onDelete = async () => {
    try {
      await deleteQuiz(quizId).unwrap();
      toast.success("Quiz is deleted successfully");
    } catch (error) {
      toast.error("Failed to delete quiz");
    }
  };

  return (
    <div className="py-3 px-5 border text-white border-slate-600 bg-slate-900 hover:border-slate-400 transition-all duration-300 rounded-lg relative">
      <span
        onClick={() => setShowDetails((prev) => !prev)}
        className="border-b cursor-pointer pb-3 mb-2 flex justify-between items-center border-slate-600"
      >
        <h3 className="text-xl font-semibold">Title: {quiz.title}</h3>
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

        <span className="flex gap-3 justify-end items-center">
          <Link
            href={`/instructor/quiz/questions/${quiz._id}`}
            className="text-blue-400 hover:underline"
          >
            Questions
          </Link>

          <Button
            onClick={() => handleDeleteQuiz(quiz?._id)}
            className="w-max"
            variant="destructive"
          >
            Delete
          </Button>

          <Button
            variant="outline"
            onClick={() => {
              onEdit(quiz);
            }}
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
          isLoading={quizDeleteting}
        />
      )}
    </div>
  );
};

export default QuizCard;
